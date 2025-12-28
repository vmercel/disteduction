import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { supabase } from '../../services/supabase';
import { colors, spacing, typography } from '../../constants/theme';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const handleChangePassword = async () => {
    if (!formData.newPassword || !formData.confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (formData.newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: formData.newPassword,
      });

      if (error) throw error;

      Alert.alert(
        'Success',
        'Password changed successfully',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Change Password</Text>
        <Text style={styles.subtitle}>Update your account password</Text>
      </View>

      <Card style={styles.infoCard}>
        <Ionicons name="information-circle" size={24} color={colors.primary[600]} />
        <Text style={styles.infoText}>
          Your password must be at least 6 characters long
        </Text>
      </Card>

      <Card style={styles.card}>
        <Input
          label="New Password *"
          placeholder="Enter new password"
          value={formData.newPassword}
          onChangeText={(value) => setFormData({ ...formData, newPassword: value })}
          secureTextEntry
        />

        <Input
          label="Confirm Password *"
          placeholder="Confirm new password"
          value={formData.confirmPassword}
          onChangeText={(value) => setFormData({ ...formData, confirmPassword: value })}
          secureTextEntry
        />
      </Card>

      <View style={styles.actions}>
        <Button
          title="Cancel"
          onPress={() => router.back()}
          variant="outline"
          style={styles.button}
        />
        <Button
          title="Change Password"
          onPress={handleChangePassword}
          loading={loading}
          disabled={!formData.newPassword || !formData.confirmPassword}
          style={styles.button}
        />
      </View>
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
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary[50],
    marginBottom: spacing.base,
  },
  infoText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
  card: {
    gap: spacing.base,
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  button: {
    flex: 1,
  },
});
