import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { colors, spacing, typography } from '../constants/theme';

export default function IndexScreen() {
  const { user, studentData, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        if (user.role === 'teacher') {
          router.replace('/(teacher)/(tabs)');
        }
      } else if (studentData) {
        router.replace('/(student)/(tabs)');
      } else {
        router.replace('/(auth)/role-select');
      }
    }
  }, [user, studentData, loading]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary[600]} />
      <Text style={styles.text}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.light,
  },
  
  text: {
    marginTop: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
});
