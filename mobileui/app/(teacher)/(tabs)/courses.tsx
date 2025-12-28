import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { useCourseStore } from '../../../store/courseStore';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';

export default function CoursesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { courses, loading, error, fetchCourses, addCourse } = useCourseStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    console.log('[CoursesScreen] Mounted');
    console.log('[CoursesScreen] User:', user?.id);
    console.log('[CoursesScreen] Loading:', loading);
    console.log('[CoursesScreen] Courses count:', courses?.length);
    console.log('[CoursesScreen] Error:', error);

    if (user?.id) {
      fetchCourses(user.id);
    }
  }, [user?.id]);
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    academic_year: '2024/2025',
  });

  const handleCreateCourse = async () => {
    if (!formData.name || !formData.code || !formData.academic_year || !user?.id) {
      return;
    }

    try {
      setCreating(true);
      await addCourse(user.id, formData);
      setModalVisible(false);
      setFormData({
        name: '',
        code: '',
        description: '',
        academic_year: '2024/2025',
      });
    } catch (error) {
      console.error('Failed to create course:', error);
    } finally {
      setCreating(false);
    }
  };

  const renderCourseCard = ({ item }: any) => (
    <Card style={styles.courseCard}>
      <TouchableOpacity
        onPress={() => router.push(`/(teacher)/course/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.courseHeader}>
          <View style={styles.courseIcon}>
            <Ionicons name="book" size={24} color={colors.primary[600]} />
          </View>
          <View style={styles.courseInfo}>
            <Text style={styles.courseName}>{item.name}</Text>
            <Text style={styles.courseCode}>{item.code}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.gray[400]} />
        </View>
        {item.description && (
          <Text style={styles.courseDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <View style={styles.courseMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={16} color={colors.text.light.secondary} />
            <Text style={styles.metaText}>{item.academic_year}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );

  if (loading) {
    return (
      <Screen style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
          <Text style={styles.loadingText}>Loading courses...</Text>
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.danger[500]} />
          <Text style={styles.errorTitle}>Error Loading Courses</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <Text style={styles.errorDebug}>User ID: {user?.id || 'Not authenticated'}</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Courses</Text>
        <Button
          title="New Course"
          onPress={() => setModalVisible(true)}
          variant="primary"
          icon="add"
          style={styles.newButton}
        />
      </View>

      {courses.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="book-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.emptyText}>No courses yet</Text>
          <Text style={styles.emptySubtext}>Create your first course to get started</Text>
          <Button
            title="Create Course"
            onPress={() => setModalVisible(true)}
            style={styles.emptyButton}
          />
        </Card>
      ) : (
        <FlatList
          data={courses}
          renderItem={renderCourseCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={false}
        />
      )}

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Create New Course"
      >
        <View style={styles.form}>
          <Input
            label="Course Name *"
            placeholder="e.g., Introduction to Computer Science"
            value={formData.name}
            onChangeText={(value) => setFormData({ ...formData, name: value })}
          />

          <Input
            label="Course Code *"
            placeholder="e.g., CS101"
            value={formData.code}
            onChangeText={(value) => setFormData({ ...formData, code: value })}
          />

          <Input
            label="Academic Year *"
            placeholder="e.g., 2024/2025"
            value={formData.academic_year}
            onChangeText={(value) => setFormData({ ...formData, academic_year: value })}
          />

          <Input
            label="Description (Optional)"
            placeholder="Brief description of the course"
            value={formData.description}
            onChangeText={(value) => setFormData({ ...formData, description: value })}
            multiline
            numberOfLines={3}
          />

          <View style={styles.modalActions}>
            <Button
              title="Cancel"
              onPress={() => setModalVisible(false)}
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title="Create Course"
              onPress={handleCreateCourse}
              loading={creating}
              disabled={!formData.name || !formData.code || !formData.academic_year}
              style={styles.actionButton}
            />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },

  loadingText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },

  errorTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.danger[600],
  },

  errorMessage: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },

  errorDebug: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    fontFamily: 'monospace',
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
  
  newButton: {
    minWidth: 120,
  },
  
  courseCard: {
    marginBottom: spacing.base,
  },
  
  courseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  
  courseIcon: {
    width: 48,
    height: 48,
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
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  
  courseCode: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontFamily: 'monospace',
  },
  
  courseDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginBottom: spacing.md,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  
  courseMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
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
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  
  emptyButton: {
    minWidth: 150,
  },
  
  listContent: {
    paddingBottom: spacing.xl,
  },
  
  form: {
    gap: spacing.base,
  },
  
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  
  actionButton: {
    flex: 1,
  },
});
