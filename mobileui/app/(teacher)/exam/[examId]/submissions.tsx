import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../../components/layout/Screen';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { colors, spacing, typography, borderRadius } from '../../../../constants/theme';
import { useUIStore } from '../../../../store/uiStore';
import { apiClient } from '../../../../services/api.client';

interface Submission {
  id: string;
  student_id: string;
  student_number: string;
  student_name: string;
  student_email: string;
  started_at: string;
  submitted_at: string;
  graded_at: string;
  status: string;
  score: number;
  max_score: number;
  percentage: number;
  needs_review: boolean;
}

interface SubmissionsData {
  exam: {
    id: string;
    title: string;
    total_points: number;
    question_count: number;
  };
  stats: {
    total_submissions: number;
    completed: number;
    in_progress: number;
    graded: number;
    needs_review: number;
    average_score: number;
  };
  submissions: Submission[];
}

export default function ExamSubmissionsScreen() {
  const router = useRouter();
  const { examId } = useLocalSearchParams();
  const { showToast } = useUIStore();

  const [data, setData] = useState<SubmissionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'completed' | 'needs_review'>('all');

  useEffect(() => {
    fetchSubmissions();
  }, [examId]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/exams/${examId}/submissions`);
      setData(response.data.data);
    } catch (error: any) {
      console.error('Failed to fetch submissions:', error);
      showToast(error.response?.data?.error || 'Failed to load submissions', 'error');
      router.back();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchSubmissions();
  };

  const handleViewSubmission = (submissionId: string) => {
    router.push(`/(teacher)/exam/${examId}/grade/${submissionId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success[600];
      case 'in_progress':
        return colors.warning[600];
      default:
        return colors.gray[500];
    }
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return colors.success[600];
    if (percentage >= 80) return colors.primary[600];
    if (percentage >= 70) return colors.warning[600];
    return colors.danger[600];
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderSubmission = ({ item }: { item: Submission }) => {
    return (
      <Card style={styles.submissionCard}>
        <TouchableOpacity
          style={styles.submissionContent}
          onPress={() => handleViewSubmission(item.id)}
          activeOpacity={0.7}
        >
          <View style={styles.submissionHeader}>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{item.student_name}</Text>
              <Text style={styles.studentNumber}>{item.student_number}</Text>
            </View>

            {item.status === 'completed' && item.graded_at ? (
              <View style={styles.scoreContainer}>
                <Text style={[styles.percentage, { color: getGradeColor(item.percentage) }]}>
                  {item.percentage.toFixed(1)}%
                </Text>
                <Text style={styles.scoreText}>
                  {item.score} / {item.max_score}
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: `${getStatusColor(item.status)}15` },
                ]}
              >
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                  {item.status === 'in_progress' ? 'In Progress' : 'Pending'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.submissionDetails}>
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color={colors.text.light.secondary} />
              <Text style={styles.detailText}>
                Submitted: {formatDate(item.submitted_at)}
              </Text>
            </View>

            {item.graded_at && (
              <View style={styles.detailRow}>
                <Ionicons name="checkmark-done-outline" size={16} color={colors.text.light.secondary} />
                <Text style={styles.detailText}>Graded: {formatDate(item.graded_at)}</Text>
              </View>
            )}

            {item.needs_review && (
              <View style={styles.reviewBadge}>
                <Ionicons name="alert-circle" size={16} color={colors.warning[600]} />
                <Text style={styles.reviewText}>Needs Review</Text>
              </View>
            )}
          </View>

          <View style={styles.actionRow}>
            <Ionicons name="chevron-forward" size={20} color={colors.primary[600]} />
            <Text style={styles.actionText}>
              {item.status === 'completed' ? 'View & Grade' : 'View Progress'}
            </Text>
          </View>
        </TouchableOpacity>
      </Card>
    );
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

  const filteredSubmissions = data.submissions.filter((s) => {
    if (filter === 'completed') return s.status === 'completed';
    if (filter === 'needs_review') return s.needs_review;
    return true;
  });

  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary[600]} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>{data.exam.title}</Text>
            <Text style={styles.subtitle}>Submissions & Grading</Text>
          </View>
          <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
            <Ionicons
              name="refresh"
              size={24}
              color={refreshing ? colors.gray[400] : colors.primary[600]}
            />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{data.stats.total_submissions}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{data.stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.warning[600] }]}>
              {data.stats.needs_review}
            </Text>
            <Text style={styles.statLabel}>Needs Review</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: colors.primary[600] }]}>
              {data.stats.average_score.toFixed(1)}%
            </Text>
            <Text style={styles.statLabel}>Average</Text>
          </Card>
        </View>

        {/* Filters */}
        <View style={styles.filters}>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[styles.filterText, filter === 'all' && styles.filterTextActive]}
            >
              All ({data.stats.total_submissions})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterButton, filter === 'completed' && styles.filterButtonActive]}
            onPress={() => setFilter('completed')}
          >
            <Text
              style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}
            >
              Completed ({data.stats.completed})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterButton, filter === 'needs_review' && styles.filterButtonActive]}
            onPress={() => setFilter('needs_review')}
          >
            <Text
              style={[styles.filterText, filter === 'needs_review' && styles.filterTextActive]}
            >
              Review ({data.stats.needs_review})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Submissions List */}
        {filteredSubmissions.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No submissions found</Text>
            <Text style={styles.emptySubtext}>
              {filter === 'all'
                ? 'Students haven\'t submitted any attempts yet'
                : filter === 'completed'
                ? 'No completed submissions'
                : 'No submissions need review'}
            </Text>
          </Card>
        ) : (
          <FlatList
            data={filteredSubmissions}
            renderItem={renderSubmission}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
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

  statsContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.base,
  },

  statCard: {
    flex: 1,
    padding: spacing.md,
    alignItems: 'center',
  },

  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },

  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.md,
  },

  filterButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
  },

  filterButtonActive: {
    backgroundColor: colors.primary[600],
  },

  filterText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.secondary,
  },

  filterTextActive: {
    color: colors.white,
  },

  listContent: {
    padding: spacing.base,
    gap: spacing.md,
  },

  emptyCard: {
    alignItems: 'center',
    padding: spacing['3xl'],
    margin: spacing.base,
  },

  emptyText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginTop: spacing.lg,
  },

  emptySubtext: {
    fontSize: typography.sizes.base,
    color: colors.text.light.tertiary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },

  submissionCard: {
    padding: 0,
    overflow: 'hidden',
  },

  submissionContent: {
    padding: spacing.base,
  },

  submissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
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

  scoreContainer: {
    alignItems: 'flex-end',
  },

  percentage: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },

  scoreText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },

  statusText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },

  submissionDetails: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  detailText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  reviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.warning[50],
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },

  reviewText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.warning[700],
  },

  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  actionText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary[600],
  },
});
