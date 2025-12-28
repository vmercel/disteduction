import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { signUpTeacher } from '../../services/auth.service';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';

export default function TeacherRegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const showAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      showAlert('Error', 'Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      showAlert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      showAlert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      await signUpTeacher(email, password, name, phone, institution);
      showAlert('Success', 'Account created successfully! Please sign in.', () => {
        router.replace('/(auth)/teacher-login');
      });
    } catch (error: any) {
      showAlert('Registration Failed', error.message || 'Could not create account');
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
          <Text style={styles.title}>Create Teacher Account</Text>
          <Text style={styles.subtitle}>Join our education platform</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name *"
            placeholder="John Doe"
            value={name}
            onChangeText={setName}
            icon="person-outline"
          />

          <Input
            label="Email *"
            placeholder="teacher@school.com"
            value={email}
            onChangeText={setEmail}
            icon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Input
            label="Phone Number"
            placeholder="+1234567890"
            value={phone}
            onChangeText={setPhone}
            icon="call-outline"
            keyboardType="phone-pad"
          />

          <Input
            label="Institution"
            placeholder="University of Example"
            value={institution}
            onChangeText={setInstitution}
            icon="business-outline"
          />

          <Input
            label="Password *"
            placeholder="Minimum 6 characters"
            value={password}
            onChangeText={setPassword}
            icon="lock-closed-outline"
            secureTextEntry
          />

          <Input
            label="Confirm Password *"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            icon="lock-closed-outline"
            secureTextEntry
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />

          <View style={styles.loginPrompt}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.loginLink}>Sign In</Text>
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
                onPress={() => {
                  alertConfig.onOk?.();
                  setAlertConfig(prev => ({ ...prev, visible: false }));
                }}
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
    marginBottom: spacing.xl,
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
  },
  
  form: {
    gap: spacing.base,
  },
  
  registerButton: {
    marginTop: spacing.base,
  },
  
  loginPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  
  loginText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
  
  loginLink: {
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
