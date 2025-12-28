import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WizardStepProps } from './ExamWizard';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';

interface QuestionCount {
  mcq: number;
  fillBlank: number;
  openEnded: number;
}

interface QuestionPoints {
  mcq: number;
  fillBlank: number;
  openEnded: number;
}

interface Step2Data {
  questionCounts: QuestionCount;
  questionPoints: QuestionPoints;
}

const QUESTION_TYPES = [
  {
    id: 'mcq' as const,
    title: 'Multiple Choice',
    description: 'Questions with 4 options, one correct answer',
    icon: 'radio-button-on-outline' as const,
    color: colors.primary[600],
    defaultPoints: 2,
  },
  {
    id: 'fillBlank' as const,
    title: 'Fill in the Blank',
    description: 'Questions requiring short text answers',
    icon: 'create-outline' as const,
    color: colors.warning[600],
    defaultPoints: 3,
  },
  {
    id: 'openEnded' as const,
    title: 'Open-Ended',
    description: 'Questions requiring detailed explanations',
    icon: 'document-text-outline' as const,
    color: colors.success[600],
    defaultPoints: 5,
  },
];

export function Step2QuestionConfig({ data, onDataChange, onValidationChange }: WizardStepProps) {
  const [formData, setFormData] = useState<Step2Data>({
    questionCounts: data?.questionCounts || { mcq: 0, fillBlank: 0, openEnded: 0 },
    questionPoints: data?.questionPoints || { mcq: 2, fillBlank: 3, openEnded: 5 },
  });

  // Validate form
  useEffect(() => {
    const totalQuestions =
      formData.questionCounts.mcq +
      formData.questionCounts.fillBlank +
      formData.questionCounts.openEnded;

    const isValid = totalQuestions > 0;
    onValidationChange(isValid);
  }, [formData]);

  // Update parent
  useEffect(() => {
    onDataChange(formData);
  }, [formData]);

  const updateQuestionCount = (type: keyof QuestionCount, value: string) => {
    const count = Math.max(0, parseInt(value) || 0);
    setFormData((prev) => ({
      ...prev,
      questionCounts: {
        ...prev.questionCounts,
        [type]: count,
      },
    }));
  };

  const incrementCount = (type: keyof QuestionCount) => {
    setFormData((prev) => ({
      ...prev,
      questionCounts: {
        ...prev.questionCounts,
        [type]: prev.questionCounts[type] + 1,
      },
    }));
  };

  const decrementCount = (type: keyof QuestionCount) => {
    if (formData.questionCounts[type] > 0) {
      setFormData((prev) => ({
        ...prev,
        questionCounts: {
          ...prev.questionCounts,
          [type]: prev.questionCounts[type] - 1,
        },
      }));
    }
  };

  const updateQuestionPoints = (type: keyof QuestionPoints, value: string) => {
    const points = Math.max(1, parseInt(value) || 1);
    setFormData((prev) => ({
      ...prev,
      questionPoints: {
        ...prev.questionPoints,
        [type]: points,
      },
    }));
  };

  const getTotalQuestions = () => {
    return (
      formData.questionCounts.mcq +
      formData.questionCounts.fillBlank +
      formData.questionCounts.openEnded
    );
  };

  const getTotalPoints = () => {
    return (
      formData.questionCounts.mcq * formData.questionPoints.mcq +
      formData.questionCounts.fillBlank * formData.questionPoints.fillBlank +
      formData.questionCounts.openEnded * formData.questionPoints.openEnded
    );
  };

  const getDistributionPercentage = (count: number) => {
    const total = getTotalQuestions();
    return total > 0 ? ((count / total) * 100).toFixed(0) : '0';
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="calculator-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.summaryTitle}>Exam Summary</Text>
          </View>
          <View style={styles.summaryContent}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Questions:</Text>
              <Text style={styles.summaryValue}>{getTotalQuestions()}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Points:</Text>
              <Text style={styles.summaryValue}>{getTotalPoints()}</Text>
            </View>
          </View>
        </Card>

        {/* Question Type Cards */}
        {QUESTION_TYPES.map((questionType) => (
          <Card key={questionType.id} style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <View
                style={[styles.questionIcon, { backgroundColor: questionType.color + '20' }]}
              >
                <Ionicons name={questionType.icon} size={28} color={questionType.color} />
              </View>
              <View style={styles.questionInfo}>
                <Text style={styles.questionTitle}>{questionType.title}</Text>
                <Text style={styles.questionDescription}>{questionType.description}</Text>
              </View>
            </View>

            {/* Question Count */}
            <View style={styles.questionControl}>
              <Text style={styles.controlLabel}>Number of Questions</Text>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  style={[
                    styles.counterButton,
                    formData.questionCounts[questionType.id] === 0 &&
                      styles.counterButtonDisabled,
                  ]}
                  onPress={() => decrementCount(questionType.id)}
                  disabled={formData.questionCounts[questionType.id] === 0}
                >
                  <Ionicons name="remove" size={24} color={colors.surface.light} />
                </TouchableOpacity>

                <Input
                  value={formData.questionCounts[questionType.id].toString()}
                  onChangeText={(value) => updateQuestionCount(questionType.id, value)}
                  keyboardType="number-pad"
                  containerStyle={styles.counterInput}
                  textAlign="center"
                />

                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() => incrementCount(questionType.id)}
                >
                  <Ionicons name="add" size={24} color={colors.surface.light} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Points Per Question */}
            {formData.questionCounts[questionType.id] > 0 && (
              <View style={styles.pointsControl}>
                <Text style={styles.controlLabel}>Points Per Question</Text>
                <Input
                  value={formData.questionPoints[questionType.id].toString()}
                  onChangeText={(value) => updateQuestionPoints(questionType.id, value)}
                  keyboardType="number-pad"
                  containerStyle={styles.pointsInput}
                  suffix="points"
                />
              </View>
            )}

            {/* Subtotal */}
            {formData.questionCounts[questionType.id] > 0 && (
              <View style={styles.subtotal}>
                <Text style={styles.subtotalLabel}>Subtotal:</Text>
                <Text style={styles.subtotalValue}>
                  {formData.questionCounts[questionType.id]} questions ×{' '}
                  {formData.questionPoints[questionType.id]} points ={' '}
                  <Text style={styles.subtotalHighlight}>
                    {formData.questionCounts[questionType.id] *
                      formData.questionPoints[questionType.id]}{' '}
                    points
                  </Text>
                </Text>
              </View>
            )}
          </Card>
        ))}

        {/* Distribution Chart */}
        {getTotalQuestions() > 0 && (
          <Card style={styles.distributionCard}>
            <View style={styles.distributionHeader}>
              <Ionicons name="pie-chart-outline" size={20} color={colors.primary[600]} />
              <Text style={styles.distributionTitle}>Question Distribution</Text>
            </View>

            {QUESTION_TYPES.map((type) => {
              const count = formData.questionCounts[type.id];
              const percentage = getDistributionPercentage(count);

              if (count === 0) return null;

              return (
                <View key={type.id} style={styles.distributionItem}>
                  <View style={styles.distributionInfo}>
                    <View style={[styles.distributionDot, { backgroundColor: type.color }]} />
                    <Text style={styles.distributionLabel}>{type.title}</Text>
                    <Text style={styles.distributionCount}>
                      {count} ({percentage}%)
                    </Text>
                  </View>
                  <View style={styles.distributionBar}>
                    <View
                      style={[
                        styles.distributionBarFill,
                        { width: `${percentage}%`, backgroundColor: type.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </Card>
        )}

        {/* Recommendations */}
        <Card style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb-outline" size={20} color={colors.warning[600]} />
            <Text style={styles.tipsTitle}>Recommendations</Text>
          </View>
          <Text style={styles.tipText}>
            • Mix question types for comprehensive assessment
          </Text>
          <Text style={styles.tipText}>
            • MCQ questions are fastest to grade automatically
          </Text>
          <Text style={styles.tipText}>
            • Open-ended questions assess deeper understanding
          </Text>
          <Text style={styles.tipText}>
            • Aim for 10-20 total questions for a standard exam
          </Text>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  summaryCard: {
    marginBottom: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.primary[50],
    borderWidth: 1,
    borderColor: colors.primary[200],
  },

  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  summaryTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.primary[700],
  },

  summaryContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  summaryItem: {
    alignItems: 'center',
  },

  summaryLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  summaryValue: {
    fontSize: typography.sizes['3xl'],
    fontWeight: 'bold',
    color: colors.primary[700],
  },

  questionCard: {
    marginBottom: spacing.base,
    padding: spacing.base,
  },

  questionHeader: {
    flexDirection: 'row',
    marginBottom: spacing.base,
  },

  questionIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.base,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },

  questionInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  questionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  questionDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },

  questionControl: {
    marginBottom: spacing.md,
  },

  controlLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },

  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  counterButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.base,
    backgroundColor: colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },

  counterButtonDisabled: {
    backgroundColor: colors.gray[300],
  },

  counterInput: {
    flex: 1,
  },

  pointsControl: {
    marginBottom: spacing.md,
  },

  pointsInput: {
    maxWidth: 150,
  },

  subtotal: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  subtotalLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  subtotalValue: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
  },

  subtotalHighlight: {
    fontWeight: '600',
    color: colors.primary[600],
  },

  distributionCard: {
    marginBottom: spacing.base,
    padding: spacing.base,
  },

  distributionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  distributionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  distributionItem: {
    marginBottom: spacing.md,
  },

  distributionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },

  distributionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.sm,
  },

  distributionLabel: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
  },

  distributionCount: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  distributionBar: {
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  },

  distributionBarFill: {
    height: '100%',
  },

  tipsCard: {
    padding: spacing.base,
    backgroundColor: colors.warning[50],
    borderWidth: 1,
    borderColor: colors.warning[200],
  },

  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  tipsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.warning[700],
  },

  tipText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
});
