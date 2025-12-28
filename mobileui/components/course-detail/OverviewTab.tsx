import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { colors, spacing, typography } from '../../constants/theme';

interface OverviewTabProps {
  course: any;
}

export default function OverviewTab({ course }: OverviewTabProps) {
  const stats = [
    {
      icon: 'document-text-outline' as const,
      label: 'Materials',
      value: '0',
      color: colors.primary[600],
    },
    {
      icon: 'people-outline' as const,
      label: 'Students',
      value: '0',
      color: colors.success[600],
    },
    {
      icon: 'clipboard-outline' as const,
      label: 'Exams',
      value: '0',
      color: colors.warning[600],
    },
  ];

  return (
    <View style={styles.container}>
      {/* Course Info Card */}
      <Card style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Course Code</Text>
            <Text style={styles.infoValue}>{course.code}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Academic Year</Text>
            <Text style={styles.infoValue}>{course.academic_year}</Text>
          </View>
        </View>

        {course.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.infoLabel}>Description</Text>
            <Text style={styles.descriptionText}>{course.description}</Text>
          </View>
        )}

        <View style={styles.metaInfo}>
          <Ionicons name="calendar-outline" size={16} color={colors.text.light.secondary} />
          <Text style={styles.metaText}>
            Created {new Date(course.created_at).toLocaleDateString()}
          </Text>
        </View>
      </Card>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <Card key={index} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: stat.color + '20' }]}>
              <Ionicons name={stat.icon} size={24} color={stat.color} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </Card>
        ))}
      </View>

      {/* Quick Actions */}
      <Card style={styles.actionsCard}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Text style={styles.comingSoon}>Quick actions coming soon...</Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  infoCard: {
    marginBottom: spacing.base,
  },

  infoRow: {
    flexDirection: 'row',
    gap: spacing.base,
    marginBottom: spacing.md,
  },

  infoItem: {
    flex: 1,
  },

  infoLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },

  infoValue: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  descriptionContainer: {
    marginBottom: spacing.md,
  },

  descriptionText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },

  metaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  statsGrid: {
    flexDirection: 'row',
    gap: spacing.base,
    marginBottom: spacing.base,
  },

  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
  },

  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  statValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  actionsCard: {
    padding: spacing.base,
  },

  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  comingSoon: {
    fontSize: typography.sizes.base,
    color: colors.text.light.tertiary,
    fontStyle: 'italic',
  },
});
