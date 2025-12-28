import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WizardStepProps } from './ExamWizard';
import { Card } from '../ui/Card';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';

interface Step5Data {
  publishOnline: boolean;
  generatePDF: boolean;
}

export function Step5OutputSelection({ data, onDataChange, onValidationChange }: WizardStepProps) {
  const [formData, setFormData] = useState<Step5Data>({
    publishOnline: data?.publishOnline ?? true,
    generatePDF: data?.generatePDF ?? false,
  });

  // Validate
  useEffect(() => {
    const isValid = formData.publishOnline || formData.generatePDF;
    onValidationChange(isValid);
  }, [formData]);

  // Update parent
  useEffect(() => {
    onDataChange(formData);
  }, [formData]);

  const toggleOption = (option: keyof Step5Data) => {
    setFormData((prev) => ({ ...prev, [option]: !prev[option] }));
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>How would you like to use this exam?</Text>
          <Text style={styles.headerSubtitle}>
            Select at least one output format for your exam
          </Text>
        </View>

        {/* Online Evaluation */}
        <TouchableOpacity
          style={[
            styles.outputCard,
            formData.publishOnline && styles.outputCardSelected,
          ]}
          onPress={() => toggleOption('publishOnline')}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.checkbox,
              formData.publishOnline && styles.checkboxSelected,
            ]}
          >
            {formData.publishOnline && (
              <Ionicons name="checkmark" size={20} color={colors.surface.light} />
            )}
          </View>

          <View style={styles.outputContent}>
            <View style={styles.outputHeader}>
              <View style={styles.outputIcon}>
                <Ionicons name="laptop-outline" size={32} color={colors.primary[600]} />
              </View>
              <View style={styles.outputInfo}>
                <Text style={styles.outputTitle}>Publish for Online Evaluation</Text>
                <Text style={styles.outputSubtitle}>Recommended</Text>
              </View>
            </View>

            <Text style={styles.outputDescription}>
              Students will take the exam on their devices. Features include:
            </Text>

            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Automatic grading with AI</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Real-time submission tracking</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Instant results and analytics</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Question shuffling for integrity</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Detailed performance reports</Text>
              </View>
            </View>

            {formData.publishOnline && (
              <View style={styles.selectedBadge}>
                <Ionicons name="star" size={16} color={colors.primary[600]} />
                <Text style={styles.selectedText}>This exam will be published online</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* PDF Generation */}
        <TouchableOpacity
          style={[
            styles.outputCard,
            formData.generatePDF && styles.outputCardSelected,
          ]}
          onPress={() => toggleOption('generatePDF')}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.checkbox,
              formData.generatePDF && styles.checkboxSelected,
            ]}
          >
            {formData.generatePDF && (
              <Ionicons name="checkmark" size={20} color={colors.surface.light} />
            )}
          </View>

          <View style={styles.outputContent}>
            <View style={styles.outputHeader}>
              <View style={styles.outputIcon}>
                <Ionicons name="document-text-outline" size={32} color={colors.danger[600]} />
              </View>
              <View style={styles.outputInfo}>
                <Text style={styles.outputTitle}>Generate Printable PDF</Text>
                <Text style={styles.outputSubtitle}>For paper-based exams</Text>
              </View>
            </View>

            <Text style={styles.outputDescription}>
              Create a PDF version for traditional paper-based testing. Includes:
            </Text>

            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Professional formatting</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Answer key included</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Multiple versions available</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                <Text style={styles.featureText}>Ready to print</Text>
              </View>
            </View>

            {formData.generatePDF && (
              <View style={styles.selectedBadge}>
                <Ionicons name="star" size={16} color={colors.primary[600]} />
                <Text style={styles.selectedText}>PDF will be generated</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Comparison */}
        <Card style={styles.comparisonCard}>
          <View style={styles.comparisonHeader}>
            <Ionicons name="git-compare-outline" size={20} color={colors.primary[600]} />
            <Text style={styles.comparisonTitle}>Which should I choose?</Text>
          </View>

          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>Best for remote learning:</Text>
            <Text style={styles.comparisonValue}>Online Evaluation</Text>
          </View>

          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>Best for classroom setting:</Text>
            <Text style={styles.comparisonValue}>Printable PDF</Text>
          </View>

          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>Fastest grading:</Text>
            <Text style={styles.comparisonValue}>Online Evaluation (instant AI grading)</Text>
          </View>

          <View style={styles.comparisonItem}>
            <Text style={styles.comparisonLabel}>No internet required:</Text>
            <Text style={styles.comparisonValue}>Printable PDF</Text>
          </View>

          <Text style={styles.comparisonTip}>
            💡 Tip: You can select both options to support hybrid learning!
          </Text>
        </Card>

        {/* Selected Summary */}
        {(formData.publishOnline || formData.generatePDF) && (
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons name="eye-outline" size={20} color={colors.primary[600]} />
              <Text style={styles.summaryTitle}>Your Selection</Text>
            </View>
            <View style={styles.summaryContent}>
              {formData.publishOnline && (
                <View style={styles.summaryItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                  <Text style={styles.summaryText}>
                    Exam will be published for online evaluation
                  </Text>
                </View>
              )}
              {formData.generatePDF && (
                <View style={styles.summaryItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success[600]} />
                  <Text style={styles.summaryText}>
                    PDF will be generated for printing
                  </Text>
                </View>
              )}
            </View>
          </Card>
        )}

        {/* Validation Error */}
        {!formData.publishOnline && !formData.generatePDF && (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle" size={20} color={colors.danger[600]} />
            <Text style={styles.errorText}>
              Please select at least one output format to continue
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  header: {
    marginBottom: spacing.lg,
  },

  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },

  headerSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },

  outputCard: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.surface.light,
    borderRadius: borderRadius.base,
    borderWidth: 2,
    borderColor: colors.gray[200],
    marginBottom: spacing.base,
  },

  outputCardSelected: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[50],
  },

  checkbox: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.gray[300],
    marginRight: spacing.md,
    marginTop: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxSelected: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },

  outputContent: {
    flex: 1,
  },

  outputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  outputIcon: {
    marginRight: spacing.md,
  },

  outputInfo: {
    flex: 1,
  },

  outputTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  outputSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  outputDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
    marginBottom: spacing.md,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },

  featuresList: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  featureText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary[100],
    borderRadius: borderRadius.sm,
  },

  selectedText: {
    fontSize: typography.sizes.sm,
    fontWeight: '500',
    color: colors.primary[700],
  },

  comparisonCard: {
    padding: spacing.base,
    marginBottom: spacing.base,
    backgroundColor: colors.gray[50],
  },

  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  comparisonTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  comparisonItem: {
    marginBottom: spacing.md,
  },

  comparisonLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  comparisonValue: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
  },

  comparisonTip: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontStyle: 'italic',
    marginTop: spacing.sm,
  },

  summaryCard: {
    padding: spacing.base,
    backgroundColor: colors.success[50],
    borderWidth: 1,
    borderColor: colors.success[200],
    marginBottom: spacing.base,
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
    color: colors.success[700],
  },

  summaryContent: {
    gap: spacing.sm,
  },

  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  summaryText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
  },

  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.danger[50],
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.danger[200],
  },

  errorText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.danger[700],
  },
});
