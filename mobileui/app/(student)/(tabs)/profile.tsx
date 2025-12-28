import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/layout/Screen';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography, borderRadius } from '../../../constants/theme';

export default function StudentProfileScreen() {
  const { studentData, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/role-select');
  };

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarText}>{studentData?.name?.charAt(0) || 'S'}</Text>
        </View>
        <Text style={styles.userName}>{studentData?.name || 'Student'}</Text>
        <Text style={styles.studentNumber}>Student ID: {studentData?.student_number || 'N/A'}</Text>
        {studentData?.email && <Text style={styles.userEmail}>{studentData.email}</Text>}
        <View style={styles.badge}>
          <Ionicons name="school" size={16} color={colors.secondary[600]} />
          <Text style={styles.badgeText}>Student Account</Text>
        </View>
      </Card>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <Card style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="notifications-outline" size={24} color={colors.text.light.primary} />
            <Text style={styles.menuText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={24} color={colors.gray[400]} />
          </TouchableOpacity>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        <Card style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={24} color={colors.text.light.primary} />
            <Text style={styles.menuText}>Help Center</Text>
            <Ionicons name="chevron-forward" size={24} color={colors.gray[400]} />
          </TouchableOpacity>
          
          <View style={styles.divider} />
          
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="mail-outline" size={24} color={colors.text.light.primary} />
            <Text style={styles.menuText}>Contact Teacher</Text>
            <Ionicons name="chevron-forward" size={24} color={colors.gray[400]} />
          </TouchableOpacity>
        </Card>
      </View>

      <Button
        title="Sign Out"
        onPress={handleSignOut}
        variant="outline"
        style={styles.signOutButton}
      />

      <Text style={styles.version}>Version 1.0.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
  },
  
  header: {
    marginBottom: spacing.lg,
    paddingTop: spacing.base,
  },
  
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
  },
  
  profileCard: {
    alignItems: 'center',
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  
  avatarLarge: {
    width: 96,
    height: 96,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary[600],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  
  avatarText: {
    fontSize: typography.sizes['4xl'],
    fontWeight: 'bold',
    color: colors.background.light,
  },
  
  userName: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },
  
  studentNumber: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginBottom: spacing.xs,
  },
  
  userEmail: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    marginBottom: spacing.md,
  },
  
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  
  badgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.secondary[600],
  },
  
  section: {
    marginBottom: spacing.xl,
  },
  
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  
  menuCard: {
    padding: 0,
  },
  
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    gap: spacing.md,
  },
  
  menuText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
  },
  
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginLeft: spacing.base + 24 + spacing.md,
  },
  
  signOutButton: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  
  version: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
});
