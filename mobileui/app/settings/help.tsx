import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { Card } from '../../components/ui/Card';
import { colors, spacing, typography } from '../../constants/theme';

interface HelpTopic {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const helpTopics: HelpTopic[] = [
  {
    title: 'Getting Started',
    description: 'Learn how to create courses, add students, and upload materials',
    icon: 'rocket-outline',
  },
  {
    title: 'Creating Exams',
    description: 'How to create and manage exams for your courses',
    icon: 'clipboard-outline',
  },
  {
    title: 'Managing Students',
    description: 'Add students to courses and track their progress',
    icon: 'people-outline',
  },
  {
    title: 'Grading & Feedback',
    description: 'Review student submissions and provide feedback',
    icon: 'checkmark-circle-outline',
  },
  {
    title: 'Account Settings',
    description: 'Manage your profile and notification preferences',
    icon: 'settings-outline',
  },
];

export default function HelpCenterScreen() {
  const handleContactSupport = () => {
    Linking.openURL('mailto:support@disteduction.com');
  };

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Help Center</Text>
        <Text style={styles.subtitle}>Find answers and get support</Text>
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Help Topics</Text>

        {helpTopics.map((topic, index) => (
          <View key={topic.title}>
            {index > 0 && <View style={styles.divider} />}
            <TouchableOpacity style={styles.topicItem}>
              <View style={styles.topicIcon}>
                <Ionicons name={topic.icon} size={24} color={colors.primary[600]} />
              </View>
              <View style={styles.topicContent}>
                <Text style={styles.topicTitle}>{topic.title}</Text>
                <Text style={styles.topicDescription}>{topic.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
            </TouchableOpacity>
          </View>
        ))}
      </Card>

      <Card style={styles.supportCard}>
        <Ionicons name="mail-outline" size={32} color={colors.primary[600]} />
        <View style={styles.supportContent}>
          <Text style={styles.supportTitle}>Need More Help?</Text>
          <Text style={styles.supportDescription}>
            Contact our support team and we'll get back to you within 24 hours
          </Text>
        </View>
        <TouchableOpacity
          style={styles.supportButton}
          onPress={handleContactSupport}
        >
          <Text style={styles.supportButtonText}>Contact Support</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.faqCard}>
        <Text style={styles.faqTitle}>Frequently Asked Questions</Text>

        <View style={styles.faqItem}>
          <Text style={styles.faqQuestion}>How do I add students to my course?</Text>
          <Text style={styles.faqAnswer}>
            Go to your course, tap the Students tab, and use the "Add Student" button to enroll students.
          </Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.faqQuestion}>Can I edit an exam after publishing it?</Text>
          <Text style={styles.faqAnswer}>
            Once an exam is published, you cannot edit the questions. However, you can unpublish it, make changes, and republish.
          </Text>
        </View>

        <View style={styles.faqItem}>
          <Text style={styles.faqQuestion}>How are exams graded?</Text>
          <Text style={styles.faqAnswer}>
            Multiple choice questions are graded automatically. Short answer and essay questions can be graded manually or with AI assistance.
          </Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
  },
  header: {
    marginBottom: spacing.xl,
    paddingTop: spacing.base,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
  card: {
    marginBottom: spacing.base,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  topicIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  topicContent: {
    flex: 1,
  },
  topicTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  topicDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
  },
  supportCard: {
    alignItems: 'center',
    padding: spacing.xl,
    marginBottom: spacing.base,
  },
  supportContent: {
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  supportTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  supportDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },
  supportButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary[600],
    borderRadius: 8,
  },
  supportButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.background.light,
  },
  faqCard: {
    marginBottom: spacing.xl,
  },
  faqTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.lg,
  },
  faqItem: {
    marginBottom: spacing.lg,
  },
  faqQuestion: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },
  faqAnswer: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: 20,
  },
});
