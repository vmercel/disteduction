import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography } from '../../../constants/theme';

export default function ExamsScreen() {
  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Exams</Text>
        <Button
          title="New Exam"
          onPress={() => {}}
          size="sm"
          style={styles.addButton}
        />
      </View>

      <Card style={styles.emptyCard}>
        <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
        <Text style={styles.emptyText}>No exams yet</Text>
        <Text style={styles.emptySubtext}>Create a course first, then generate AI-powered exams</Text>
      </Card>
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
    marginBottom: spacing.lg,
    paddingTop: spacing.base,
  },
  
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },
  
  addButton: {
    minWidth: 120,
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
});
