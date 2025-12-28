import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useUIStore } from '../../store/uiStore';

const TOAST_ICONS = {
  success: 'checkmark-circle',
  error: 'close-circle',
  warning: 'warning',
  info: 'information-circle',
} as const;

const TOAST_COLORS = {
  success: {
    bg: '#10b981',
    border: '#059669',
  },
  error: {
    bg: '#ef4444',
    border: '#dc2626',
  },
  warning: {
    bg: '#f59e0b',
    border: '#d97706',
  },
  info: {
    bg: '#3b82f6',
    border: '#2563eb',
  },
};

export function ToastContainer() {
  const toasts = useUIStore((state) => state.toasts);

  return (
    <View style={styles.container}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </View>
  );
}

function ToastItem({
  id,
  type,
  message,
}: {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}) {
  const hideToast = useUIStore((state) => state.hideToast);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      hideToast(id);
    });
  };

  // Fallback to 'info' if type is invalid
  const colorScheme = TOAST_COLORS[type] || TOAST_COLORS.info;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: colorScheme.bg,
          borderColor: colorScheme.border,
          opacity: fadeAnim,
          transform: [{ translateY }],
        },
      ]}
    >
      <Ionicons name={TOAST_ICONS[type] || TOAST_ICONS.info} size={24} color="#fff" style={styles.icon} />
      <Text style={styles.message} numberOfLines={2}>
        {message}
      </Text>
      <TouchableOpacity onPress={handleDismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Ionicons name="close" size={20} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: spacing.base,
    right: spacing.base,
    zIndex: 9999,
    gap: spacing.sm,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    borderRadius: borderRadius.base,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  icon: {
    marginRight: spacing.sm,
  },
  message: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: '#fff',
  },
});
