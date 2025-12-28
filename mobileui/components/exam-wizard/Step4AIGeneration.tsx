import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WizardStepProps } from './ExamWizard';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useUIStore } from '../../store/uiStore';

interface Question {
  id: string;
  type: 'mcq' | 'fillBlank' | 'openEnded';
  question: string;
  points: number;
  options?: string[];
  correctAnswer: string | number;
  explanation?: string;
  rubric?: Array<{ criterion: string; points: number }>;
}

interface Step4Data {
  questions: Question[];
  generated: boolean;
}

export function Step4AIGeneration({ data, wizardData, onDataChange, onValidationChange }: WizardStepProps) {
  const { showToast } = useUIStore();
  const [formData, setFormData] = useState<Step4Data>({
    questions: data?.questions || [],
    generated: data?.generated || false,
  });

  const [generating, setGenerating] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [editingIndex, setEditingIndex] = useState<number>(-1);

  // Validate
  useEffect(() => {
    onValidationChange(formData.questions.length > 0);
  }, [formData]);

  // Update parent
  useEffect(() => {
    onDataChange(formData);
  }, [formData]);

  const handleGenerateQuestions = async () => {
    try {
      setGenerating(true);

      const questionCounts = wizardData?.questionConfig?.questionCounts || {
        mcq: 0,
        fillBlank: 0,
        openEnded: 0,
      };
      const questionPoints = wizardData?.questionConfig?.questionPoints || {
        mcq: 2,
        fillBlank: 3,
        openEnded: 5,
      };

      const totalRequested =
        (questionCounts.mcq || 0) + (questionCounts.fillBlank || 0) + (questionCounts.openEnded || 0);

      if (totalRequested <= 0) {
        throw new Error('Please configure how many questions to generate (Step 2).');
      }

      await simulateAIGeneration(questionCounts, questionPoints);

      setFormData((prev) => ({ ...prev, generated: true }));
      showToast('Questions generated successfully!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to generate questions', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const simulateAIGeneration = async (
    questionCounts: { mcq: number; fillBlank: number; openEnded: number },
    questionPoints: { mcq: number; fillBlank: number; openEnded: number }
  ): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const now = Date.now();
        const contextTitle = wizardData?.basicConfig?.examTitle || 'the material';

        const sampleQuestions: Question[] = [];

        for (let i = 0; i < (questionCounts.mcq || 0); i++) {
          sampleQuestions.push({
            id: `mcq-${now}-${i + 1}`,
            type: 'mcq',
            question: `Sample MCQ ${i + 1} about ${contextTitle}: Which option best completes the statement?`,
            points: questionPoints.mcq,
            options: [
              'Option A (distractor)',
              'Option B (correct)',
              'Option C (distractor)',
              'Option D (distractor)',
            ],
            correctAnswer: 1,
            explanation: 'Option B is correct based on the provided material.',
          });
        }

        for (let i = 0; i < (questionCounts.fillBlank || 0); i++) {
          sampleQuestions.push({
            id: `fillBlank-${now}-${i + 1}`,
            type: 'fillBlank',
            question: `Fill in the blank (${i + 1}): The _____ is a key concept discussed in ${contextTitle}.`,
            points: questionPoints.fillBlank,
            correctAnswer: 'answer',
            explanation: 'This term refers to the key concept in the material.',
          });
        }

        for (let i = 0; i < (questionCounts.openEnded || 0); i++) {
          sampleQuestions.push({
            id: `openEnded-${now}-${i + 1}`,
            type: 'openEnded',
            question: `Open-ended (${i + 1}): Explain a core idea from ${contextTitle} and provide an example.`,
            points: questionPoints.openEnded,
            correctAnswer:
              'A strong answer includes a clear definition, key points, and a relevant example from the material.',
            rubric: [
              { criterion: 'Defines the concept clearly', points: Number((questionPoints.openEnded * 0.4).toFixed(1)) },
              { criterion: 'Explains key details', points: Number((questionPoints.openEnded * 0.3).toFixed(1)) },
              { criterion: 'Provides a relevant example', points: Number((questionPoints.openEnded * 0.3).toFixed(1)) },
            ],
          });
        }

        setFormData((prev) => ({ ...prev, questions: sampleQuestions }));
        resolve();
      }, 800);
    });
  };

  const handleEditQuestion = (question: Question, index: number) => {
    setEditingQuestion({ ...question });
    setEditingIndex(index);
    setEditModalVisible(true);
  };

  const handleSaveEdit = () => {
    if (!editingQuestion) return;

    const updatedQuestions = [...formData.questions];
    updatedQuestions[editingIndex] = editingQuestion;

    setFormData((prev) => ({ ...prev, questions: updatedQuestions }));
    setEditModalVisible(false);
    setEditingQuestion(null);
    setEditingIndex(-1);

    showToast('Question updated', 'success');
  };

  const handleDeleteQuestion = (index: number) => {
    Alert.alert('Delete Question', 'Are you sure you want to delete this question?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const updatedQuestions = formData.questions.filter((_, i) => i !== index);
          setFormData((prev) => ({ ...prev, questions: updatedQuestions }));
          showToast('Question deleted', 'success');
        },
      },
    ]);
  };

  const handleRegenerateAll = () => {
    Alert.alert(
      'Regenerate All Questions',
      'This will replace all current questions. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Regenerate',
          style: 'destructive',
          onPress: () => {
            setFormData((prev) => ({ ...prev, questions: [], generated: false }));
            handleGenerateQuestions();
          },
        },
      ]
    );
  };

  const getTotalPoints = () => {
    return formData.questions.reduce((sum, q) => sum + q.points, 0);
  };

  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case 'mcq':
        return 'radio-button-on-outline';
      case 'fillBlank':
        return 'create-outline';
      case 'openEnded':
        return 'document-text-outline';
      default:
        return 'help-outline';
    }
  };

  const getQuestionTypeColor = (type: string) => {
    switch (type) {
      case 'mcq':
        return colors.primary[600];
      case 'fillBlank':
        return colors.warning[600];
      case 'openEnded':
        return colors.success[600];
      default:
        return colors.gray[600];
    }
  };

  const renderQuestion = ({ item, index }: { item: Question; index: number }) => {
    const typeColor = getQuestionTypeColor(item.type);

    return (
      <Card style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <View style={[styles.questionTypeIcon, { backgroundColor: typeColor + '20' }]}>
            <Ionicons name={getQuestionTypeIcon(item.type)} size={20} color={typeColor} />
          </View>
          <View style={styles.questionHeaderText}>
            <Text style={styles.questionNumber}>Question {index + 1}</Text>
            <Text style={styles.questionPoints}>{item.points} points</Text>
          </View>
          <View style={styles.questionActions}>
            <TouchableOpacity
              onPress={() => handleEditQuestion(item, index)}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={20} color={colors.primary[600]} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDeleteQuestion(index)}
              style={styles.actionButton}
            >
              <Ionicons name="trash-outline" size={20} color={colors.danger[600]} />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.questionText}>{item.question}</Text>

        {item.type === 'mcq' && item.options && (
          <View style={styles.optionsList}>
            {item.options.map((option, optIndex) => (
              <View
                key={optIndex}
                style={[
                  styles.option,
                  optIndex === item.correctAnswer && styles.correctOption,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    optIndex === item.correctAnswer && styles.correctOptionText,
                  ]}
                >
                  {String.fromCharCode(65 + optIndex)}. {option}
                </Text>
                {optIndex === item.correctAnswer && (
                  <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                )}
              </View>
            ))}
          </View>
        )}

        {item.type === 'fillBlank' && (
          <View style={styles.answerPreview}>
            <Text style={styles.answerLabel}>Correct Answer:</Text>
            <Text style={styles.answerValue}>{item.correctAnswer}</Text>
          </View>
        )}

        {item.explanation && (
          <View style={styles.explanation}>
            <Text style={styles.explanationLabel}>Explanation:</Text>
            <Text style={styles.explanationText}>{item.explanation}</Text>
          </View>
        )}
      </Card>
    );
  };

  if (!formData.generated) {
    return (
      <View style={styles.generateContainer}>
        <View style={styles.generateContent}>
          <View style={styles.aiIcon}>
            <Ionicons name="sparkles" size={64} color={colors.primary[600]} />
          </View>
          <Text style={styles.generateTitle}>AI Question Generation</Text>
          <Text style={styles.generateDescription}>
            Our AI will analyze the selected material pages and generate {'\n'}
            high-quality exam questions based on your specifications.
          </Text>

          {generating ? (
            <View style={styles.generatingContainer}>
              <ActivityIndicator size="large" color={colors.primary[600]} />
              <Text style={styles.generatingText}>Generating questions...</Text>
              <Text style={styles.generatingSubtext}>
                This may take a minute. Please wait.
              </Text>
            </View>
          ) : (
            <Button
              title="Generate Questions with AI"
              onPress={handleGenerateQuestions}
              icon="sparkles"
              style={styles.generateButton}
            />
          )}

          <View style={styles.aiFeatures}>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.featureText}>Content-relevant questions</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.featureText}>Appropriate difficulty level</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.featureText}>Editable after generation</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success[600]} />
            <Text style={styles.summaryTitle}>Questions Generated Successfully!</Text>
          </View>
          <View style={styles.summaryStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formData.questions.length}</Text>
              <Text style={styles.statLabel}>Total Questions</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{getTotalPoints()}</Text>
              <Text style={styles.statLabel}>Total Points</Text>
            </View>
          </View>
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Regenerate All"
            onPress={handleRegenerateAll}
            variant="outline"
            icon="refresh"
            style={styles.actionButton}
          />
        </View>

        {/* Questions List */}
        <FlatList
          data={formData.questions}
          renderItem={renderQuestion}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      </View>

      {/* Edit Question Modal */}
      {editingQuestion && (
        <Modal
          visible={editModalVisible}
          onClose={() => setEditModalVisible(false)}
          title="Edit Question"
        >
          <View style={styles.editForm}>
            <Input
              label="Question"
              value={editingQuestion.question}
              onChangeText={(text) =>
                setEditingQuestion({ ...editingQuestion, question: text })
              }
              multiline
              numberOfLines={3}
            />

            <Input
              label="Points"
              value={editingQuestion.points.toString()}
              onChangeText={(text) =>
                setEditingQuestion({ ...editingQuestion, points: parseInt(text) || 0 })
              }
              keyboardType="number-pad"
            />

            <View style={styles.editActions}>
              <Button
                title="Cancel"
                onPress={() => setEditModalVisible(false)}
                variant="outline"
                style={styles.editActionButton}
              />
              <Button
                title="Save"
                onPress={handleSaveEdit}
                style={styles.editActionButton}
              />
            </View>
          </View>
        </Modal>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  generateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  generateContent: {
    alignItems: 'center',
    maxWidth: 400,
  },

  aiIcon: {
    marginBottom: spacing.lg,
  },

  generateTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },

  generateDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },

  generatingContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },

  generatingText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginTop: spacing.lg,
  },

  generatingSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginTop: spacing.sm,
  },

  generateButton: {
    minWidth: 250,
    marginBottom: spacing.xl,
  },

  aiFeatures: {
    alignSelf: 'stretch',
    gap: spacing.md,
  },

  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  featureText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
  },

  summaryCard: {
    marginBottom: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.success[50],
    borderWidth: 1,
    borderColor: colors.success[200],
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
    color: colors.success[700],
  },

  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  statItem: {
    alignItems: 'center',
  },

  statValue: {
    fontSize: typography.sizes['3xl'],
    fontWeight: 'bold',
    color: colors.success[700],
  },

  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  actions: {
    marginBottom: spacing.base,
  },

  questionCard: {
    marginBottom: spacing.base,
    padding: spacing.base,
  },

  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  questionTypeIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },

  questionHeaderText: {
    flex: 1,
  },

  questionNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  questionPoints: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.secondary,
  },

  questionActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  actionButton: {
    padding: spacing.sm,
  },

  questionText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    marginBottom: spacing.md,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },

  optionsList: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },

  correctOption: {
    backgroundColor: colors.success[50],
    borderColor: colors.success[300],
  },

  optionText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
  },

  correctOptionText: {
    fontWeight: '500',
    color: colors.success[700],
  },

  answerPreview: {
    padding: spacing.md,
    backgroundColor: colors.success[50],
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },

  answerLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  answerValue: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.success[700],
  },

  explanation: {
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.sm,
  },

  explanationLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  explanationText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },

  editForm: {
    gap: spacing.base,
  },

  editActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },

  editActionButton: {
    flex: 1,
  },
});
