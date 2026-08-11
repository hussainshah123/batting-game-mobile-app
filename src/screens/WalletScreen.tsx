import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { Icon, IconName } from '../components/Icon';
import { Coins, Pill, SectionTitle } from '../components/Bits';
import { METHOD_ICONS } from '../components/MoneyForm';
import { TransactionRow } from '../components/TransactionRow';
import { colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Wallet'>;

const MONEY_FLOW: { icon: IconName; title: string; path: string; when: string }[] = [
  {
    icon: 'deposit',
    title: 'Deposit',
    path: 'Payment method → Main balance',
    when: 'Instant (bank 1–2 days)',
  },
  {
    icon: 'dice',
    title: 'Bet',
    path: 'Main balance → locked in the round',
    when: 'As the round starts',
  },
  {
    icon: 'trophy',
    title: 'Win',
    path: 'Bet × multiplier → Main balance',
    when: 'Right after cash out',
  },
  {
    icon: 'atm',
    title: 'Withdraw',
    path: 'Main balance → your account',
    when: 'Within the method ETA',
  },
];

const WalletScreen: React.FC<Props> = ({ navigation }) => {
  const { balance, bonus, locked, transactions, methods, profile } = useUser();

  const pending = transactions.filter((t) => t.status === 'pending');
  const recent = transactions.slice(0, 5);
  const depositMethods = methods.filter((m) => m.deposit);
  const withdrawMethods = methods.filter((m) => m.withdraw);

  return (
    <Screen>
      <AppHeader
        title="Wallet"
        subtitle="Balance, deposits and payouts"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Balance hero */}
        <Card style={styles.hero} accent={colors.borderStrong}>
          <Text style={styles.heroLabel}>WITHDRAWABLE BALANCE</Text>
          <Coins amount={balance} size={34} style={styles.heroValue} />

          <View style={styles.heroSplit}>
            <View style={styles.heroCell}>
              <Text style={styles.heroCellLabel}>Bonus</Text>
              <Text style={styles.heroCellValue}>{currency(bonus)}</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroCell}>
              <Text style={styles.heroCellLabel}>On hold</Text>
              <Text
                style={[
                  styles.heroCellValue,
                  locked > 0 && { color: colors.warning },
                ]}
              >
                {currency(locked)}
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroCell}>
              <Text style={styles.heroCellLabel}>KYC</Text>
              <Text
                style={[
                  styles.heroCellValue,
                  { color: profile.kycVerified ? colors.success : colors.warning },
                ]}
              >
                {profile.kycVerified ? 'Verified' : 'Pending'}
              </Text>
            </View>
          </View>

          <View style={styles.heroBtns}>
            <AppButton
              label="Deposit"
              icon="plus"
              onPress={() => navigation.navigate('Deposit')}
              style={styles.flexBtn}
            />
            <AppButton
              label="Withdraw"
              icon="withdraw"
              variant="secondary"
              onPress={() => navigation.navigate('Withdraw')}
              style={styles.flexBtn}
            />
          </View>
        </Card>

        {/* Pending */}
        {pending.length > 0 && (
          <>
            <SectionTitle title="Being processed" />
            <Card padded={false} style={styles.listCard}>
              {pending.map((t, i) => (
                <TransactionRow key={t.id} tx={t} last={i === pending.length - 1} />
              ))}
            </Card>
            <Text style={styles.hint}>
              Money in a pending withdrawal sits on hold — it can't be used in the game
              until it's approved.
            </Text>
          </>
        )}

        {/* How money moves */}
        <SectionTitle title="Where the money moves" />
        <Card style={styles.flowCard}>
          {MONEY_FLOW.map((f) => (
            <View key={f.title} style={styles.flowRow}>
              <Icon name={f.icon} size={19} color={colors.primary} />
              <View style={styles.flowMid}>
                <Text style={styles.flowTitle}>{f.title}</Text>
                <Text style={styles.flowPath}>{f.path}</Text>
              </View>
              <Text style={styles.flowWhen}>{f.when}</Text>
            </View>
          ))}
        </Card>

        {/* Methods */}
        <SectionTitle title="Saved methods" />
        <View style={styles.methodChips}>
          {methods.map((m) => (
            <View key={m.id} style={styles.methodChip}>
              <Icon name={METHOD_ICONS[m.kind]} size={17} color={colors.textMuted} />
              <Text style={styles.methodChipName}>{m.name}</Text>
              <View style={styles.methodChipTags}>
                {m.deposit && <Pill label="IN" color={colors.success} />}
                {m.withdraw && <Pill label="OUT" color={colors.primary} />}
              </View>
            </View>
          ))}
        </View>
        <Text style={styles.hint}>
          {depositMethods.length} methods accept deposits, {withdrawMethods.length} support
          payouts.
        </Text>

        {/* Recent */}
        <SectionTitle
          title="Recent activity"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
              <Text style={styles.link}>See all ›</Text>
            </TouchableOpacity>
          }
        />
        <Card padded={false} style={styles.listCard}>
          {recent.map((t, i) => (
            <TransactionRow key={t.id} tx={t} last={i === recent.length - 1} />
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  hero: {
    marginBottom: spacing.xxl,
    backgroundColor: colors.surfaceAlt,
  },
  heroLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.textFaint,
  },
  heroValue: {
    marginTop: 2,
  },
  heroSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
  },
  heroCell: {
    flex: 1,
    alignItems: 'center',
  },
  heroCellLabel: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroCellValue: {
    ...font.caption,
    fontSize: 13,
    color: colors.text,
    marginTop: 2,
  },
  heroDivider: {
    width: StyleSheet.hairlineWidth,
    height: 22,
    backgroundColor: colors.border,
  },
  heroBtns: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },

  listCard: {
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  hint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    lineHeight: 15,
    marginBottom: spacing.xxl,
  },

  flowCard: {
    marginBottom: spacing.xxl,
    gap: spacing.lg,
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flowMid: {
    flex: 1,
  },
  flowTitle: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  flowPath: {
    ...font.caption,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
  },
  flowWhen: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    maxWidth: 88,
    textAlign: 'right',
  },

  methodChips: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  methodChipName: {
    ...font.body,
    color: colors.text,
    flex: 1,
  },
  methodChipTags: {
    flexDirection: 'row',
    gap: 6,
  },

  link: {
    ...font.caption,
    color: colors.primary,
  },
});

export default WalletScreen;
