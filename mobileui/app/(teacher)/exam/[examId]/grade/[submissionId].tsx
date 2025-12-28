import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../../../components/layout/Screen';
import { Card } from '../../../../../components/ui/Card';
import { Button } from '../../../../../components/ui/Button';
import { Modal } from '../../../../../components/ui/Modal';
import { colors, spacing, typography, borderRadius } from '../../../../../constants/theme';
import { useUIStore } from '../../../../../store/uiStore';
import { apiClient } from '../../../../../services/api.client';

interface Question {
  question_number: number;
  question_id: string;
  question_text: string;
  question_type: string;
  points: number;
  student_answer: string;
  correct_answer: string;
  options?: Array<{ id: string; text: string; is_correct: boolean }>;
  rubric?: Array<{ criterion: string; points: number }>;
  grading: {
    points_earned: number;
    feedback: string;
    confidence: number;
    needs_review: boolean;
    is_correct: boolean;
  };
}

interface GradingData {
  submission: {
    id: string;
    exam_id: string;
    exam_title: string;
    student_id: string;
    student_number: string;
    student_name: string;
    student_email: string;
    started_at: string;
    submitted_at: string;
    graded_at: string;
    status: string;
    score: number;
    max_score: number;
    percentage: number;
    needs_review: boolean;
  };
  questions: Question[];
}

