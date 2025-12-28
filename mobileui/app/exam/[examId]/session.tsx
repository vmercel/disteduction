import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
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
  answer?: string;
}

interface ExamSession {
  id: string;
  exam_id: string;
  exam_title: string;
  duration_minutes: number;
  started_at: string;
  questions: Question[];
  answers: Record<string, string>;
}

export default function ExamSessionScreen() {
  const router = useRouter();
  const { examId, attemptId } = useLocalSearchParams();
  const { showToast, setLoading } = useUIStore();

  const [session, setSession] = useState<ExamSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [autoSaving, setAutoSaving] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const autoSaveRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchExamSession();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, [examId, attemptId]);

  useEffect(() => {
    if (session) {
      // Start timer
      const startTime = new Date(session.started_at).getTime();
      const endTime = startTime + session.duration_minutes * 60 * 1000;

      timerRef.current = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, endTime - now);
        setTimeRemaining(Math.floor(remaining / 1000));

        if (remaining === 0) {
          handleAutoSubmit();
        }
      }, 1000);

      // Start auto-save (every 30 seconds)
      autoSaveRef.current = setInterval(() => {
        saveProgress();
      }, 30000);
    }
  }, [session]);

  const fetchExamSession = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/exams/${examId}/attempts/${attemptId}`);
      const data = response.data.data;
      setSession(data);
      setAnswers(data.answers || {});
    } catch (error: any) {
      console.error('Failed to fetch exam session:', error);
      showToast(error.response?.data?.error || 'Failed to load exam', 'error');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async () => {
    if (!session || !attemptId) return;

    try {
      setAutoSaving(true);
      await apiClient.put(`/exams/${examId}/attempts/${attemptId}/answers`, {
        answers,
      });
    } catch (error) {
      console.error('Failed to auto-save:', error);
      // Don't show toast for auto-save failures to avoid disruption
    } finally {
      setAutoSaving(false);
    }
  };

  const handleAutoSubmit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);

    Alert.alert(
      'Time Up!',
      'Your exam time has expired. Your answers will be submitted automatically.',
      [
        {
          text: 'OK',
          onPress: () => submitExam(),
        },
      ],
      { cancelable: false }
    );
  };

  const handleSubmitPress = () => {
    const unanswered = session?.questions.filter((q) => !answers[q.id]).length || 0;

    if (unanswered > 0) {
      Alert.alert(
        'Incomplete Exam',
        `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Do you want to submit anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Submit', onPress: () => router.push(`/exam/${examId}/review?attemptId=${attemptId}`) },
        ]
      );
    } else {
      router.push(`/exam/${examId}/review?attemptId=${attemptId}`);
    }
  };

  const submitExam = async () => {
    try {
      setLoading(true);
      await saveProgress(); // Final save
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

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeRemaining < 300) return colors.danger[600]; // < 5 minutes
    if (timeRemaining < 900) return colors.warning[600]; // < 15 minutes
    return colors.success[600];
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (session && currentQuestionIndex < session.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleQuestionNavigate = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const renderQuestion = (question: Question) => {
    switch (question.type) {
      case 'multiple_choice':
        return (
          <View style={styles.questionContent}>
            <Text style={styles.questionText}>{question.question_text}</Text>
            <View style={styles.optionsContainer}>
              {question.options?.map((option, index) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionCard,
                    answers[question.id] === option.id && styles.optionCardSelected,
                  ]}
                  onPress={() => handleAnswerChange(question.id, option.id)}
                >
                  <View
                    style={[
                      styles.optionRadio,
                      answers[question.id] === option.id && styles.optionRadioSelected,
                    ]}
                  >
                    {answers[question.id] === option.id && (
                      <View style={styles.optionRadioInner} />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      answers[question.id] === option.id && styles.optionTextSelected,
                    ]}
                  >
                    {String.fromCharCode(65 + index)}. {option.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'fill_blank':
        return (
          <View style={styles.questionContent}>
            <Text style={styles.questionText}>{question.question_text}</Text>
            <TextInput
              style={styles.fillBlankInput}
              placeholder="Enter your answer..."
              value={answers[question.id] || ''}
              onChangeText={(text) => handleAnswerChange(question.id, text)}
              multiline
              numberOfLines={2}
            />
          </View>
        );

      case 'open_ended':
        return (
          <View style={styles.questionContent}>
            <Text style={styles.questionText}>{question.question_text}</Text>
            <TextInput
              style={styles.openEndedInput}
              placeholder="Write your answer here..."
              value={answers[question.id] || ''}
              onChangeText={(text) => handleAnswerChange(question.id, text)}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
            />
            <Text style={styles.characterCount}>
              {(answers[question.id] || '').length} characters
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  if (!session) {
    return (
      <Screen loading>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading exam...</Text>
        </View>
      </Screen>
    );
  }

  const currentQuestion = session.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / session.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <Screen>
      <View style={styles.container}>
        {/* Timer Header */}
        <View style={styles.timerHeader}>
          <View style={styles.timerInfo}>
            <Ionicons name="time" size={24} color={getTimerColor()} />
            <Text style={[styles.timerText, { color: getTimerColor() }]}>
              {formatTime(timeRemaining)}
            </Text>
          </View>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              {answeredCount} / {session.questions.length} answered
            </Text>
            {autoSaving && (
              <View style={styles.savingIndicator}>
                <Ionicons name="cloud-upload" size={16} color={colors.primary[600]} />
                <Text style={styles.savingText}>Saving...</Text>
              </View>
            )}
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        {/* Question Card */}
        <ScrollView style={styles.questionContainer}>
          <Card style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <View style={styles.questionBadge}>
                <Text style={styles.questionNumber}>
                  Question {currentQuestionIndex + 1} of {session.questions.length}
                </Text>
              </View>
              <View style={styles.pointsBadge}>
                <Ionicons name="trophy" size={16} color={colors.warning[600]} />
                <Text style={styles.pointsText}>{currentQuestion.points} pts</Text>
              </View>
            </View>

            <View style={styles.questionTypeBadge}>
              <Text style={styles.questionTypeText}>
                {currentQuestion.type === 'multiple_choice' && 'Multiple Choice'}
                {currentQuestion.type === 'fill_blank' && 'Fill in the Blank'}
                {currentQuestion.type === 'open_ended' && 'Open Ended'}
              </Text>
            </View>

            {renderQuestion(currentQuestion)}
          </Card>

          {/* Question Navigation Grid */}
          <Card style={styles.navigationCard}>
            <Text style={styles.navigationTitle}>Quick Navigation</Text>
            <View style={styles.navigationGrid}>
              {session.questions.map((q, index) => (
                <TouchableOpacity
                  key={q.id}
                  style={[
                    styles.navButton,
                    index === currentQuestionIndex && styles.navButtonCurrent,
                    answers[q.id] && styles.navButtonAnswered,
                  ]}
                  onPress={() => handleQuestionNavigate(index)}
                >
                  <Text
                    style={[
                      styles.navButtonText,
                      index === currentQuestionIndex && styles.navButtonTextCurrent,
                      answers[q.id] && styles.navButtonTextAnswered,
                    ]}
                  >
                    {index + 1}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        </ScrollView>

        {/* Navigation Footer */}
        <View style={styles.footer}>
          <View style={styles.navigationButtons}>
            <Button
              title="Previous"
              onPress={handlePrevious}
              variant="outline"
              icon="chevron-back"
              style={styles.navActionButton}
              disabled={currentQuestionIndex === 0}
            />
            {currentQuestionIndex < session.questions.length - 1 ? (
              <Button
                title="Next"
                onPress={handleNext}
                icon="chevron-forward"
                style={styles.navActionButton}
              />
            ) : (
              <Button
                title="Review & Submit"
                onPress={handleSubmitPress}
                icon="checkmark-circle"
                style={styles.navActionButton}
              />
            )}
          </View>
        </View>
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

  timerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  timerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  timerText: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },

  progressInfo: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },

  progressText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  savingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  savingText: {
    fontSize: typography.sizes.xs,
    color: colors.primary[600],
  },

  progressBar: {
    height: 4,
    backgroundColor: colors.gray[200],
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary[600],
  },

  questionContainer: {
    flex: 1,
    padding: spacing.base,
  },

  questionCard: {
    padding: spacing.base,
    marginBottom: spacing.lg,
  },

  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  questionBadge: {
    backgroundColor: colors.primary[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },

  questionNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary[700],
  },

  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.warning[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },

  pointsText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.warning[700],
  },

  questionTypeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.gray[100],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },

  questionTypeText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
    color: colors.text.light.secondary,
    textTransform: 'uppercase',
  },

  questionContent: {
    gap: spacing.lg,
  },

  questionText: {
    fontSize: typography.sizes.lg,
    color: colors.text.light.primary,
    lineHeight: 28,
    fontWeight: '500',
  },

  optionsContainer: {
    gap: spacing.md,
  },

  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    borderWidth: 2,
    borderColor: colors.gray[200],
    borderRadius: borderRadius.lg,
    backgroundColor: colors.white,
  },

  optionCardSelected: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[50],
  },

  optionRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.gray[400],
    justifyContent: 'center',
    alignItems: 'center',
  },

  optionRadioSelected: {
    borderColor: colors.primary[600],
  },

  optionRadioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary[600],
  },

  optionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: 24,
  },

  optionTextSelected: {
    color: colors.primary[700],
    fontWeight: '500',
  },

  fillBlankInput: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    minHeight: 60,
  },

  openEndedInput: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    minHeight: 200,
  },

  characterCount: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.tertiary,
    textAlign: 'right',
  },

  navigationCard: {
    padding: spacing.base,
    marginBottom: spacing.xl,
  },

  navigationTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  navigationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  navButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.gray[300],
    backgroundColor: colors.white,
  },

  navButtonCurrent: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[600],
  },

  navButtonAnswered: {
    backgroundColor: colors.success[50],
    borderColor: colors.success[600],
  },

  navButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
  },

  navButtonTextCurrent: {
    color: colors.white,
  },

  navButtonTextAnswered: {
    color: colors.success[700],
  },

  footer: {
    padding: spacing.base,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  navigationButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  navActionButton: {
    flex: 1,
  },
});
