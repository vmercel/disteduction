import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../../components/layout/Screen';
import { Card } from '../../../../components/ui/Card';
import { colors, spacing, typography, borderRadius } from '../../../../constants/theme';
import { useUIStore } from '../../../../store/uiStore';
import { apiClient } from '../../../../services/api.client';

interface ExamStat {
  exam_id: string;
  exam_title: string;
  total_submissions: number;
  average_score: number;
  highest_score: number;
  lowest_score: number;
}

interface StudentStat {
  student_id: string;
  student_number: string;
  student_name: string;
  exams_taken: number;
  average_score: number;
  total_points: string;
}

interface AnalyticsData {
  course: {
    id: string;
    title: string;
  };
  overall: {
    total_exams: number;
    total_submissions: number;
    unique_students: number;
    average_score: number;
  };
  exam_stats: ExamStat[];
  student_stats: StudentStat[];
}

export default function CourseAnalyticsScreen() {
  const router = useRouter();
  const { courseId } = useLocalSearchParams();
  const { showToast } = useUIStore();

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [view, setView] = useState<'exams' | 'students'>('exams');

  useEffect(() => {
    fetchAnalytics();
  }, [courseId]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/courses/${courseId}/analytics`);
      setData(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch analytics:', error);
      showToast(error.response?.data?.error || 'Failed to load analytics', 'error');
      router.back();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAnalytics();
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return colors.success[600];
    if (percentage >= 80) return colors.primary[600];
    if (percentage >= 70) return colors.warning[600];
    return colors.danger[600];
  };

  const getGradeLetter = (percentage: number) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  if (loading || !data) {
    return (
      <Screen loading={loading}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary[600]} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Course Analytics</Text>
            <Text style={styles.subtitle}>{data.course.title}</Text>
          </View>
          <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
            <Ionicons
              name="refresh"
              size={24}
              color={refreshing ? colors.gray[400] : colors.primary[600]}
            />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Overall Stats */}
          <Card style={styles.overallCard}>
            <Text style={styles.sectionTitle}>Overall Performance</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: colors.primary[50] }]}>
                  <Ionicons name="document-text" size={28} color={colors.primary[600]} />
                </View>
                <Text style={styles.statValue}>{data.overall.total_exams}</Text>
                <Text style={styles.statLabel}>Published Exams</Text>
              </View>

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: colors.success[50] }]}>
                  <Ionicons name="checkmark-done" size={28} color={colors.success[600]} />
                </View>
                <Text style={styles.statValue}>{data.overall.total_submissions}</Text>
                <Text style={styles.statLabel}>Total Submissions</Text>
              </View>

              <View style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: colors.warning[50] }]}>
                  <Ionicons name="people" size={28} color={colors.warning[600]} />
                </View>
                <Text style={styles.statValue}>{data.overall.unique_students}</Text>
                <Text style={styles.statLabel}>Active Students</Text>
              </View>

              <View style={styles.statItem}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: `${getGradeColor(data.overall.average_score)}15` },
                  ]}
                >
                  <Ionicons
                    name="trophy"
                    size={28}
                    color={getGradeColor(data.overall.average_score)}
                  />
                </View>
                <Text
                  style={[styles.statValue, { color: getGradeColor(data.overall.average_score) }]}
                >
                  {data.overall.average_score.toFixed(1)}%
                </Text>
                <Text style={styles.statLabel}>Class Average</Text>
              </View>
            </View>
          </Card>

          {/* View Toggle */}
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[styles.toggleButton, view === 'exams' && styles.toggleButtonActive]}
              onPress={() => setView('exams')}
            >
              <Text style={[styles.toggleText, view === 'exams' && styles.toggleTextActive]}>
                By Exam
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleButton, view === 'students' && styles.toggleButtonActive]}
              onPress={() => setView('students')}
            >
              <Text style={[styles.toggleText, view === 'students' && styles.toggleTextActive]}>
                By Student
              </Text>
            </TouchableOpacity>
          </View>

          {/* Exam Stats */}
          {view === 'exams' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Exam Performance</Text>
              {data.exam_stats.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Ionicons name="document-text-outline" size={48} color={colors.gray[300]} />
                  <Text style={styles.emptyText}>No exam data available</Text>
                </Card>
              ) : (
                data.exam_stats.map((exam) => (
                  <Card key={exam.exam_id} style={styles.examCard}>
                    <View style={styles.examCardHeader}>
                      <Text style={styles.examTitle}>{exam.exam_title}</Text>
                      <View
                        style={[
                          styles.gradeBadge,
                          { backgroundColor: `${getGradeColor(exam.average_score)}15` },
                        ]}
                      >
                        <Text style={[styles.gradeLetter, { color: getGradeColor(exam.average_score) }]}>
                          {getGradeLetter(exam.average_score)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.examCardStats}>
                      <View style={styles.examStatRow}>
                        <Text style={styles.examStatLabel}>Submissions:</Text>
                        <Text style={styles.examStatValue}>{exam.total_submissions}</Text>
                      </View>
                      <View style={styles.examStatRow}>
                        <Text style={styles.examStatLabel}>Average:</Text>
                        <Text
                          style={[styles.examStatValue, { color: getGradeColor(exam.average_score) }]}
                        >
                          {exam.average_score.toFixed(1)}%
                        </Text>
                      </View>
                      <View style={styles.examStatRow}>
                        <Text style={styles.examStatLabel}>Highest:</Text>
                        <Text style={[styles.examStatValue, { color: colors.success[600] }]}>
                          {exam.highest_score.toFixed(1)}%
                        </Text>
                      </View>
                      <View style={styles.examStatRow}>
                        <Text style={styles.examStatLabel}>Lowest:</Text>
                        <Text style={[styles.examStatValue, { color: colors.danger[600] }]}>
                          {exam.lowest_score.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                  </Card>
                ))
              )}
            </View>
          )}

          {/* Student Stats */}
          {view === 'students' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Student Performance</Text>
              {data.student_stats.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Ionicons name="people-outline" size={48} color={colors.gray[300]} />
                  <Text style={styles.emptyText}>No student data available</Text>
                </Card>
              ) : (
                data.student_stats
                  .sort((a, b) => b.average_score - a.average_score)
                  .map((student, index) => (
                    <Card key={student.student_id} style={styles.studentCard}>
                      <View style={styles.studentCardHeader}>
                        <View style={styles.studentRank}>
                          <Text style={styles.rankNumber}>#{index + 1}</Text>
                        </View>
                        <View style={styles.studentInfo}>
                          <Text style={styles.studentName}>{student.student_name}</Text>
                          <Text style={styles.studentNumber}>{student.student_number}</Text>
                        </View>
                        <View
                          style={[
                            styles.gradeBadge,
                            { backgroundColor: `${getGradeColor(student.average_score)}15` },
                          ]}
                        >
                          <Text
                            style={[styles.gradeLetter, { color: getGradeColor(student.average_score) }]}
                          >
                            {getGradeLetter(student.average_score)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.studentCardStats}>
                        <View style={styles.studentStatItem}>
                          <Text style={styles.studentStatLabel}>Exams Taken</Text>
                          <Text style={styles.studentStatValue}>{student.exams_taken}</Text>
                        </View>
                        <View style={styles.studentStatItem}>
                          <Text style={styles.studentStatLabel}>Average Score</Text>
                          <Text
                            style={[
                              styles.studentStatValue,
                              { color: getGradeColor(student.average_score) },
                            ]}
                          >
                            {student.average_score.toFixed(1)}%
                          </Text>
                        </View>
                        <View style={styles.studentStatItem}>
                          <Text style={styles.studentStatLabel}>Total Points</Text>
                          <Text style={styles.studentStatValue}>{student.total_points}</Text>
                        </View>
                      </View>
                    </Card>
                  ))
              )}
            </View>
          )}
        </ScrollView>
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

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  backButton: {
    padding: spacing.xs,
  },

  headerContent: {
    flex: 1,
  },

  title: {
    fontSize: typography.sizes.lg,
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginTop: spacing.xs,
  },

  content: {
    flex: 1,
  },

  overallCard: {
    margin: spacing.base,
    padding: spacing.base,
  },

  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.lg,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  statItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
  },

  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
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
    textAlign: 'center',
  },

  viewToggle: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.lg,
  },

  toggleButton: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
  },

  toggleButtonActive: {
    backgroundColor: colors.primary[600],
  },

  toggleText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.secondary,
  },

  toggleTextActive: {
    color: colors.white,
  },

  section: {
    paddingHorizontal: spacing.base,
    marginBottom: spacing.xl,
  },

  emptyCard: {
    alignItems: 'center',
    padding: spacing['2xl'],
  },

  emptyText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.md,
  },

  examCard: {
    padding: spacing.base,
    marginBottom: spacing.md,
  },

  examCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  examTitle: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginRight: spacing.md,
  },

  gradeBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  gradeLetter: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
  },

  examCardStats: {
    gap: spacing.sm,
  },

  examStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  examStatLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  examStatValue: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  studentCard: {
    padding: spacing.base,
    marginBottom: spacing.md,
  },

  studentCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },

  studentRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
  },

  rankNumber: {
    fontSize: typography.sizes.base,
    fontWeight: 'bold',
    color: colors.primary[600],
  },

  studentInfo: {
    flex: 1,
  },

  studentName: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  studentNumber: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  studentCardStats: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  studentStatItem: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
  },

  studentStatLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },

  studentStatValue: {
    fontSize: typography.sizes.base,
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },
});
