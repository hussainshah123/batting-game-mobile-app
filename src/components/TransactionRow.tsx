import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Transaction, TxKind, TxStatus } from '../types';
import { Icon, IconName } from './Icon';
import { colors, currency, font, radius, spacing } from '../theme';

const KIND_META: Record<TxKind, { icon: IconName; label: string; tone: string }> = {
  deposit: { icon: 'deposit', label: 'Deposit', tone: colors.success },
  withdraw: { icon: 'withdraw', label: 'Withdrawal', tone: colors.primary },
  win: { icon: 'trophy', label: 'Round win', tone: colors.gold },
  bet: { icon: 'dice', label: 'Bet placed', tone: colors.textMuted },
  bonus: { icon: 'gift', label: 'Bonus', tone: colors.accent },
};

const STATUS_COLOR: Record<TxStatus, string> = {
  pending: colors.warning,
  completed: colors.success,
  failed: colors.danger,
};

const fmtTime = (ts: number) =>
  new Date(ts).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export const TransactionRow: React.FC<{ tx: Transaction; last?: boolean }> = ({
  tx,
  last,
}) => {
  const meta = KIND_META[tx.kind];
  const positive = tx.amount > 0;
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <View style={styles.iconBox}>
        <Icon name={meta.icon} size={18} color={meta.tone} />
      </View>

      <View style={styles.mid}>
        <Text style={styles.title}>
          {meta.label}
          {tx.method ? ` · ${tx.method}` : ''}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {tx.note ?? tx.account ?? fmtTime(tx.createdAt)}
        </Text>
        {(tx.note || tx.account) && <Text style={styles.time}>{fmtTime(tx.createdAt)}</Text>}
      </View>

      <View style={styles.right}>
        <Text
          style={[
            styles.amount,
            { color: positive ? colors.success : colors.text },
            tx.status === 'failed' && styles.amountFailed,
          ]}
        >
          {positive ? '+' : '−'}
          {currency(Math.abs(tx.amount))}
        </Text>
        <View
          style={[
            styles.status,
            { backgroundColor: `${STATUS_COLOR[tx.status]}22` },
          ]}
        >
          <Text style={[styles.statusText, { color: STATUS_COLOR[tx.status] }]}>
            {tx.status}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {
    flex: 1,
  },
  title: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  sub: {
    ...font.caption,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
  time: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    marginTop: 1,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    ...font.caption,
    fontSize: 14,
  },
  amountFailed: {
    textDecorationLine: 'line-through',
    color: colors.textFaint,
  },
  status: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    ...font.caption,
    fontSize: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
