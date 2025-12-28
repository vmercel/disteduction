import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';
import { useUIStore } from '../../../store/uiStore';
import { apiClient } from '../../../services/api.client';

interface ExamDetails {
  id: string;
  title: string;
  course_name: string;
  duration_minutes: number;
  total_points: number;
  question_count: number;
  instructions?: string;
  shuffle_questions: boolean;
  shuffle_mcq_options: boolean;
  allow_retakes: boolean;
  max_attempts: number;
  attempts_taken: number;
}

export default function ExamInstructionsScreen() {
  const router = useRouter();
  const { examId } = useLocalSearchParams();
  const { showToast, setLoading } = useUIStore();
  const [exam, setExam] = useState<ExamDetails | null>(null);
  const [fetchingExam, setFetchingExam] = useState(true);

  useEffect(() => {
    fetchExamDetails();
  }, [examId]);

  const fetchExamDetails = async () => {
    try {
      setFetchingExam(true);
      const response = await apiClient.get(`/exams/${examId}`);
      setExam(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch exam details:', error);
      showToast(error.response?.data?.error || 'Failed to load exam details', 'error');
      router.back();
    } finally {
      setFetchingExam(false);
    }
  };

  const handleStartExam = async () => {
    Alert.alert(
      'Start Exam?',
      'Once you start, the timer will begin. Make sure you have a stable internet connection.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: async () => {
            try {
              setLoading(true);
              // Create exam attempt
              const response = await apiClient.post(`/exams/${examId}/start`);
              const attemptId = response.data.data.attempt_id;

              // Navigate to exam session
              router.replace(`/exam/${examId}/session?attemptId=${attemptId}`);
            } catch (error: any) {
              console.error('Failed to start exam:', error);
              showToast(error.response?.data?.error || 'Failed to start exam', 'error');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ${mins} minute${mins !== 1 ? 's' : ''}`;
    }
    return `${mins} minute${mins !== 1 ? 's' : ''}`;
  };

  if (fetchingExam || !exam) {
    return (
      <Screen loading={fetchingExam}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading exam details...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Ionicons name="document-text" size={48} color={colors.primary[600]} />
          <Text style={styles.title}>{exam.title}</Text>
          <Text style={styles.courseName}>{exam.course_name}</Text>
        </View>

        <Card style={styles.overviewCard}>
          <Text style={styles.sectionTitle}>Exam Overview</Text>

          <View style={styles.overviewItem}>
            <View style={styles.overviewIcon}>
              <Ionicons name="time" size={24} color={colors.primary[600]} />
            </View>
            <View style={styles.overviewContent}>
              <Text style={styles.overviewLabel}>Duration</Text>
              <Text style={styles.overviewValue}>{formatDuration(exam.duration_minutes)}</Text>
            </View>
          </View>

          <View style={styles.overviewItem}>
            <View style={styles.overviewIcon}>
              <Ionicons name="help-circle" size={24} color={colors.primary[600]} />
            </View>
            <View style={styles.overviewContent}>
              <Text style={styles.overviewLabel}>Questions</Text>
              <Text style={styles.overviewValue}>{exam.question_count} questions</Text>
            </View>
          </View>

          <View style={styles.overviewItem}>
            <View style={styles.overviewIcon}>
              <Ionicons name="trophy" size={24} color={colors.primary[600]} />
            </View>
            <View style={styles.overviewContent}>
              <Text style={styles.overviewLabel}>Total Points</Text>
              <Text style={styles.overviewValue}>{exam.total_points} points</Text>
            </View>
          </View>

          {exam.allow_retakes && (
            <View style={styles.overviewItem}>
              <View style={styles.overviewIcon}>
                <Ionicons name="refresh" size={24} color={colors.primary[600]} />
              </View>
              <View style={styles.overviewContent}>
                <Text style={styles.overviewLabel}>Attempts</Text>
                <Text style={styles.overviewValue}>
                  {exam.attempts_taken} of {exam.max_attempts} used
                </Text>
              </View>
            </View>
          )}
        </Card>

        <Card style={styles.instructionsCard}>
          <Text style={styles.sectionTitle}>Instructions</Text>

          <View style={styles.instructionsList}>
            <View style={styles.instructionItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.instructionText}>
                Read each question carefully before answering
              </Text>
            </View>

            <View style={styles.instructionItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.instructionText}>
                Your progress will be automatically saved
              </Text>
            </View>

            <View style={styles.instructionItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.instructionText}>
                The timer will start as soon as you begin
              </Text>
            </View>

            <View style={styles.instructionItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success[600]} />
              <Text style={styles.instructionText}>
                You can navigate between questions freely
              </Text>
            </View>

            {exam.shuffle_questions && (
              <View style={styles.instructionItem}>
                <Ionicons name="shuffle" size={20} color={colors.warning[600]} />
                <Text style={styles.instructionText}>
                  Questions will be presented in random order
                </Text>
              </View>
            )}

            {exam.shuffle_mcq_options && (
              <View style={styles.instructionItem}>
                <Ionicons name="shuffle" size={20} color={colors.warning[600]} />
                <Text style={styles.instructionText}>
                  Multiple choice options will be shuffled
                </Text>
              </View>
            )}

            <View style={styles.instructionItem}>
              <Ionicons name="alert-circle" size={20} color={colors.danger[600]} />
              <Text style={styles.instructionText}>
                The exam will auto-submit when time runs out
              </Text>
            </View>

            <View style={styles.instructionItem}>
              <Ionicons name="alert-circle" size={20} color={colors.danger[600]} />
              <Text style={styles.instructionText}>
                Ensure stable internet connection throughout
              </Text>
            </View>
          </View>

          {exam.instructions && (
            <View style={styles.customInstructions}>
              <Text style={styles.customInstructionsTitle}>Additional Instructions:</Text>
              <Text style={styles.customInstructionsText}>{exam.instructions}</Text>
            </View>
          )}
        </Card>

        <Card style={styles.warningCard}>
          <View style={styles.warningHeader}>
            <Ionicons name="warning" size={24} color={colors.warning[600]} />
            <Text style={styles.warningTitle}>Important</Text>
          </View>
          <Text style={styles.warningText}>
            Once you start the exam, the timer will begin immediately. Make sure you are ready
            and have enough time to complete the exam in one sitting.
          </Text>
        </Card>

        <View style={styles.actions}>
          <Button
            title="Cancel"
            onPress={() => router.back()}
            variant="outline"
            style={styles.actionButton}
          />
          <Button
            title="Start Exam"
            onPress={handleStartExam}
            icon="play-circle"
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

  courseName: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.xs,
  },

  overviewCard: {
    padding: spacing.base,
    marginBottom: spacing.lg,
  },

  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  overviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
    marginBottom: spacing.sm,
  },

  overviewIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
  },

  overviewContent: {
    flex: 1,
  },

  overviewLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  overviewValue: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  instructionsCard: {
    padding: spacing.base,
    marginBottom: spacing.lg,
  },

  instructionsList: {
    gap: spacing.md,
  },

  instructionItem: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },

  instructionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 24,
  },

  customInstructions: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.md,
  },

  customInstructionsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.primary[700],
    marginBottom: spacing.sm,
  },

  customInstructionsText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 24,
  },

  warningCard: {
    padding: spacing.base,
    backgroundColor: colors.warning[50],
    marginBottom: spacing.xl,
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

  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  actionButton: {
    flex: 1,
  },
});
