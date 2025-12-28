import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';

export default function StudentDashboardScreen() {
  const router = useRouter();
  const { studentData } = useAuth();

  const stats = [
    {
      label: 'Available Exams',
      value: '0',
      icon: 'document-text-outline',
      color: colors.secondary[600],
      bgColor: colors.secondary[100],
    },
    {
      label: 'Completed',
      value: '0',
      icon: 'checkmark-circle-outline',
      color: colors.success,
      bgColor: colors.successLight,
    },
    {
      label: 'Average Score',
      value: '-',
      icon: 'stats-chart-outline',
      color: colors.info,
      bgColor: colors.infoLight,
    },
  ];

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{studentData?.name || 'Student'}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{studentData?.name?.charAt(0) || 'S'}</Text>
        </View>
      </View>

      <Card style={styles.studentInfoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="card-outline" size={20} color={colors.text.light.secondary} />
          <Text style={styles.infoLabel}>Student Number:</Text>
          <Text style={styles.infoValue}>{studentData?.student_number || '-'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="call-outline" size={20} color={colors.text.light.secondary} />
          <Text style={styles.infoLabel}>Phone:</Text>
          <Text style={styles.infoValue}>{studentData?.phone || '-'}</Text>
        </View>
      </Card>

      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <Card key={index} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: stat.bgColor }]}>
              <Ionicons name={stat.icon as any} size={24} color={stat.color} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </Card>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Exams</Text>
          <TouchableOpacity onPress={() => router.push('/(student)/(tabs)/exams')}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>
        
        <Card style={styles.emptyCard}>
          <Ionicons name="document-text-outline" size={48} color={colors.gray[300]} />
          <Text style={styles.emptyText}>No upcoming exams</Text>
          <Text style={styles.emptySubtext}>Check back later for new assignments</Text>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Links</Text>
        <View style={styles.quickLinks}>
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => router.push('/(student)/(tabs)/exams')}
          >
            <Card style={styles.linkCardInner}>
              <Ionicons name="document-text-outline" size={28} color={colors.secondary[600]} />
              <Text style={styles.linkText}>My Exams</Text>
            </Card>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.linkCard}
            onPress={() => router.push('/(student)/(tabs)/results')}
          >
            <Card style={styles.linkCardInner}>
              <Ionicons name="stats-chart-outline" size={28} color={colors.info} />
              <Text style={styles.linkText}>Results</Text>
            </Card>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.base,
  },
  
  greeting: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
  
  userName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginTop: spacing.xs,
  },
  
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  avatarText: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.background.light,
  },
  
  studentInfoCard: {
    marginBottom: spacing.xl,
    padding: spacing.base,
  },
  
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  
  infoLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
  
  infoValue: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.primary,
  },
  
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  
  statCard: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
    padding: spacing.base,
  },
  
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  
  statValue: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },
  
  section: {
    marginBottom: spacing.xl,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
  },
  
  viewAll: {
    fontSize: typography.sizes.base,
    color: colors.secondary[600],
    fontWeight: '600',
  },
  
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  
  emptyText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginTop: spacing.md,
  },
  
  emptySubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  
  quickLinks: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  
  linkCard: {
    flex: 1,
  },
  
  linkCardInner: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  
  linkText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginTop: spacing.sm,
  },
});
