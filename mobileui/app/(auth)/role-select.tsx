import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { colors, spacing, typography, borderRadius, shadows } from '../../constants/theme';

export default function RoleSelectScreen() {
  const router = useRouter();

  return (
    <Screen style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="school" size={64} color={colors.primary[600]} />
          <Text style={styles.title}>EduExam</Text>
          <Text style={styles.subtitle}>Distance Education & Evaluation System</Text>
        </View>

        <View style={styles.rolesContainer}>
          <Text style={styles.promptText}>Continue as:</Text>
          
          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => router.push('/(auth)/teacher-login')}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: colors.primary[100] }]}>
              <Ionicons name="person-outline" size={32} color={colors.primary[600]} />
            </View>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>Teacher</Text>
              <Text style={styles.roleDescription}>Create courses, manage exams, and grade students</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.gray[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.roleCard}
            onPress={() => router.push('/(auth)/student-login')}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: colors.secondary[100] }]}>
              <Ionicons name="people-outline" size={32} color={colors.secondary[600]} />
            </View>
            <View style={styles.roleInfo}>
              <Text style={styles.roleTitle}>Student</Text>
              <Text style={styles.roleDescription}>Take exams and view your results</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.gray[400]} />
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.light,
  },
  
  content: {
    flex: 1,
    padding: spacing['2xl'],
    justifyContent: 'center',
  },
  
  header: {
    alignItems: 'center',
    marginBottom: spacing['4xl'],
  },
  
  title: {
    fontSize: typography.sizes['4xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginTop: spacing.base,
  },
  
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  
  rolesContainer: {
    gap: spacing.lg,
  },
  
  promptText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },
  
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.light,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    ...shadows.base,
  },
  
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  
  roleInfo: {
    flex: 1,
  },
  
  roleTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  
  roleDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
});
