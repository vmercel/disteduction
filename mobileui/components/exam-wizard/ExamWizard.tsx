import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useUIStore } from '../../store/uiStore';
import { Button } from '../ui/Button';

export interface WizardStep {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  component: React.ComponentType<WizardStepProps>;
}

export interface WizardStepProps {
  data: any;
  wizardData: any;
  stepId: string;
  onDataChange: (data: any) => void;
  onValidationChange: (isValid: boolean) => void;
}

interface ExamWizardProps {
  steps: WizardStep[];
  onComplete: (data: any) => Promise<void>;
  onSaveDraft?: (data: any) => Promise<void>;
  initialData?: any;
}

export function ExamWizard({ steps, onComplete, onSaveDraft, initialData = {} }: ExamWizardProps) {
  const router = useRouter();
  const { showToast, setLoading } = useUIStore();

  const [currentStep, setCurrentStep] = useState(0);
  const [wizardData, setWizardData] = useState<any>(initialData);
  const [stepValidation, setStepValidation] = useState<boolean[]>(
    new Array(steps.length).fill(false)
  );
  const [isCompleting, setIsCompleting] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!onSaveDraft) return;

    const autoSaveInterval = setInterval(async () => {
      try {
        await onSaveDraft(wizardData);
        setLastSaved(new Date());
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, 30000); // 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [wizardData, onSaveDraft]);

  const handleDataChange = (stepId: string, data: any) => {
    setWizardData((prev: any) => ({
      ...prev,
      [stepId]: data,
    }));
  };

  const handleValidationChange = (stepIndex: number, isValid: boolean) => {
    setStepValidation((prev) => {
      const newValidation = [...prev];
      newValidation[stepIndex] = isValid;
      return newValidation;
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSaveDraft = async () => {
    if (!onSaveDraft) return;

    try {
      setLoading(true);
      await onSaveDraft(wizardData);
      setLastSaved(new Date());
      showToast('Draft saved successfully', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to save draft', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setIsCompleting(true);
      await onComplete(wizardData);
      showToast('Exam created successfully!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to create exam', 'error');
      throw error;
    } finally {
      setIsCompleting(false);
    }
  };

  const handleExit = () => {
    Alert.alert(
      'Exit Wizard',
      'Are you sure you want to exit? Unsaved changes will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save Draft & Exit',
          onPress: async () => {
            if (onSaveDraft) {
              await handleSaveDraft();
            }
            router.back();
          },
        },
        {
          text: 'Exit Without Saving',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  };

  const CurrentStepComponent = steps[currentStep].component;
  const currentStepData = wizardData[steps[currentStep].id] || {};
  const isCurrentStepValid = stepValidation[currentStep];
  const isLastStep = currentStep === steps.length - 1;

  return (
    <View style={styles.container}>
      {/* Header with progress */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={handleExit} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text.light.primary} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Create New Exam</Text>
            {lastSaved && (
              <Text style={styles.autoSaveText}>
                Last saved {lastSaved.toLocaleTimeString()}
              </Text>
            )}
          </View>
          {onSaveDraft && (
            <TouchableOpacity onPress={handleSaveDraft} style={styles.saveButton}>
              <Ionicons name="save-outline" size={20} color={colors.primary[600]} />
              <Text style={styles.saveButtonText}>Save Draft</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <View style={styles.stepIndicator}>
                <View
                  style={[
                    styles.stepCircle,
                    index < currentStep && styles.stepCompleted,
                    index === currentStep && styles.stepActive,
                  ]}
                >
                  {index < currentStep ? (
                    <Ionicons name="checkmark" size={16} color={colors.surface.light} />
                  ) : (
                    <Text
                      style={[
                        styles.stepNumber,
                        index === currentStep && styles.stepNumberActive,
                      ]}
                    >
                      {index + 1}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    index === currentStep && styles.stepLabelActive,
                  ]}
                >
                  {step.title}
                </Text>
              </View>
              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.stepConnector,
                    index < currentStep && styles.stepConnectorCompleted,
                  ]}
                />
              )}
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* Step content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.stepHeader}>
          <View style={styles.stepIconContainer}>
            <Ionicons
              name={steps[currentStep].icon}
              size={24}
              color={colors.primary[600]}
            />
          </View>
          <View style={styles.stepHeaderText}>
            <Text style={styles.stepTitle}>{steps[currentStep].title}</Text>
            <Text style={styles.stepDescription}>{steps[currentStep].description}</Text>
          </View>
        </View>

        <View style={styles.stepContent}>
          <CurrentStepComponent
            data={currentStepData}
            wizardData={wizardData}
            stepId={steps[currentStep].id}
            onDataChange={(data) => handleDataChange(steps[currentStep].id, data)}
            onValidationChange={(isValid) => handleValidationChange(currentStep, isValid)}
          />
        </View>
      </ScrollView>

      {/* Navigation footer */}
      <View style={styles.footer}>
        <View style={styles.footerButtons}>
          <Button
            title="Back"
            onPress={handleBack}
            variant="outline"
            disabled={currentStep === 0}
            style={styles.footerButton}
          />
          {isLastStep ? (
            <Button
              title="Complete & Publish"
              onPress={handleComplete}
              loading={isCompleting}
              disabled={!isCurrentStepValid}
              style={[styles.footerButton, styles.footerButtonPrimary]}
              icon="checkmark-circle"
            />
          ) : (
            <Button
              title="Next"
              onPress={handleNext}
              disabled={!isCurrentStepValid}
              style={[styles.footerButton, styles.footerButtonPrimary]}
              icon="arrow-forward"
            />
          )}
        </View>
        <View style={styles.stepCounter}>
          <Text style={styles.stepCounterText}>
            Step {currentStep + 1} of {steps.length}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },

  header: {
    backgroundColor: colors.surface.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
    paddingTop: spacing.lg,
    paddingBottom: spacing.base,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    marginBottom: spacing.base,
  },

  closeButton: {
    padding: spacing.xs,
  },

  headerInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },

  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  autoSaveText: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.tertiary,
    marginTop: spacing.xs,
  },

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primary[50],
  },

  saveButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '500',
    color: colors.primary[600],
  },

  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
  },

  stepIndicator: {
    alignItems: 'center',
    minWidth: 60,
  },

  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },

  stepActive: {
    backgroundColor: colors.primary[600],
  },

  stepCompleted: {
    backgroundColor: colors.success[600],
  },

  stepNumber: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
  },

  stepNumberActive: {
    color: colors.surface.light,
  },

  stepLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },

  stepLabelActive: {
    color: colors.primary[600],
    fontWeight: '600',
  },

  stepConnector: {
    flex: 1,
    height: 2,
    backgroundColor: colors.gray[200],
    marginHorizontal: spacing.xs,
    marginBottom: 24,
  },

  stepConnectorCompleted: {
    backgroundColor: colors.success[600],
  },

  content: {
    flex: 1,
  },

  stepHeader: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.surface.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  stepIconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.base,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },

  stepHeaderText: {
    flex: 1,
  },

  stepTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  stepDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },

  stepContent: {
    padding: spacing.base,
  },

  footer: {
    backgroundColor: colors.surface.light,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
    padding: spacing.base,
  },

  footerButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  footerButton: {
    flex: 1,
  },

  footerButtonPrimary: {
    backgroundColor: colors.primary[600],
  },

  stepCounter: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },

  stepCounterText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
});
