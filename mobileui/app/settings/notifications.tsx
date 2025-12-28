import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { Screen } from '../../components/layout/Screen';
import { Card } from '../../components/ui/Card';
import { colors, spacing, typography } from '../../constants/theme';

export default function NotificationsScreen() {
  const [settings, setSettings] = useState({
    examReminders: true,
    studentSubmissions: true,
    courseUpdates: true,
    emailNotifications: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.subtitle}>Manage your notification preferences</Text>
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Push Notifications</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Exam Reminders</Text>
            <Text style={styles.settingDescription}>
              Get notified when exams are about to start
            </Text>
          </View>
          <Switch
            value={settings.examReminders}
            onValueChange={() => toggleSetting('examReminders')}
            trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
            thumbColor={settings.examReminders ? colors.primary[600] : colors.gray[400]}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Student Submissions</Text>
            <Text style={styles.settingDescription}>
              Get notified when students submit exams
            </Text>
          </View>
          <Switch
            value={settings.studentSubmissions}
            onValueChange={() => toggleSetting('studentSubmissions')}
            trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
            thumbColor={settings.studentSubmissions ? colors.primary[600] : colors.gray[400]}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Course Updates</Text>
            <Text style={styles.settingDescription}>
              Get notified about course-related activities
            </Text>
          </View>
          <Switch
            value={settings.courseUpdates}
            onValueChange={() => toggleSetting('courseUpdates')}
            trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
            thumbColor={settings.courseUpdates ? colors.primary[600] : colors.gray[400]}
          />
        </View>
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Email Notifications</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Email Alerts</Text>
            <Text style={styles.settingDescription}>
              Receive email notifications for important updates
            </Text>
          </View>
          <Switch
            value={settings.emailNotifications}
            onValueChange={() => toggleSetting('emailNotifications')}
            trackColor={{ false: colors.gray[300], true: colors.primary[300] }}
            thumbColor={settings.emailNotifications ? colors.primary[600] : colors.gray[400]}
          />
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
  section: {
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  settingInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  settingLabel: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
  },
});
