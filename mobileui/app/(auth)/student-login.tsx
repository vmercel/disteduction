import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/layout/Screen';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { signInStudent } from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';

export default function StudentLoginScreen() {
  const router = useRouter();
  const { setStudentData } = useAuth();
  const [studentNumber, setStudentNumber] = useState('');
  const [pin, setPin] = useState('');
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
    if (!studentNumber || !pin) {
      showAlert('Error', 'Please enter both student number and PIN');
      return;
    }

    try {
      setLoading(true);
      const student = await signInStudent(studentNumber, pin);
      setStudentData(student);
      router.replace('/(student)/(tabs)');
    } catch (error: any) {
      showAlert('Login Failed', error.message || 'Invalid credentials');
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
            <Ionicons name="people" size={32} color={colors.secondary[600]} />
          </View>
          <Text style={styles.title}>Student Login</Text>
          <Text style={styles.subtitle}>Enter your credentials to take exams</Text>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={colors.info} />
          <Text style={styles.infoText}>
            Your PIN was sent to your phone when your teacher enrolled you. Contact your teacher if you need help.
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Student Number"
            placeholder="e.g., 2024001"
            value={studentNumber}
            onChangeText={setStudentNumber}
            icon="card-outline"
            autoCapitalize="none"
          />

          <Input
            label="6-Digit PIN"
            placeholder="Enter your PIN"
            value={pin}
            onChangeText={setPin}
            icon="keypad-outline"
            keyboardType="number-pad"
            maxLength={6}
            secureTextEntry
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />
        </View>

        <View style={styles.helpSection}>
          <Text style={styles.helpText}>Need help?</Text>
          <TouchableOpacity>
            <Text style={styles.helpLink}>Contact your teacher</Text>
          </TouchableOpacity>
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
    marginBottom: spacing.xl,
  },
  
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.secondary[100],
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
  
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.base,
    padding: spacing.base,
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  
  infoText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  
  form: {
    gap: spacing.base,
  },
  
  loginButton: {
    marginTop: spacing.base,
  },
  
  helpSection: {
    alignItems: 'center',
    marginTop: spacing['2xl'],
    gap: spacing.sm,
  },
  
  helpText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },
  
  helpLink: {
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
