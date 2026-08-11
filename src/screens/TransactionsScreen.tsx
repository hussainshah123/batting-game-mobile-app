import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, TxKind } from '../types';
import { useUser } from '../context/UserContext';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { TransactionRow } from '../components/TransactionRow';
import { Icon } from '../components/Icon';
import { colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Transactions'>;

const FILTERS: { key: 'all' | TxKind; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'deposit', label: 'Deposits' },
  { key: 'withdraw', label: 'Withdrawals' },
  { key: 'win', label: 'Wins' },
  { key: 'bet', label: 'Bets' },
  { key: 'bonus', label: 'Bonus' },
];

const TransactionsScreen: React.FC<Props> = ({ navigation }) => {
  const { transactions } = useUser();
  const [filter, setFilter] = useState<'all' | TxKind>('all');

  const list = useMemo(
    () => (filter === 'all' ? transactions : transactions.filter((t) => t.kind === filter)),
    [transactions, filter],
  );

  const totals = useMemo(() => {
    const inSum = list.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const outSum = list.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
    return { inSum, outSum };
  }, [list]);

  return (
    <Screen>
      <AppHeader
        title="Transactions"
        subtitle={`${list.length} ${list.length === 1 ? 'entry' : 'entries'}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, filter === f.key && styles.chipOn]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.chipText, filter === f.key && styles.chipTextOn]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.totals}>
        <View style={styles.totalCell}>
          <Text style={styles.totalLabel}>MONEY IN</Text>
          <Text style={[styles.totalValue, { color: colors.success }]}>
            {totals.inSum > 0 ? '+' : ''}
            {currency(totals.inSum)}
          </Text>
        </View>
        <View style={styles.totalDivider} />
        <View style={styles.totalCell}>
          <Text style={styles.totalLabel}>MONEY OUT</Text>
          <Text style={[styles.totalValue, { color: colors.danger }]}>
            {totals.outSum > 0 ? '−' : ''}
            {currency(totals.outSum)}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {list.length === 0 ? (
          <Card style={styles.empty}>
            <Icon name="archive" size={30} color={colors.textFaint} />
            <Text style={styles.emptyText}>No transactions match this filter</Text>
          </Card>
        ) : (
          <Card padded={false} style={styles.listCard}>
            {list.map((t, i) => (
              <TransactionRow key={t.id} tx={t} last={i === list.length - 1} />
            ))}
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  // ScrollView's base style is flexGrow:1 — inside a column that makes the row
  // swallow all leftover height, and the leftover changes with the list length.
  filterScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filterRow: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    paddingBottom: spacing.md,
    alignItems: 'center',
  },
  chip: {
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  chipText: {
    ...font.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  chipTextOn: {
    color: colors.primary,
  },

  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
  },
  totalCell: {
    flex: 1,
    alignItems: 'center',
  },
  totalLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.textFaint,
  },
  totalValue: {
    ...font.caption,
    fontSize: 15,
    marginTop: 2,
  },
  totalDivider: {
    width: StyleSheet.hairlineWidth,
    height: 26,
    backgroundColor: colors.border,
  },

  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  listCard: {
    overflow: 'hidden',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptyText: {
    ...font.body,
    color: colors.textFaint,
    marginTop: spacing.md,
  },
});

export default TransactionsScreen;
