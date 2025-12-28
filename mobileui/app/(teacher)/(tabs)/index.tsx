import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { useAuth } from '../../../hooks/useAuth';
import { useCourses } from '../../../hooks/useCourses';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';

export default function TeacherDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { courses, loading } = useCourses();

  const stats = [
    {
      label: 'Total Courses',
      value: courses.length,
      icon: 'book-outline',
      color: colors.primary[600],
      bgColor: colors.primary[100],
    },
    {
      label: 'Active Exams',
      value: '0',
      icon: 'document-text-outline',
      color: colors.secondary[600],
      bgColor: colors.secondary[100],
    },
    {
      label: 'Total Students',
      value: '0',
      icon: 'people-outline',
      color: colors.success,
      bgColor: colors.successLight,
    },
    {
      label: 'Pending Grades',
      value: '0',
      icon: 'checkmark-circle-outline',
      color: colors.warning,
      bgColor: colors.warningLight,
    },
  ];

  const quickActions = [
    {
      title: 'Create Course',
      description: 'Start a new course',
      icon: 'add-circle-outline',
      color: colors.primary[600],
      action: () => router.push('/(teacher)/(tabs)/courses'),
    },
    {
      title: 'Upload Materials',
      description: 'Add lecture content',
      icon: 'cloud-upload-outline',
      color: colors.secondary[600],
      action: () => {},
    },
    {
      title: 'Create Exam',
      description: 'Generate new exam',
      icon: 'create-outline',
      color: colors.success,
      action: () => router.push('/(teacher)/(tabs)/exams'),
    },
    {
      title: 'View Reports',
      description: 'Check analytics',
      icon: 'stats-chart-outline',
      color: colors.info,
      action: () => {},
    },
  ];

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Teacher'}</Text>
        </View>
        <TouchableOpacity style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'T'}</Text>
        </TouchableOpacity>
      </View>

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
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionCard}
              onPress={action.action}
              activeOpacity={0.7}
            >
              <Card style={styles.actionCardInner}>
                <Ionicons name={action.icon as any} size={32} color={action.color} />
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionDescription}>{action.description}</Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Courses</Text>
          <TouchableOpacity onPress={() => router.push('/(teacher)/(tabs)/courses')}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {courses.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="book-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No courses yet</Text>
            <Text style={styles.emptySubtext}>Create your first course to get started</Text>
          </Card>
        ) : (
          courses.slice(0, 3).map((course) => (
            <Card key={course.id} style={styles.courseCard}>
              <TouchableOpacity onPress={() => router.push(`/(teacher)/course/${course.id}`)}>
                <View style={styles.courseHeader}>
                  <View style={styles.courseIcon}>
                    <Ionicons name="book" size={20} color={colors.primary[600]} />
                  </View>
                  <View style={styles.courseInfo}>
                    <Text style={styles.courseName}>{course.name}</Text>
                    <Text style={styles.courseCode}>{course.code}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
                </View>
              </TouchableOpacity>
            </Card>
          ))
        )}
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
    backgroundColor: colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  avatarText: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.background.light,
  },
  
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  
  statCard: {
    flex: 1,
    minWidth: '45%',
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
    fontSize: typography.sizes.sm,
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
    color: colors.primary[600],
    fontWeight: '600',
  },
  
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  
  actionCard: {
    flex: 1,
    minWidth: '45%',
  },
  
  actionCardInner: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  
  actionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  
  actionDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  
  courseCard: {
    marginBottom: spacing.md,
  },
  
  courseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  courseIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.base,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  
  courseInfo: {
    flex: 1,
  },
  
  courseName: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  
  courseCode: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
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
});
