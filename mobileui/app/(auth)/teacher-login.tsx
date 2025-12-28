import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { signInTeacher } from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';

export default function TeacherLoginScreen() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({ visible: false, title: '', message: '' });

  const showAlert = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message });
    } else {
      Alert.alert(title, message);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      await signInTeacher(email, password);
      router.replace('/(teacher)/(tabs)');
    } catch (error: any) {
      showAlert('Login Failed', error.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={24} color={colors.text.light.primary} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="person" size={32} color={colors.primary[600]} />
          </View>
          <Text style={styles.title}>Teacher Login</Text>
          <Text style={styles.subtitle}>Sign in to manage your courses and exams</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Email"
            placeholder="teacher@school.com"
            value={email}
            onChangeText={setEmail}
            icon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            icon="lock-closed-outline"
            secureTextEntry
          />

          <TouchableOpacity style={styles.forgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />

          <View style={styles.registerPrompt}>
            <Text style={styles.registerText}>Do not have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/teacher-register')}>
              <Text style={styles.registerLink}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {Platform.OS === 'web' && (
        <Modal visible={alertConfig.visible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{alertConfig.title}</Text>
              <Text style={styles.modalMessage}>{alertConfig.message}</Text>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
              >
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.light,
  },
  
  backButton: {
    padding: spacing.base,
    marginLeft: spacing.sm,
  },
  
  content: {
    flex: 1,
    padding: spacing['2xl'],
  },
  
  header: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  
  title: {
    fontSize: typography.sizes['3xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },
  
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },
  
  form: {
    gap: spacing.base,
  },
  
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -spacing.sm,
  },
  
  forgotPasswordText: {
    fontSize: typography.sizes.sm,
    color: colors.primary[600],
    fontWeight: '600',
  },
  
  loginButton: {
    marginTop: spacing.base,
  },
  
  registerPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  
  registerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
  
  registerLink: {
    fontSize: typography.sizes.base,
    color: colors.primary[600],
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    backgroundColor: colors.background.light,
    padding: spacing.xl,
    borderRadius: borderRadius.md,
    minWidth: 280,
    maxWidth: 400,
  },

  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: 'bold',
    marginBottom: spacing.md,
    color: colors.text.light.primary,
  },

  modalMessage: {
    fontSize: typography.sizes.base,
    marginBottom: spacing.xl,
    color: colors.text.light.secondary,
  },

  modalButton: {
    backgroundColor: colors.primary[600],
    padding: spacing.md,
    borderRadius: borderRadius.base,
    alignItems: 'center',
  },

  modalButtonText: {
    color: colors.background.light,
    fontWeight: 'bold',
    fontSize: typography.sizes.base,
  },
});