export default function GradeSubmissionScreen() {
  const router = useRouter();
  const { examId, submissionId } = useLocalSearchParams();
  const { showToast, setLoading: setGlobalLoading } = useUIStore();

  const [data, setData] = useState<GradingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [manualScore, setManualScore] = useState('');
  const [manualFeedback, setManualFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchGradingData();
  }, [submissionId]);

  const fetchGradingData = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/submissions/${submissionId}/grade`);
      setData(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch grading data:', error);
      showToast(error.response?.data?.error || 'Failed to load submission', 'error');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleEditGrade = (question: Question) => {
    setSelectedQuestion(question);
    setManualScore(question.grading.points_earned.toString());
    setManualFeedback(question.grading.feedback || '');
    setEditModalVisible(true);
  };

  const handleSaveGrade = async () => {
    if (!selectedQuestion) return;

    const score = parseFloat(manualScore);
    if (isNaN(score) || score < 0 || score > selectedQuestion.points) {
      showToast(`Score must be between 0 and ${selectedQuestion.points}`, 'error');
      return;
    }

    try {
      setSaving(true);
      await apiClient.post(`/exams/${examId}/attempts/${submissionId}/regrade`, {
        question_id: selectedQuestion.question_id,
        manual_score: score,
        manual_feedback: manualFeedback,
      });

      showToast('Grade updated successfully', 'success');
      setEditModalVisible(false);
      fetchGradingData(); // Refresh data
    } catch (error: any) {
      console.error('Failed to update grade:', error);
      showToast(error.response?.data?.error || 'Failed to update grade', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTriggerRegrading = async () => {
    Alert.alert(
      'Regrade Entire Submission',
      'This will regrade all questions using the AI grading system. Manual grades will be preserved. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Regrade',
          onPress: async () => {
            try {
              setGlobalLoading(true);
              await apiClient.post(`/exams/${examId}/attempts/${submissionId}/grade`);
              showToast('Regrading complete!', 'success');
              fetchGradingData();
            } catch (error: any) {
              showToast(error.response?.data?.error || 'Regrading failed', 'error');
            } finally {
              setGlobalLoading(false);
            }
          },
        },
      ]
    );
  };

  const getGradeColor = (pointsEarned: number, maxPoints: number) => {
    const percentage = (pointsEarned / maxPoints) * 100;
    if (percentage >= 90) return colors.success[600];
    if (percentage >= 80) return colors.primary[600];
    if (percentage >= 70) return colors.warning[600];
    return colors.danger[600];
  };

  const renderQuestion = (question: Question) => {
    const isCorrect = question.grading.points_earned === question.points;
    const isPartial =
      question.grading.points_earned > 0 && question.grading.points_earned < question.points;

    return (
      <Card key={question.question_id} style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <View style={styles.questionHeaderLeft}>
            <View
              style={[
                styles.questionStatusIcon,
                isCorrect && styles.questionStatusCorrect,
                isPartial && styles.questionStatusPartial,
                !isCorrect && !isPartial && styles.questionStatusIncorrect,
              ]}
            >
              <Ionicons
                name={isCorrect ? 'checkmark' : isPartial ? 'remove' : 'close'}
                size={20}
                color={colors.white}
              />
            </View>
            <View style={styles.questionHeaderText}>
              <Text style={styles.questionNumber}>Question {question.question_number}</Text>
              <Text style={styles.questionType}>
                {question.question_type === 'multiple_choice' && 'Multiple Choice'}
                {question.question_type === 'fill_blank' && 'Fill in the Blank'}
                {question.question_type === 'open_ended' && 'Open Ended'}
              </Text>
            </View>
          </View>

          <View style={styles.questionHeaderRight}>
            <View style={styles.pointsBadge}>
              <Text
                style={[
                  styles.pointsEarned,
                  { color: getGradeColor(question.grading.points_earned, question.points) },
                ]}
              >
                {question.grading.points_earned}
              </Text>
              <Text style={styles.pointsTotal}>/ {question.points}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.questionText}>{question.question_text}</Text>

        {/* Student Answer */}
        <View style={styles.answerSection}>
          <Text style={styles.answerLabel}>Student Answer:</Text>
          <View style={styles.answerBox}>
            {question.question_type === 'multiple_choice' && question.options ? (
              <View style={styles.mcqAnswers}>
                {question.options.map((option) => {
                  const isStudentAnswer = question.student_answer === option.id;
                  return (
                    <View
                      key={option.id}
                      style={[
                        styles.mcqOption,
                        isStudentAnswer && styles.mcqOptionSelected,
                        option.is_correct && styles.mcqOptionCorrect,
                      ]}
                    >
                      <Text
                        style={[
                          styles.mcqOptionText,
                          isStudentAnswer && styles.mcqOptionTextSelected,
                        ]}
                      >
                        {option.text}
                      </Text>
                      {isStudentAnswer && (
                        <Ionicons name="person" size={16} color={colors.primary[600]} />
                      )}
                      {option.is_correct && (
                        <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                      )}
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.answerText}>
                {question.student_answer || 'No answer provided'}
              </Text>
            )}
          </View>
        </View>

        {/* Correct Answer */}
        {question.correct_answer && (
          <View style={styles.correctAnswerSection}>
            <Text style={styles.correctAnswerLabel}>
              {question.question_type === 'open_ended' ? 'Model Answer:' : 'Correct Answer:'}
            </Text>
            <Text style={styles.correctAnswerText}>{question.correct_answer}</Text>
          </View>
        )}

        {/* AI Feedback */}
        {question.grading.feedback && (
          <View style={styles.feedbackSection}>
            <View style={styles.feedbackHeader}>
              <Text style={styles.feedbackLabel}>AI Feedback:</Text>
              {question.grading.confidence < 70 && (
                <View style={styles.lowConfidenceBadge}>
                  <Ionicons name="alert-circle" size={14} color={colors.warning[600]} />
                  <Text style={styles.lowConfidenceText}>
                    Low Confidence ({question.grading.confidence.toFixed(0)}%)
                  </Text>
                </View>
              )}
            </View>
            <Text style={styles.feedbackText}>{question.grading.feedback}</Text>
          </View>
        )}

        {/* Rubric (for open-ended) */}
        {question.question_type === 'open_ended' && question.rubric && question.rubric.length > 0 && (
          <View style={styles.rubricSection}>
            <Text style={styles.rubricLabel}>Grading Rubric:</Text>
            {question.rubric.map((item, index) => (
              <View key={index} style={styles.rubricItem}>
                <Text style={styles.rubricCriterion}>• {item.criterion}</Text>
                <Text style={styles.rubricPoints}>{item.points} pts</Text>
              </View>
            ))}
          </View>
        )}

        {/* Edit Grade Button */}
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEditGrade(question)}
        >
          <Ionicons name="create-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.editButtonText}>Edit Grade</Text>
        </TouchableOpacity>
      </Card>
    );
  };

  if (loading || !data) {
    return (
      <Screen loading={loading}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading submission...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary[600]} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>{data.submission.student_name}</Text>
            <Text style={styles.subtitle}>{data.submission.student_number}</Text>
          </View>
        </View>

        {/* Score Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Score</Text>
              <Text
                style={[
                  styles.summaryValue,
                  { color: getGradeColor(data.submission.score, data.submission.max_score) },
                ]}
              >
                {data.submission.score} / {data.submission.max_score}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Percentage</Text>
              <Text
                style={[
                  styles.summaryValue,
                  { color: getGradeColor(data.submission.score, data.submission.max_score) },
                ]}
              >
                {data.submission.percentage.toFixed(1)}%
              </Text>
            </View>
          </View>

          {data.submission.needs_review && (
            <View style={styles.reviewNotice}>
              <Ionicons name="alert-circle" size={20} color={colors.warning[600]} />
              <Text style={styles.reviewText}>
                Some answers have low confidence scores and may need manual review
              </Text>
            </View>
          )}

          <Button
            title="Regrade All Questions"
            onPress={handleTriggerRegrading}
            icon="refresh"
            variant="outline"
            style={styles.regradeButton}
          />
        </Card>

        {/* Questions */}
        <ScrollView style={styles.questionsContainer}>
          {data.questions.map(renderQuestion)}
        </ScrollView>

        {/* Edit Grade Modal */}
        <Modal
          visible={editModalVisible}
          onClose={() => !saving && setEditModalVisible(false)}
          title="Edit Grade"
        >
          <View style={styles.editForm}>
            <Text style={styles.editFormLabel}>
              Points (0 - {selectedQuestion?.points || 0}):
            </Text>
            <TextInput
              style={styles.editFormInput}
              value={manualScore}
              onChangeText={setManualScore}
              keyboardType="numeric"
              placeholder="Enter points"
            />

            <Text style={styles.editFormLabel}>Feedback:</Text>
            <TextInput
              style={[styles.editFormInput, styles.editFormTextArea]}
              value={manualFeedback}
              onChangeText={setManualFeedback}
              multiline
              numberOfLines={4}
              placeholder="Enter feedback for the student"
            />

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                onPress={() => setEditModalVisible(false)}
                variant="outline"
                style={styles.modalActionButton}
                disabled={saving}
              />
              <Button
                title="Save"
                onPress={handleSaveGrade}
                loading={saving}
                style={styles.modalActionButton}
              />
            </View>
          </View>
        </Modal>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  loadingText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  backButton: {
    padding: spacing.xs,
  },

  headerContent: {
    flex: 1,
  },

  title: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginTop: spacing.xs,
  },

  summaryCard: {
    margin: spacing.base,
    padding: spacing.base,
  },

  summaryRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },

  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },

  summaryLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  summaryValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
  },

  reviewNotice: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.warning[50],
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },

  reviewText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.warning[700],
    lineHeight: 20,
  },

  regradeButton: {
    marginTop: spacing.sm,
  },

  questionsContainer: {
    flex: 1,
    padding: spacing.base,
  },

  questionCard: {
    padding: spacing.base,
    marginBottom: spacing.md,
  },

  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  questionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },

  questionStatusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  questionStatusCorrect: {
    backgroundColor: colors.success[600],
  },

  questionStatusPartial: {
    backgroundColor: colors.warning[600],
  },

  questionStatusIncorrect: {
    backgroundColor: colors.danger[600],
  },

  questionHeaderText: {
    flex: 1,
  },

  questionNumber: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  questionType: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  questionHeaderRight: {
    alignItems: 'flex-end',
  },

  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },

  pointsEarned: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },

  pointsTotal: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },

  questionText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },

  answerSection: {
    marginBottom: spacing.lg,
  },

  answerLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginBottom: spacing.sm,
  },

  answerBox: {
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
  },

  answerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  mcqAnswers: {
    gap: spacing.sm,
  },

  mcqOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },

  mcqOptionSelected: {
    backgroundColor: colors.primary[50],
    borderColor: colors.primary[300],
  },

  mcqOptionCorrect: {
    backgroundColor: colors.success[50],
    borderColor: colors.success[300],
  },

  mcqOptionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
  },

  mcqOptionTextSelected: {
    fontWeight: '500',
  },

  correctAnswerSection: {
    padding: spacing.md,
    backgroundColor: colors.success[50],
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },

  correctAnswerLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.success[700],
    marginBottom: spacing.sm,
  },

  correctAnswerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  feedbackSection: {
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },

  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },

  feedbackLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary[700],
  },

  lowConfidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.warning[100],
    borderRadius: borderRadius.full,
  },

  lowConfidenceText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.warning[700],
  },

  feedbackText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  rubricSection: {
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },

  rubricLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginBottom: spacing.sm,
  },

  rubricItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },

  rubricCriterion: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
  },

  rubricPoints: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
  },

  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  editButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.primary[600],
  },

  editForm: {
    gap: spacing.md,
  },

  editFormLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  editFormInput: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
  },

  editFormTextArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },

  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },

  modalActionButton: {
    flex: 1,
  },
});
