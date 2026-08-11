import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Icon, IconName } from './Icon';
import { colors, currency, font, radius, spacing } from '../theme';

/* ── Pill / Badge ─────────────────────────────────────────────── */

export const Pill: React.FC<{
  label: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}> = ({ label, color = colors.primary, style }) => (
  <View
    style={[
      pillStyles.pill,
      { backgroundColor: `${color}22`, borderColor: `${color}55` },
      style,
    ]}
  >
    <Text style={[pillStyles.text, { color }]}>{label}</Text>
  </View>
);

const pillStyles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    ...font.caption,
    fontSize: 10,
    letterSpacing: 0.6,
  },
});

/* ── Avatar ───────────────────────────────────────────────────── */

export const Avatar: React.FC<{
  name: string;
  size?: number;
  color?: string;
  /** Icon instead of the name initial — used for bots and the player. */
  icon?: IconName;
}> = ({ name, size = 44, color = colors.primary, icon }) => (
  <View
    style={[
      avatarStyles.box,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: `${color}26`,
        borderColor: `${color}66`,
      },
    ]}
  >
    {icon ? (
      <Icon name={icon} size={size * 0.5} color={color} />
    ) : (
      <Text style={[avatarStyles.initial, { fontSize: size * 0.42, color }]}>
        {name.trim().charAt(0).toUpperCase() || '?'}
      </Text>
    )}
  </View>
);

const avatarStyles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  initial: {
    fontWeight: '800',
  },
});

/* ── Coin amount ──────────────────────────────────────────────── */

/** Coin icon + formatted amount. */
export const Coins: React.FC<{
  amount: number;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}> = ({ amount, size = 15, color = colors.text, style }) => (
  <View style={[coinStyles.row, style]}>
    <Icon name="coin" size={size * 1.15} color={colors.gold} fill />
    <Text style={[coinStyles.amount, { fontSize: size, color }]}>
      {currency(amount)}
    </Text>
  </View>
);

const coinStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  amount: {
    fontWeight: '800',
  },
});

/* ── Stat tile ────────────────────────────────────────────────── */

export const StatTile: React.FC<{
  label: string;
  value: string;
  color?: string;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}> = ({ label, value, color = colors.text, icon, style }) => (
  <View style={[statStyles.tile, style]}>
    <View style={statStyles.valueRow}>
      <Text style={[statStyles.value, { color }]} numberOfLines={1}>
        {value}
      </Text>
      {!!icon && <Icon name={icon} size={17} color={color} />}
    </View>
    <Text style={statStyles.label} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

const statStyles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  value: {
    fontSize: 19,
    fontWeight: '800',
  },
  label: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

/* ── Section title ────────────────────────────────────────────── */

export const SectionTitle: React.FC<{ title: string; action?: React.ReactNode }> = ({
  title,
  action,
}) => (
  <View style={sectionStyles.row}>
    <Text style={sectionStyles.title}>{title}</Text>
    {action}
  </View>
);

const sectionStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...font.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
});

/* ── Key/value row ────────────────────────────────────────────── */

export const KeyValue: React.FC<{
  label: string;
  value: string;
  valueColor?: string;
  strong?: boolean;
}> = ({ label, value, valueColor, strong }) => (
  <View style={kvStyles.row}>
    <Text style={kvStyles.label} numberOfLines={1}>
      {label}
    </Text>
    <Text
      style={[
        kvStyles.value,
        strong && kvStyles.valueStrong,
        !!valueColor && { color: valueColor },
      ]}
    >
      {value}
    </Text>
  </View>
);

const kvStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
  },
  label: {
    ...font.body,
    color: colors.textMuted,
    flexShrink: 1,
    marginRight: spacing.md,
  },
  value: {
    ...font.body,
    color: colors.text,
    fontWeight: '700',
    flexShrink: 0,
    textAlign: 'right',
  },
  valueStrong: {
    fontSize: 16,
    fontWeight: '800',
  },
});

/* ── Divider ──────────────────────────────────────────────────── */

export const Divider = () => <View style={dividerStyle} />;

const dividerStyle: ViewStyle = {
  height: StyleSheet.hairlineWidth,
  backgroundColor: colors.border,
  marginVertical: spacing.sm,
};
