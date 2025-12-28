import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';
import { useUIStore } from '../../../store/uiStore';
import { apiClient } from '../../../services/api.client';

interface QuestionResult {
  question_number: number;
  question_text: string;
  question_type: string;
  points: number;
  student_answer: string;
  points_earned: number;
  feedback: string;
  correct_answer?: string;
  model_answer?: string;
  options?: Array<{ id: string; text: string; is_correct: boolean }>;
}

interface ExamResults {
  exam_title: string;
  attempt_id: string;
  status: string;
  submitted_at: string;
  graded_at: string;
  score: number;
  max_score: number;
  percentage: number;
  needs_review: boolean;
  show_correct_answers: boolean;
  questions: QuestionResult[];
}

export default function ExamResultsScreen() {
  const router = useRouter();
  const { examId, attemptId } = useLocalSearchParams();
  const { showToast } = useUIStore();

  const [results, setResults] = useState<ExamResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchResults();
  }, [examId, attemptId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/exams/${examId}/attempts/${attemptId}/results`);
      setResults(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch results:', error);
      showToast(error.response?.data?.error || 'Failed to load results', 'error');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (questionNumber: number) => {
    const newExpanded = new Set(expandedQuestions);
    if (newExpanded.has(questionNumber)) {
      newExpanded.delete(questionNumber);
    } else {
      newExpanded.add(questionNumber);
    }
    setExpandedQuestions(newExpanded);
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return colors.success[600];
    if (percentage >= 80) return colors.primary[600];
    if (percentage >= 70) return colors.warning[600];
    return colors.danger[600];
  };

  const getGradeLetter = (percentage: number) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading || !results) {
    return (
      <Screen loading={loading}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading results...</Text>
        </View>
      </Screen>
    );
  }

  const correctCount = results.questions.filter(
    (q) => q.points_earned === q.points
  ).length;
  const partialCount = results.questions.filter(
    (q) => q.points_earned > 0 && q.points_earned < q.points
  ).length;
  const incorrectCount = results.questions.filter(
    (q) => q.points_earned === 0
  ).length;

  return (
    <Screen>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Ionicons name="stats-chart" size={48} color={getGradeColor(results.percentage)} />
          <Text style={styles.title}>Exam Results</Text>
          <Text style={styles.examTitle}>{results.exam_title}</Text>
        </View>

        {/* Score Card */}
        <Card style={[styles.scoreCard, { borderColor: getGradeColor(results.percentage) }]}>
          <View style={styles.scoreHeader}>
            <View style={styles.gradeBadge}>
              <Text style={[styles.gradeLetter, { color: getGradeColor(results.percentage) }]}>
                {getGradeLetter(results.percentage)}
              </Text>
            </View>
            <View style={styles.scoreInfo}>
              <Text style={styles.percentageText}>{results.percentage.toFixed(1)}%</Text>
              <Text style={styles.scoreText}>
                {results.score} / {results.max_score} points
              </Text>
            </View>
          </View>

          {results.needs_review && (
            <View style={styles.reviewNotice}>
              <Ionicons name="information-circle" size={20} color={colors.warning[600]} />
              <Text style={styles.reviewText}>
                Some answers are being reviewed by your teacher. Your final score may change.
              </Text>
            </View>
          )}
        </Card>

        {/* Summary Stats */}
        <Card style={styles.statsCard}>
          <Text style={styles.statsTitle}>Performance Summary</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: colors.success[50] }]}>
                <Ionicons name="checkmark-circle" size={28} color={colors.success[600]} />
              </View>
              <Text style={styles.statValue}>{correctCount}</Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: colors.warning[50] }]}>
                <Ionicons name="remove-circle" size={28} color={colors.warning[600]} />
              </View>
              <Text style={styles.statValue}>{partialCount}</Text>
              <Text style={styles.statLabel}>Partial</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: colors.danger[50] }]}>
                <Ionicons name="close-circle" size={28} color={colors.danger[600]} />
              </View>
              <Text style={styles.statValue}>{incorrectCount}</Text>
              <Text style={styles.statLabel}>Incorrect</Text>
            </View>
          </View>

          <View style={styles.dateInfo}>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={16} color={colors.text.light.secondary} />
              <Text style={styles.dateLabel}>Submitted:</Text>
              <Text style={styles.dateValue}>{formatDate(results.submitted_at)}</Text>
            </View>
            {results.graded_at && (
              <View style={styles.dateRow}>
                <Ionicons name="checkmark-done-outline" size={16} color={colors.text.light.secondary} />
                <Text style={styles.dateLabel}>Graded:</Text>
                <Text style={styles.dateValue}>{formatDate(results.graded_at)}</Text>
              </View>
            )}
          </View>
        </Card>

        {/* Question Results */}
        <View style={styles.questionsSection}>
          <Text style={styles.sectionTitle}>Question-by-Question Results</Text>

          {results.questions.map((question) => {
            const isExpanded = expandedQuestions.has(question.question_number);
            const isCorrect = question.points_earned === question.points;
            const isPartial = question.points_earned > 0 && question.points_earned < question.points;

            return (
              <Card key={question.question_number} style={styles.questionCard}>
                <TouchableOpacity
                  style={styles.questionHeader}
                  onPress={() => toggleQuestion(question.question_number)}
                  activeOpacity={0.7}
                >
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
                        name={
                          isCorrect
                            ? 'checkmark'
                            : isPartial
                            ? 'remove'
                            : 'close'
                        }
                        size={20}
                        color={colors.white}
                      />
                    </View>
                    <View style={styles.questionHeaderText}>
                      <Text style={styles.questionNumber}>
                        Question {question.question_number}
                      </Text>
                      <Text style={styles.questionType}>
                        {question.question_type === 'multiple_choice' && 'Multiple Choice'}
                        {question.question_type === 'fill_blank' && 'Fill in the Blank'}
                        {question.question_type === 'open_ended' && 'Open Ended'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.questionHeaderRight}>
                    <View style={styles.pointsBadge}>
                      <Text style={styles.pointsEarned}>{question.points_earned}</Text>
                      <Text style={styles.pointsTotal}>/ {question.points}</Text>
                    </View>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={24}
                      color={colors.text.light.secondary}
                    />
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.questionContent}>
                    <Text style={styles.questionText}>{question.question_text}</Text>

                    <View style={styles.answerSection}>
                      <Text style={styles.answerLabel}>Your Answer:</Text>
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
                                    results.show_correct_answers && option.is_correct && styles.mcqOptionCorrect,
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
                                    <Ionicons
                                      name="person"
                                      size={16}
                                      color={colors.primary[600]}
                                    />
                                  )}
                                  {results.show_correct_answers && option.is_correct && (
                                    <Ionicons
                                      name="checkmark-circle"
                                      size={16}
                                      color={colors.success[600]}
                                    />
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

                    {question.feedback && (
                      <View style={styles.feedbackSection}>
                        <Text style={styles.feedbackLabel}>Feedback:</Text>
                        <Text style={styles.feedbackText}>{question.feedback}</Text>
                      </View>
                    )}

                    {results.show_correct_answers && (
                      <View style={styles.correctAnswerSection}>
                        {question.correct_answer && (
                          <>
                            <Text style={styles.correctAnswerLabel}>Correct Answer:</Text>
                            <Text style={styles.correctAnswerText}>{question.correct_answer}</Text>
                          </>
                        )}
                        {question.model_answer && (
                          <>
                            <Text style={styles.correctAnswerLabel}>Model Answer:</Text>
                            <Text style={styles.correctAnswerText}>{question.model_answer}</Text>
                          </>
                        )}
                      </View>
                    )}
                  </View>
                )}
              </Card>
            );
          })}
        </View>

        <View style={styles.actions}>
          <Button
            title="Back to Exams"
            onPress={() => router.push('/(student)/(tabs)/exams')}
            icon="arrow-back"
            variant="outline"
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
  },

  examTitle: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },

  scoreCard: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 3,
    borderRadius: borderRadius.xl,
  },

  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },

  gradeBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },

  gradeLetter: {
    fontSize: 48,
    fontWeight: 'bold',
  },

  scoreInfo: {
    flex: 1,
  },

  percentageText: {
    fontSize: typography.sizes['3xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  scoreText: {
    fontSize: typography.sizes.lg,
    color: colors.text.light.secondary,
  },

  reviewNotice: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.warning[50],
    borderRadius: borderRadius.md,
  },

  reviewText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.warning[700],
    lineHeight: 20,
  },

  statsCard: {
    padding: spacing.base,
    marginBottom: spacing.lg,
  },

  statsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.lg,
  },

  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },

  statItem: {
    alignItems: 'center',
    gap: spacing.sm,
  },

  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  dateInfo: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  dateLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontWeight: '500',
  },

  dateValue: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
    flex: 1,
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
    padding: 0,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },

  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },

  pointsEarned: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  pointsTotal: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },

  questionContent: {
    padding: spacing.base,
    paddingTop: 0,
    gap: spacing.lg,
  },

  questionText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 24,
  },

  answerSection: {
    gap: spacing.sm,
  },

  answerLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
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

  feedbackSection: {
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },

  feedbackLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary[700],
  },

  feedbackText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  correctAnswerSection: {
    padding: spacing.md,
    backgroundColor: colors.success[50],
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },

  correctAnswerLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.success[700],
  },

  correctAnswerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 22,
  },

  actions: {
    marginBottom: spacing.xl,
  },

  actionButton: {
    width: '100%',
  },
});
