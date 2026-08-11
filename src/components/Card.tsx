import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Accent border color for selected / highlighted state. */
  accent?: string;
  padded?: boolean;
}

export const Card: React.FC<Props> = ({ children, style, accent, padded = true }) => (
  <View
    style={[
      styles.card,
      padded && styles.padded,
      !!accent && { borderColor: accent },
      style,
    ]}
  >
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: {
    padding: spacing.lg,
  },
});
