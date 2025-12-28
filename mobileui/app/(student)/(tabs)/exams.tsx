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

interface Exam {
  id: string;
  title: string;
  course_id: string;
  course_name: string;
  duration_minutes: number;
  total_points: number;
  question_count: number;
  start_date: string;
  end_date: string;
  allow_retakes: boolean;
  max_attempts: number;
  attempts_taken: number;
  status: 'upcoming' | 'available' | 'in_progress' | 'completed' | 'expired';
}

export default function StudentExamsScreen() {
  const router = useRouter();
  const { showToast } = useUIStore();
  const { user } = useAuthStore();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/students/${user?.id}/exams`);
      setExams(response.data.data || []);
    } catch (error: any) {
      console.error('Failed to fetch exams:', error);
      showToast(error.response?.data?.error || 'Failed to load exams', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchExams();
  };

  const handleStartExam = (examId: string) => {
    router.push(`/exam/${examId}/instructions`);
  };

  const handleResumeExam = (examId: string) => {
    router.push(`/exam/${examId}/session`);
  };

  const handleViewResults = (examId: string) => {
    router.push(`/exam/${examId}/results`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return colors.success[600];
      case 'in_progress':
        return colors.warning[600];
      case 'completed':
        return colors.primary[600];
      case 'upcoming':
        return colors.gray[500];
      case 'expired':
        return colors.danger[600];
      default:
        return colors.gray[500];
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return 'checkmark-circle';
      case 'in_progress':
        return 'time';
      case 'completed':
        return 'checkmark-done-circle';
      case 'upcoming':
        return 'calendar-outline';
      case 'expired':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const renderExam = ({ item }: { item: Exam }) => {
    const canStart = item.status === 'available' && item.attempts_taken < item.max_attempts;
    const canResume = item.status === 'in_progress';
    const isCompleted = item.status === 'completed';

    return (
      <Card style={styles.examCard}>
        <View style={styles.examHeader}>
          <View style={styles.examTitleSection}>
            <Text style={styles.examTitle}>{item.title}</Text>
            <Text style={styles.courseName}>{item.course_name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}15` }]}>
            <Ionicons
              name={getStatusIcon(item.status) as any}
              size={16}
              color={getStatusColor(item.status)}
            />
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.examDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={18} color={colors.text.light.secondary} />
            <Text style={styles.detailText}>Duration: {formatDuration(item.duration_minutes)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="help-circle-outline" size={18} color={colors.text.light.secondary} />
            <Text style={styles.detailText}>{item.question_count} Questions</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="trophy-outline" size={18} color={colors.text.light.secondary} />
            <Text style={styles.detailText}>{item.total_points} Points</Text>
          </View>
        </View>

        <View style={styles.dateInfo}>
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>Available:</Text>
            <Text style={styles.dateValue}>{formatDate(item.start_date)}</Text>
          </View>
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>Deadline:</Text>
            <Text style={styles.dateValue}>{formatDate(item.end_date)}</Text>
          </View>
        </View>

        {item.allow_retakes && (
          <View style={styles.attemptsInfo}>
            <Text style={styles.attemptsText}>
              Attempts: {item.attempts_taken} / {item.max_attempts}
            </Text>
          </View>
        )}

        <View style={styles.examActions}>
          {canStart && (
            <Button
              title="Start Exam"
              onPress={() => handleStartExam(item.id)}
              icon="play-circle"
              style={styles.actionButton}
            />
          )}
          {canResume && (
            <Button
              title="Resume Exam"
              onPress={() => handleResumeExam(item.id)}
              icon="arrow-forward-circle"
              variant="outline"
              style={styles.actionButton}
            />
          )}
          {isCompleted && (
            <Button
              title="View Results"
              onPress={() => handleViewResults(item.id)}
              icon="stats-chart"
              variant="outline"
              style={styles.actionButton}
            />
          )}
          {item.status === 'upcoming' && (
            <Text style={styles.upcomingText}>Exam will be available soon</Text>
          )}
          {item.status === 'expired' && (
            <Text style={styles.expiredText}>Exam deadline has passed</Text>
          )}
        </View>
      </Card>
    );
  };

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
        <Text style={styles.title}>My Exams</Text>
        <TouchableOpacity onPress={handleRefresh} disabled={refreshing}>
          <Ionicons
            name="refresh"
            size={24}
            color={refreshing ? colors.gray[400] : colors.primary[600]}
          />
        </TouchableOpacity>
      </View>

      {exams.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.emptyText}>No exams available</Text>
          <Text style={styles.emptySubtext}>Your teacher will publish exams for you to take</Text>
        </Card>
      ) : (
        <FlatList
          data={exams}
          renderItem={renderExam}
          keyExtractor={(item) => item.id}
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

  examCard: {
    padding: spacing.base,
    marginBottom: spacing.md,
  },

  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },

  examTitleSection: {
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

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },

  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },

  examDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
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

  dateInfo: {
    backgroundColor: colors.gray[50],
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },

  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },

  dateLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontWeight: '500',
  },

  dateValue: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
  },

  attemptsInfo: {
    marginBottom: spacing.md,
  },

  attemptsText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontWeight: '500',
  },

  examActions: {
    gap: spacing.sm,
  },

  actionButton: {
    width: '100%',
  },

  upcomingText: {
    fontSize: typography.sizes.sm,
    color: colors.gray[500],
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: spacing.md,
  },

  expiredText: {
    fontSize: typography.sizes.sm,
    color: colors.danger[600],
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: spacing.md,
  },
});
