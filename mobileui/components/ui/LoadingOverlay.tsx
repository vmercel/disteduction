import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useUIStore } from '../../store/uiStore';

const LoadingOverlayComponent = () => {
  const globalLoading = useUIStore((state) => state.globalLoading);
  const loadingMessage = useUIStore((state) => state.loadingMessage);

  if (!globalLoading) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
        {loadingMessage && <Text style={styles.message}>{loadingMessage}</Text>}
      </View>
    </View>
  );
};

LoadingOverlayComponent.displayName = 'LoadingOverlay';

export const LoadingOverlay = React.memo(LoadingOverlayComponent);

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  message: {
    marginTop: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
    textAlign: 'center',
  },
});
