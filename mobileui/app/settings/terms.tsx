import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { Card } from '../../components/ui/Card';
import { colors, spacing, typography } from '../../constants/theme';

export default function TermsAndPrivacyScreen() {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');

  return (
    <Screen style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Terms & Privacy</Text>
      </View>

      <View style={styles.tabs}>
        <View
          style={[
            styles.tab,
            activeTab === 'terms' && styles.activeTab,
          ]}
          onTouchEnd={() => setActiveTab('terms')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'terms' && styles.activeTabText,
            ]}
          >
            Terms of Service
          </Text>
        </View>
        <View
          style={[
            styles.tab,
            activeTab === 'privacy' && styles.activeTab,
          ]}
          onTouchEnd={() => setActiveTab('privacy')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'privacy' && styles.activeTabText,
            ]}
          >
            Privacy Policy
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'terms' ? (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Terms of Service</Text>
            <Text style={styles.lastUpdated}>Last updated: December 25, 2024</Text>

            <View style={styles.section}>
              <Text style={styles.heading}>1. Acceptance of Terms</Text>
              <Text style={styles.paragraph}>
                By accessing and using this distance education platform, you accept and agree to be bound by the terms and provisions of this agreement.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>2. Use of Service</Text>
              <Text style={styles.paragraph}>
                This platform is designed for educational purposes. Teachers can create courses, manage students, and conduct exams. Students can access course materials and take exams.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>3. User Responsibilities</Text>
              <Text style={styles.paragraph}>
                Users are responsible for maintaining the confidentiality of their account credentials and for all activities that occur under their account.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>4. Content Guidelines</Text>
              <Text style={styles.paragraph}>
                All content uploaded to the platform must be appropriate for educational purposes and must not violate any copyright or intellectual property rights.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>5. Academic Integrity</Text>
              <Text style={styles.paragraph}>
                Students are expected to maintain academic integrity when taking exams. Any form of cheating or plagiarism is strictly prohibited.
              </Text>
            </View>
          </Card>
        ) : (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>Privacy Policy</Text>
            <Text style={styles.lastUpdated}>Last updated: December 25, 2024</Text>

            <View style={styles.section}>
              <Text style={styles.heading}>1. Information We Collect</Text>
              <Text style={styles.paragraph}>
                We collect information that you provide directly to us, including your name, email address, and educational information necessary for the platform's operation.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>2. How We Use Your Information</Text>
              <Text style={styles.paragraph}>
                We use the information we collect to provide, maintain, and improve our services, to process your transactions, and to communicate with you.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>3. Data Security</Text>
              <Text style={styles.paragraph}>
                We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>4. Data Sharing</Text>
              <Text style={styles.paragraph}>
                We do not sell or share your personal information with third parties except as necessary to provide our services or as required by law.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>5. Your Rights</Text>
              <Text style={styles.paragraph}>
                You have the right to access, update, or delete your personal information at any time through your account settings.
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading}>6. Contact Us</Text>
              <Text style={styles.paragraph}>
                If you have any questions about this Privacy Policy, please contact us at privacy@disteduction.com
              </Text>
            </View>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  header: {
    padding: spacing.base,
    paddingTop: spacing.xl,
    backgroundColor: colors.surface.light,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface.light,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary[600],
  },
  tabText: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.secondary,
  },
  activeTabText: {
    color: colors.primary[600],
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: spacing.base,
  },
  card: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  lastUpdated: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  heading: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },
  paragraph: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: 20,
  },
});
