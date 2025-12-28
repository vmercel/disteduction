import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';
import { useUIStore } from '../../../store/uiStore';
import { useAuthStore } from '../../../store/authStore';
import { apiClient } from '../../../services/api.client';

interface ExamResult {
  exam_id: string;
  exam_title: string;
  course_name: string;
  attempt_id: string;
  submitted_at: string;
  graded_at: string;
  score: number;
  max_score: number;
  percentage: number;
  needs_review: boolean;
}

export default function ResultsScreen() {
  const router = useRouter();
  const { showToast } = useUIStore();
  const { user } = useAuthStore();
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/students/${user?.id}/results`);
      setResults(response.data.data || []);
    } catch (error: any) {
      console.error('Failed to fetch results:', error);
      showToast(error.response?.data?.error || 'Failed to load results', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchResults();
  };

  const handleViewResult = (examId: string, attemptId: string) => {
    router.push(`/exam/${examId}/results?attemptId=${attemptId}`);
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderResult = ({ item }: { item: ExamResult }) => {
    return (
      <Card style={styles.resultCard}>
        <View style={styles.resultHeader}>
          <View style={styles.resultInfo}>
            <Text style={styles.examTitle}>{item.exam_title}</Text>
            <Text style={styles.courseName}>{item.course_name}</Text>
          </View>
          <View
            style={[
              styles.gradeBadge,
              { backgroundColor: `${getGradeColor(item.percentage)}15` },
            ]}
          >
            <Text style={[styles.gradeLetter, { color: getGradeColor(item.percentage) }]}>
              {getGradeLetter(item.percentage)}
            </Text>
          </View>
        </View>

        <View style={styles.scoreSection}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={[styles.scoreValue, { color: getGradeColor(item.percentage) }]}>
              {item.score} / {item.max_score}
            </Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Percentage</Text>
            <Text style={[styles.scoreValue, { color: getGradeColor(item.percentage) }]}>
              {item.percentage.toFixed(1)}%
            </Text>
          </View>
        </View>

        {item.needs_review && (
          <View style={styles.reviewBadge}>
            <Ionicons name="time-outline" size={16} color={colors.warning[600]} />
            <Text style={styles.reviewText}>Under Review</Text>
          </View>
        )}

        <View style={styles.dateSection}>
          <View style={styles.dateItem}>
            <Ionicons name="calendar-outline" size={14} color={colors.text.light.tertiary} />
            <Text style={styles.dateText}>Submitted: {formatDate(item.submitted_at)}</Text>
          </View>
          {item.graded_at && (
            <View style={styles.dateItem}>
              <Ionicons name="checkmark-done-outline" size={14} color={colors.text.light.tertiary} />
              <Text style={styles.dateText}>Graded: {formatDate(item.graded_at)}</Text>
            </View>
          )}
        </View>

        <Button
          title="View Details"
          onPress={() => handleViewResult(item.exam_id, item.attempt_id)}
          icon="eye"
          variant="outline"
          style={styles.viewButton}
        />
      </Card>
    );
  };

  // Calculate overall statistics
  const avgPercentage =
    results.length > 0
      ? results.reduce((sum, r) => sum + r.percentage, 0) / results.length
      : 0;
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const totalMaxScore = results.reduce((sum, r) => sum + r.max_score, 0);

  if (loading) {
    return (
      <Screen>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Results</Text>
        <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
          <Ionicons
            name="refresh"
            size={24}
            color={refreshing ? colors.gray[400] : colors.primary[600]}
          />
        </TouchableOpacity>
      </View>

      {results.length > 0 && (
        <Card style={styles.statsCard}>
          <Text style={styles.statsTitle}>Overall Performance</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{results.length}</Text>
              <Text style={styles.statLabel}>Exams Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: getGradeColor(avgPercentage) }]}>
                {avgPercentage.toFixed(1)}%
              </Text>
              <Text style={styles.statLabel}>Average Score</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {totalScore} / {totalMaxScore}
              </Text>
              <Text style={styles.statLabel}>Total Points</Text>
            </View>
          </View>
        </Card>
      )}

      {results.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="stats-chart-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.emptyText}>No results yet</Text>
          <Text style={styles.emptySubtext}>Complete exams to see your grades and feedback</Text>
        </Card>
      ) : (
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item) => item.attempt_id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingTop: spacing.base,
  },

  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  statsCard: {
    padding: spacing.base,
    marginBottom: spacing.lg,
  },

  statsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  statItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },

  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },

  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },

  listContent: {
    gap: spacing.md,
  },

  emptyCard: {
    alignItems: 'center',
    padding: spacing['3xl'],
    marginTop: spacing['2xl'],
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
    paddingHorizontal: spacing.xl,
  },

  resultCard: {
    padding: spacing.base,
    marginBottom: spacing.md,
  },

  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },

  resultInfo: {
    flex: 1,
    marginRight: spacing.md,
  },

  examTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  courseName: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  gradeBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },

  gradeLetter: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
  },

  scoreSection: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
  },

  scoreItem: {
    flex: 1,
    gap: spacing.xs,
  },

  scoreLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  scoreValue: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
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
    marginBottom: spacing.md,
  },

  reviewText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.warning[700],
  },

  dateSection: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  dateText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
  },

  viewButton: {
    marginTop: spacing.sm,
  },
});
