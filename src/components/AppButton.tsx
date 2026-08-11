import React from 'react';
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  StyleProp,
  View,
} from 'react-native';
import { Icon, IconName } from './Icon';
import { colors, font, radius, spacing } from '../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  subLabel?: string;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  full?: boolean;
}

const fills: Record<Variant, ViewStyle> = {
  primary: { backgroundColor: colors.primary },
  success: { backgroundColor: colors.success },
  danger: { backgroundColor: colors.danger },
  secondary: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  ghost: { backgroundColor: 'transparent' },
};

const labelColors: Record<Variant, string> = {
  primary: colors.onPrimary,
  success: colors.onPrimary,
  danger: '#2a0710',
  secondary: colors.text,
  ghost: colors.primary,
};

const paddings: Record<Size, number> = { sm: 10, md: 14, lg: 17 };

export const AppButton: React.FC<Props> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  subLabel,
  icon,
  style,
  full = true,
}) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.85}
    accessibilityRole="button"
    style={[
      styles.base,
      fills[variant],
      { paddingVertical: paddings[size] },
      full && styles.full,
      disabled && styles.disabled,
      style,
    ]}
  >
    <View style={styles.inner}>
      {!!icon && <Icon name={icon} size={17} color={labelColors[variant]} />}
      <Text
        style={[
          styles.label,
          { color: labelColors[variant] },
          size === 'sm' && styles.labelSm,
        ]}
      >
        {label}
      </Text>
    </View>
    {!!subLabel && (
      <Text style={[styles.sub, { color: labelColors[variant] }]}>{subLabel}</Text>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  full: {
    alignSelf: 'stretch',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  labelSm: {
    fontSize: 13,
  },
  sub: {
    ...font.caption,
    opacity: 0.7,
    marginTop: 2,
  },
  disabled: {
    opacity: 0.4,
  },
});
