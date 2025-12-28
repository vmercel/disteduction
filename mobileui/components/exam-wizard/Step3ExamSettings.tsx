import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { WizardStepProps } from './ExamWizard';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';

interface Step3Data {
  durationMinutes: number;
  startDate: Date;
  endDate: Date;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  allowRetakes: boolean;
  maxAttempts: number;
  showCorrectAnswers: boolean;
  showResultsImmediately: boolean;
}

export function Step3ExamSettings({ data, onDataChange, onValidationChange }: WizardStepProps) {
  const [formData, setFormData] = useState<Step3Data>({
    durationMinutes: data?.durationMinutes || 60,
    startDate: data?.startDate ? new Date(data.startDate) : new Date(),
    endDate: data?.endDate
      ? new Date(data.endDate)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    shuffleQuestions: data?.shuffleQuestions ?? true,
    shuffleOptions: data?.shuffleOptions ?? true,
    allowRetakes: data?.allowRetakes ?? false,
    maxAttempts: data?.maxAttempts || 1,
    showCorrectAnswers: data?.showCorrectAnswers ?? true,
    showResultsImmediately: data?.showResultsImmediately ?? true,
  });

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Validate form
  useEffect(() => {
    const isValid =
      formData.durationMinutes > 0 &&
      formData.startDate < formData.endDate &&
      (!formData.allowRetakes || formData.maxAttempts > 0);

    onValidationChange(isValid);
  }, [formData]);

  // Update parent
  useEffect(() => {
    onDataChange(formData);
  }, [formData]);

  const updateFormData = (updates: Partial<Step3Data>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      updateFormData({ startDate: selectedDate });
    }
  };

  const handleEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      updateFormData({ endDate: selectedDate });
    }
  };

  const getDurationHours = () => {
    return Math.floor(formData.durationMinutes / 60);
  };

  const getDurationRemainingMinutes = () => {
    return formData.durationMinutes % 60;
  };

  const getExamWindow = () => {
    const start = formData.startDate;
    const end = formData.endDate;
    const diffMs = end.getTime() - start.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
    }
    return `${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Time Limit */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.sectionTitle}>Time Limit</Text>
          </View>
          <Text style={styles.sectionDescription}>
            How long students have to complete the exam
          </Text>

          <View style={styles.durationInputs}>
            <View style={styles.durationInput}>
              <Input
                label="Hours"
                value={getDurationHours().toString()}
                onChangeText={(value) => {
                  const hours = parseInt(value) || 0;
                  updateFormData({
                    durationMinutes: hours * 60 + getDurationRemainingMinutes(),
                  });
                }}
                keyboardType="number-pad"
              />
            </View>
            <Text style={styles.durationSeparator}>:</Text>
            <View style={styles.durationInput}>
              <Input
                label="Minutes"
                value={getDurationRemainingMinutes().toString()}
                onChangeText={(value) => {
                  const minutes = Math.min(59, parseInt(value) || 0);
                  updateFormData({
                    durationMinutes: getDurationHours() * 60 + minutes,
                  });
                }}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <Text style={styles.helperText}>
            Total: {formData.durationMinutes} minutes (
            {getDurationHours()}h {getDurationRemainingMinutes()}m)
          </Text>
        </Card>

        {/* Exam Window */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="calendar-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.sectionTitle}>Exam Window</Text>
          </View>
          <Text style={styles.sectionDescription}>
            When students can access and take the exam
          </Text>

          {/* Start Date */}
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowStartPicker(true)}
          >
            <View style={styles.dateInfo}>
              <Text style={styles.dateLabel}>Start Date & Time</Text>
              <Text style={styles.dateValue}>
                {formData.startDate.toLocaleString()}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light.secondary} />
          </TouchableOpacity>

          {showStartPicker && (
            <DateTimePicker
              value={formData.startDate}
              mode="datetime"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleStartDateChange}
              minimumDate={new Date()}
            />
          )}

          {/* End Date */}
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowEndPicker(true)}
          >
            <View style={styles.dateInfo}>
              <Text style={styles.dateLabel}>End Date & Time</Text>
              <Text style={styles.dateValue}>{formData.endDate.toLocaleString()}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light.secondary} />
          </TouchableOpacity>

          {showEndPicker && (
            <DateTimePicker
              value={formData.endDate}
              mode="datetime"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleEndDateChange}
              minimumDate={formData.startDate}
            />
          )}

          <View style={styles.windowInfo}>
            <Ionicons name="information-circle-outline" size={16} color={colors.primary[600]} />
            <Text style={styles.windowInfoText}>
              Exam will be available for {getExamWindow()}
            </Text>
          </View>
        </Card>

        {/* Question Settings */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="shuffle-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.sectionTitle}>Question Settings</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Shuffle Questions</Text>
              <Text style={styles.settingDescription}>
                Randomize question order for each student
              </Text>
            </View>
            <Switch
              value={formData.shuffleQuestions}
              onValueChange={(value) => updateFormData({ shuffleQuestions: value })}
              trackColor={{ false: colors.gray[300], true: colors.primary[600] }}
              thumbColor={colors.surface.light}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Shuffle MCQ Options</Text>
              <Text style={styles.settingDescription}>
                Randomize answer choices for multiple choice questions
              </Text>
            </View>
            <Switch
              value={formData.shuffleOptions}
              onValueChange={(value) => updateFormData({ shuffleOptions: value })}
              trackColor={{ false: colors.gray[300], true: colors.primary[600] }}
              thumbColor={colors.surface.light}
            />
          </View>
        </Card>

        {/* Retake Settings */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="refresh-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.sectionTitle}>Retake Policy</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Allow Retakes</Text>
              <Text style={styles.settingDescription}>
                Let students attempt the exam multiple times
              </Text>
            </View>
            <Switch
              value={formData.allowRetakes}
              onValueChange={(value) => updateFormData({ allowRetakes: value })}
              trackColor={{ false: colors.gray[300], true: colors.primary[600] }}
              thumbColor={colors.surface.light}
            />
          </View>

          {formData.allowRetakes && (
            <View style={styles.maxAttemptsContainer}>
              <Text style={styles.maxAttemptsLabel}>Maximum Attempts</Text>
              <Input
                value={formData.maxAttempts.toString()}
                onChangeText={(value) => {
                  const attempts = Math.max(1, parseInt(value) || 1);
                  updateFormData({ maxAttempts: attempts });
                }}
                keyboardType="number-pad"
                containerStyle={styles.maxAttemptsInput}
              />
            </View>
          )}
        </Card>

        {/* Results Settings */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bar-chart-outline" size={24} color={colors.primary[600]} />
            <Text style={styles.sectionTitle}>Results & Feedback</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Show Results Immediately</Text>
              <Text style={styles.settingDescription}>
                Display scores right after submission
              </Text>
            </View>
            <Switch
              value={formData.showResultsImmediately}
              onValueChange={(value) => updateFormData({ showResultsImmediately: value })}
              trackColor={{ false: colors.gray[300], true: colors.primary[600] }}
              thumbColor={colors.surface.light}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Show Correct Answers</Text>
              <Text style={styles.settingDescription}>
                Let students see correct answers after submission
              </Text>
            </View>
            <Switch
              value={formData.showCorrectAnswers}
              onValueChange={(value) => updateFormData({ showCorrectAnswers: value })}
              trackColor={{ false: colors.gray[300], true: colors.primary[600] }}
              thumbColor={colors.surface.light}
            />
          </View>
        </Card>

        {/* Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="eye-outline" size={20} color={colors.primary[600]} />
            <Text style={styles.summaryTitle}>Settings Summary</Text>
          </View>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryItem}>
              ⏱️ Duration: {getDurationHours()}h {getDurationRemainingMinutes()}m
            </Text>
            <Text style={styles.summaryItem}>
              📅 Available: {formData.startDate.toLocaleDateString()} -{' '}
              {formData.endDate.toLocaleDateString()}
            </Text>
            <Text style={styles.summaryItem}>
              🔀 Shuffling: {formData.shuffleQuestions ? 'Questions' : ''}{' '}
              {formData.shuffleQuestions && formData.shuffleOptions ? '&' : ''}{' '}
              {formData.shuffleOptions ? 'Options' : ''}{' '}
              {!formData.shuffleQuestions && !formData.shuffleOptions ? 'Disabled' : ''}
            </Text>
            <Text style={styles.summaryItem}>
              🔁 Attempts: {formData.allowRetakes ? formData.maxAttempts : '1 (no retakes)'}
            </Text>
            <Text style={styles.summaryItem}>
              📊 Feedback: {formData.showResultsImmediately ? 'Immediate' : 'Delayed'}
              {formData.showCorrectAnswers ? ' + Answers shown' : ''}
            </Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  section: {
    marginBottom: spacing.base,
    padding: spacing.base,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  sectionDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.base,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },

  durationInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  durationInput: {
    flex: 1,
  },

  durationSeparator: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.secondary,
    paddingBottom: spacing.md,
  },

  helperText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    marginTop: spacing.sm,
  },

  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.base,
    marginBottom: spacing.md,
  },

  dateInfo: {
    flex: 1,
  },

  dateLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  dateValue: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
  },

  windowInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.sm,
  },

  windowInfoText: {
    fontSize: typography.sizes.sm,
    color: colors.primary[700],
  },

  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  settingInfo: {
    flex: 1,
    marginRight: spacing.md,
  },

  settingLabel: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  settingDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },

  maxAttemptsContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },

  maxAttemptsLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },

  maxAttemptsInput: {
    maxWidth: 100,
  },

  summaryCard: {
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
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.primary[700],
  },

  summaryContent: {
    gap: spacing.sm,
  },

  summaryItem: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
});
