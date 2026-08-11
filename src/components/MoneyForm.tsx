import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { PaymentMethod } from '../types';
import { Icon, IconName } from './Icon';
import { colors, currency, font, radius, spacing } from '../theme';

/** Payment method kind -> icon. */
export const METHOD_ICONS: Record<PaymentMethod['kind'], IconName> = {
  wallet: 'phone',
  bank: 'bank',
  card: 'card',
  crypto: 'crypto',
};

/* ── Method picker ────────────────────────────────────────────── */

export const MethodPicker: React.FC<{
  methods: PaymentMethod[];
  selected: PaymentMethod | null;
  onSelect: (m: PaymentMethod) => void;
}> = ({ methods, selected, onSelect }) => (
  <View style={styles.methodList}>
    {methods.map((m) => {
      const on = selected?.id === m.id;
      return (
        <TouchableOpacity
          key={m.id}
          activeOpacity={0.85}
          onPress={() => onSelect(m)}
          style={[styles.method, on && styles.methodOn]}
        >
          <View style={[styles.methodIcon, on && styles.methodIconOn]}>
            <Icon
              name={METHOD_ICONS[m.kind]}
              size={19}
              color={on ? colors.primary : colors.textMuted}
            />
          </View>
          <View style={styles.methodMid}>
            <Text style={styles.methodName}>{m.name}</Text>
            <Text style={styles.methodMeta}>
              {m.eta} · min {currency(m.min)}
              {m.feePct > 0 ? ` · ${m.feePct}% fee` : ' · no fee'}
            </Text>
          </View>
          <View style={[styles.radio, on && styles.radioOn]}>
            {on && <View style={styles.radioDot} />}
          </View>
        </TouchableOpacity>
      );
    })}
  </View>
);

/* ── Amount field + quick chips ───────────────────────────────── */

export const AmountField: React.FC<{
  value: string;
  onChange: (v: string) => void;
  quick: number[];
  onMax?: () => void;
}> = ({ value, onChange, quick, onMax }) => (
  <View>
    <View style={styles.amountBox}>
      <Icon name="coin" size={22} color={colors.gold} fill />
      <TextInput
        style={styles.amountInput}
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={colors.textFaint}
        maxLength={7}
      />
      {!!onMax && (
        <TouchableOpacity onPress={onMax} style={styles.maxBtn}>
          <Text style={styles.maxText}>MAX</Text>
        </TouchableOpacity>
      )}
    </View>
    <View style={styles.quickRow}>
      {quick.map((q) => (
        <TouchableOpacity
          key={q}
          style={[styles.quickChip, value === String(q) && styles.quickChipOn]}
          onPress={() => onChange(String(q))}
        >
          <Text
            style={[
              styles.quickText,
              value === String(q) && styles.quickTextOn,
            ]}
          >
            {currency(q)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

/* ── Labelled text field ──────────────────────────────────────── */

export const Field: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  keyboard?: 'number-pad' | 'default';
}> = ({ label, value, onChange, placeholder, keyboard = 'default' }) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={styles.field}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.textFaint}
      keyboardType={keyboard}
      autoCapitalize="characters"
      autoCorrect={false}
    />
  </View>
);

/* ── Inline error ─────────────────────────────────────────────── */

export const ErrorNote: React.FC<{ message: string }> = ({ message }) => (
  <View style={styles.error}>
    <Icon name="alert" size={15} color={colors.danger} />
    <Text style={styles.errorText}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  methodList: {
    gap: spacing.sm,
  },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  methodOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  methodIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIconOn: {
    backgroundColor: 'rgba(91, 140, 255, 0.2)',
  },
  methodMid: {
    flex: 1,
  },
  methodName: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  methodMeta: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 1,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },

  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  amountInput: {
    flex: 1,
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    paddingVertical: spacing.md,
  },
  maxBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryDim,
  },
  maxText: {
    ...font.caption,
    fontSize: 10,
    color: colors.primary,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  quickChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  quickChipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  quickText: {
    ...font.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  quickTextOn: {
    color: colors.primary,
  },

  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    ...font.caption,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  field: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text,
    ...font.body,
    fontWeight: '600',
  },

  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerDim,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.danger,
  },
  errorText: {
    ...font.caption,
    color: colors.danger,
    flex: 1,
  },
});
