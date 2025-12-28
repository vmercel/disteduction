import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { colors, spacing, borderRadius, shadows } from '../../constants/theme';

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'elevated' | 'outlined' | 'flat';
}

export function Card({ children, style, onPress, variant = 'elevated' }: CardProps) {
  const cardStyle = [
    styles.base,
    styles[variant],
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.7}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.background.light,
    borderRadius: borderRadius.md,
    padding: spacing.base,
  },
  
  elevated: {
    ...shadows.base,
  },
  
  outlined: {
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  
  flat: {
    backgroundColor: colors.gray[50],
  },
});
