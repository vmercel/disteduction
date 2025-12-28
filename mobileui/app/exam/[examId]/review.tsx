import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';
import { useUIStore } from '../../../store/uiStore';
import { apiClient } from '../../../services/api.client';

interface Question {
  id: string;
  type: 'multiple_choice' | 'fill_blank' | 'open_ended';
  question_text: string;
  points: number;
  order_index: number;
  options?: Array<{ id: string; text: string }>;
}

interface ReviewData {
  exam_title: string;
  total_questions: number;
  total_points: number;
  questions: Question[];
  answers: Record<string, string>;
}

export default function ExamReviewScreen() {
  const router = useRouter();
  const { examId, attemptId } = useLocalSearchParams();
  const { showToast, setLoading } = useUIStore();

  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [fetchingData, setFetchingData] = useState(true);

  useEffect(() => {
    fetchReviewData();
  }, [examId, attemptId]);

  const fetchReviewData = async () => {
    try {
      setFetchingData(true);
      const response = await apiClient.get(`/exams/${examId}/attempts/${attemptId}/review`);
      setReviewData(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch review data:', error);
      showToast(error.response?.data?.error || 'Failed to load review', 'error');
      router.back();
    } finally {
      setFetchingData(false);
    }
  };

  const handleBackToExam = () => {
    router.back();
  };

  const handleSubmit = () => {
    const unanswered = reviewData
      ? reviewData.questions.filter((q) => !reviewData.answers[q.id]).length
      : 0;

    const message =
      unanswered > 0
        ? `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Are you sure you want to submit?`
        : 'Are you sure you want to submit your exam? You cannot change your answers after submission.';

    Alert.alert('Submit Exam', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Submit',
        style: 'destructive',
        onPress: submitExam,
      },
    ]);
  };

  const submitExam = async () => {
    try {
      setLoading(true);
      await apiClient.post(`/exams/${examId}/attempts/${attemptId}/submit`);
      showToast('Exam submitted successfully!', 'success');
      router.replace('/(student)/(tabs)/exams');
    } catch (error: any) {
      console.error('Failed to submit exam:', error);
      showToast(error.response?.data?.error || 'Failed to submit exam', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getAnswerText = (question: Question, answerId: string) => {
    if (!answerId) return 'Not answered';

    if (question.type === 'multiple_choice' && question.options) {
      const option = question.options.find((opt) => opt.id === answerId);
      return option ? option.text : 'Not answered';
    }

    return answerId;
  };

  const getQuestionIcon = (type: string) => {
    switch (type) {
      case 'multiple_choice':
        return 'radio-button-on';
      case 'fill_blank':
        return 'text';
      case 'open_ended':
        return 'document-text';
      default:
        return 'help-circle';
    }
  };

  const getQuestionTypeColor = (type: string) => {
    switch (type) {
      case 'multiple_choice':
        return colors.primary[600];
      case 'fill_blank':
        return colors.warning[600];
      case 'open_ended':
        return colors.success[600];
      default:
        return colors.gray[600];
    }
  };

  if (fetchingData || !reviewData) {
    return (
      <Screen loading={fetchingData}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading review...</Text>
        </View>
      </Screen>
    );
  }

  const answeredCount = Object.keys(reviewData.answers).filter(
    (key) => reviewData.answers[key]
  ).length;
  const unansweredCount = reviewData.total_questions - answeredCount;

  return (
    <Screen>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Ionicons name="eye" size={48} color={colors.primary[600]} />
          <Text style={styles.title}>Review Your Answers</Text>
          <Text style={styles.subtitle}>{reviewData.exam_title}</Text>
        </View>

        <Card style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Submission Summary</Text>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.primary[50] }]}>
                <Ionicons name="help-circle" size={24} color={colors.primary[600]} />
              </View>
              <Text style={styles.summaryLabel}>Total Questions</Text>
              <Text style={styles.summaryValue}>{reviewData.total_questions}</Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.success[50] }]}>
                <Ionicons name="checkmark-circle" size={24} color={colors.success[600]} />
              </View>
              <Text style={styles.summaryLabel}>Answered</Text>
              <Text style={[styles.summaryValue, { color: colors.success[600] }]}>
                {answeredCount}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.warning[50] }]}>
                <Ionicons name="alert-circle" size={24} color={colors.warning[600]} />
              </View>
              <Text style={styles.summaryLabel}>Unanswered</Text>
              <Text style={[styles.summaryValue, { color: colors.warning[600] }]}>
                {unansweredCount}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.warning[50] }]}>
                <Ionicons name="trophy" size={24} color={colors.warning[600]} />
              </View>
              <Text style={styles.summaryLabel}>Total Points</Text>
              <Text style={styles.summaryValue}>{reviewData.total_points}</Text>
            </View>
          </View>
        </Card>

        {unansweredCount > 0 && (
          <Card style={styles.warningCard}>
            <View style={styles.warningHeader}>
              <Ionicons name="warning" size={24} color={colors.warning[600]} />
              <Text style={styles.warningTitle}>Incomplete Submission</Text>
            </View>
            <Text style={styles.warningText}>
              You have {unansweredCount} unanswered question{unansweredCount > 1 ? 's' : ''}.
              Consider reviewing and answering all questions before submitting.
            </Text>
          </Card>
        )}

        <View style={styles.questionsSection}>
          <Text style={styles.sectionTitle}>Your Answers</Text>

          {reviewData.questions.map((question, index) => {
            const hasAnswer = reviewData.answers[question.id];
            const answerText = getAnswerText(question, reviewData.answers[question.id]);

            return (
              <Card key={question.id} style={styles.questionCard}>
                <View style={styles.questionHeader}>
                  <View style={styles.questionHeaderLeft}>
                    <View
                      style={[
                        styles.questionTypeIcon,
                        { backgroundColor: `${getQuestionTypeColor(question.type)}15` },
                      ]}
                    >
                      <Ionicons
                        name={getQuestionIcon(question.type) as any}
                        size={20}
                        color={getQuestionTypeColor(question.type)}
                      />
                    </View>
                    <View style={styles.questionHeaderText}>
                      <Text style={styles.questionNumber}>Question {index + 1}</Text>
                      <Text style={styles.questionType}>
                        {question.type === 'multiple_choice' && 'Multiple Choice'}
                        {question.type === 'fill_blank' && 'Fill in the Blank'}
                        {question.type === 'open_ended' && 'Open Ended'}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      hasAnswer ? styles.statusBadgeAnswered : styles.statusBadgeUnanswered,
                    ]}
                  >
                    <Ionicons
                      name={hasAnswer ? 'checkmark-circle' : 'alert-circle'}
                      size={16}
                      color={hasAnswer ? colors.success[600] : colors.warning[600]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: hasAnswer ? colors.success[600] : colors.warning[600] },
                      ]}
                    >
                      {hasAnswer ? 'Answered' : 'Not Answered'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.questionText}>{question.question_text}</Text>

                <View style={styles.answerSection}>
                  <Text style={styles.answerLabel}>Your Answer:</Text>
                  <View
                    style={[
                      styles.answerBox,
                      !hasAnswer && styles.answerBoxEmpty,
                    ]}
                  >
                    <Text
                      style={[
                        styles.answerText,
                        !hasAnswer && styles.answerTextEmpty,
                      ]}
                    >
                      {answerText}
                    </Text>
                  </View>
                </View>

                <View style={styles.pointsInfo}>
                  <Ionicons name="trophy-outline" size={16} color={colors.text.light.secondary} />
                  <Text style={styles.pointsText}>{question.points} points</Text>
                </View>
              </Card>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Button
            title="Back to Exam"
            onPress={handleBackToExam}
            variant="outline"
            icon="arrow-back"
            style={styles.actionButton}
          />
          <Button
            title="Submit Exam"
            onPress={handleSubmit}
            icon="checkmark-circle"
            style={styles.actionButton}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  contentContainer: {
    padding: spacing.base,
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
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.lg,
  },

  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginTop: spacing.md,
    textAlign: 'center',
  },

  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.xs,
  },

  summaryCard: {
    padding: spacing.base,
    marginBottom: spacing.lg,
  },

  summaryTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.lg,
  },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  summaryItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
  },

  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },

  summaryLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  summaryValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  warningCard: {
    padding: spacing.base,
    backgroundColor: colors.warning[50],
    marginBottom: spacing.lg,
  },

  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  warningTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.warning[700],
  },

  warningText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  questionsSection: {
    marginBottom: spacing.xl,
  },

  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.lg,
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

  questionTypeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },

  statusBadgeAnswered: {
    backgroundColor: colors.success[50],
  },

  statusBadgeUnanswered: {
    backgroundColor: colors.warning[50],
  },

  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },

  questionText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 24,
    marginBottom: spacing.lg,
  },

  answerSection: {
    marginBottom: spacing.md,
  },

  answerLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginBottom: spacing.sm,
  },

  answerBox: {
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary[200],
  },

  answerBoxEmpty: {
    backgroundColor: colors.gray[50],
    borderColor: colors.gray[200],
  },

  answerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  answerTextEmpty: {
    color: colors.text.light.tertiary,
    fontStyle: 'italic',
  },

  pointsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  pointsText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  actionButton: {
    flex: 1,
  },
});
