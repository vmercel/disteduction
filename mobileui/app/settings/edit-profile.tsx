import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/layout/Screen';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../services/supabase';
import { colors, spacing, typography } from '../../constants/theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: '',
    institution: '',
  });

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      setFetching(true);
      const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          name: data.name || '',
          phone: data.phone || '',
          institution: data.institution || '',
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch teacher data:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('teachers')
        .update({
          name: formData.name,
          phone: formData.phone || null,
          institution: formData.institution || null,
        })
        .eq('id', user?.id)
        .select()
        .single();

      if (error) throw error;

      // Update user in auth context
      if (user) {
        setUser({ ...user, name: formData.name });
      }

      Alert.alert('Success', 'Profile updated successfully');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Screen style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[600]} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Profile</Text>
        <Text style={styles.subtitle}>Update your personal information</Text>
      </View>

      <Card style={styles.card}>
        <Input
          label="Full Name *"
          placeholder="Enter your full name"
          value={formData.name}
          onChangeText={(value) => setFormData({ ...formData, name: value })}
        />

        <Input
          label="Email"
          placeholder="Email address"
          value={user?.email || ''}
          editable={false}
          style={styles.disabledInput}
        />

        <Input
          label="Phone Number"
          placeholder="Enter your phone number"
          value={formData.phone}
          onChangeText={(value) => setFormData({ ...formData, phone: value })}
          keyboardType="phone-pad"
        />

        <Input
          label="Institution"
          placeholder="Enter your institution"
          value={formData.institution}
          onChangeText={(value) => setFormData({ ...formData, institution: value })}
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
          title="Save Changes"
          onPress={handleSave}
          loading={loading}
          disabled={!formData.name.trim()}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    gap: spacing.base,
    marginBottom: spacing.xl,
  },
  disabledInput: {
    backgroundColor: colors.gray[100],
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
