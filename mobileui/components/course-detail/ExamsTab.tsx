import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { colors, spacing, typography } from '../../constants/theme';

interface ExamsTabProps {
  courseId: string;
}

export default function ExamsTab({ courseId }: ExamsTabProps) {
  const router = useRouter();

  const handleCreateExam = () => {
    router.push('/(teacher)/exam/create');
  };

  return (
    <View style={styles.container}>
      {/* Create Exam Button */}
      <Button
        title="Create New Exam"
        onPress={handleCreateExam}
        icon="add-circle"
        style={styles.createButton}
      />

      <Card style={styles.comingSoonCard}>
        <Ionicons name="clipboard-outline" size={64} color={colors.gray[300]} />
        <Text style={styles.comingSoonTitle}>Exam List</Text>
        <Text style={styles.comingSoonText}>
          Your created exams will appear here
        </Text>
      </Card>

      {/* Future Features Preview */}
      <Card style={styles.featuresCard}>
        <Text style={styles.featuresTitle}>Upcoming Features:</Text>
        <View style={styles.featureItem}>
          <Ionicons name="sparkles-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.featureText}>AI question generation wizard</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="create-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.featureText}>Manual question editor</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="document-text-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.featureText}>PDF exam generation</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="bar-chart-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.featureText}>Submission analytics</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-done-outline" size={20} color={colors.primary[600]} />
          <Text style={styles.featureText}>AI-powered grading</Text>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  createButton: {
    marginBottom: spacing.base,
  },

  comingSoonCard: {
    alignItems: 'center',
    padding: spacing['3xl'],
    marginBottom: spacing.base,
  },

  comingSoonTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  comingSoonText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },

  comingSoonSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    fontStyle: 'italic',
  },

  featuresCard: {
    padding: spacing.base,
  },

  featuresTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },

  featureText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
});
