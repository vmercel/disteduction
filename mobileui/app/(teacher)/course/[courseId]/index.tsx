import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../../components/layout/Screen';
import { Card } from '../../../../components/ui/Card';
import { colors, spacing, typography, borderRadius } from '../../../../constants/theme';
import { useCourseStore } from '../../../../store/courseStore';
import { useAuth } from '../../../../hooks/useAuth';
import OverviewTab from '../../../../components/course-detail/OverviewTab';
import MaterialsTab from '../../../../components/course-detail/MaterialsTab';
import StudentsTab from '../../../../components/course-detail/StudentsTab';
import ExamsTab from '../../../../components/course-detail/ExamsTab';

type TabType = 'overview' | 'materials' | 'students' | 'exams';

interface Tab {
  id: TabType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const tabs: Tab[] = [
  { id: 'overview', label: 'Overview', icon: 'information-circle-outline' },
  { id: 'materials', label: 'Materials', icon: 'document-text-outline' },
  { id: 'students', label: 'Students', icon: 'people-outline' },
  { id: 'exams', label: 'Exams', icon: 'clipboard-outline' },
];

export default function CourseDetailScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { courses, loading, fetchCourses } = useCourseStore();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const course = courses.find(c => c.id === courseId);

  useEffect(() => {
    if (!course && !loading && user?.id) {
      fetchCourses(user.id);
    }
  }, [course, loading, user?.id]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
        </View>
      </Screen>
    );
  }

  if (!course) {
    return (
      <Screen style={styles.container}>
        <Card style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.danger[500]} />
          <Text style={styles.errorText}>Course not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go Back</Text>
          </TouchableOpacity>
        </Card>
      </Screen>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab course={course} />;
      case 'materials':
        return <MaterialsTab courseId={course.id} />;
      case 'students':
        return <StudentsTab courseId={course.id} />;
      case 'exams':
        return <ExamsTab courseId={course.id} />;
      default:
        return null;
    }
  };

  return (
    <Screen style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.light.primary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.courseCode}>{course.code}</Text>
          <Text style={styles.courseName}>{course.name}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tab,
                activeTab === tab.id && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Ionicons
                name={tab.icon}
                size={20}
                color={activeTab === tab.id ? colors.primary[600] : colors.text.light.secondary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === tab.id && styles.activeTabLabel,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.surface.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  backButton: {
    marginRight: spacing.md,
    padding: spacing.xs,
  },

  headerInfo: {
    flex: 1,
  },

  courseCode: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontFamily: 'monospace',
  },

  courseName: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginTop: spacing.xs,
  },

  tabsContainer: {
    backgroundColor: colors.surface.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },

  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: spacing.xs,
  },

  activeTab: {
    borderBottomColor: colors.primary[600],
  },

  tabLabel: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    fontWeight: '500',
  },

  activeTabLabel: {
    color: colors.primary[600],
    fontWeight: '600',
  },

  content: {
    flex: 1,
    padding: spacing.base,
  },

  errorCard: {
    alignItems: 'center',
    padding: spacing['3xl'],
    margin: spacing.base,
  },

  errorText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginTop: spacing.lg,
    marginBottom: spacing.base,
  },

  backLink: {
    fontSize: typography.sizes.base,
    color: colors.primary[600],
    fontWeight: '600',
  },
});
