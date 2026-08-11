import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { Icon } from '../components/Icon';
import { Pill, SectionTitle } from '../components/Bits';
import { BOTS } from '../data/bots';
import { botColors, colors, currency, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'HowToPlay'>;

const STEPS = [
  {
    n: '01',
    title: 'Fund your balance',
    body:
      'Home → Deposit. Pick Easypaisa, JazzCash, bank or card, enter an amount and confirm. Wallet balance updates instantly (bank transfers take 1–2 days).',
    tone: colors.primary,
  },
  {
    n: '02',
    title: 'Set up the round',
    body:
      'In Quick Match, enter your name and bet amount. Custom Game also lets you pick which bots you play against — each one has its own style.',
    tone: colors.cyan,
  },
  {
    n: '03',
    title: 'The round runs',
    body:
      'After a 3 second countdown the multiplier starts climbing from 1.00x. The curve keeps rising until it crashes — and the crash point is never known in advance.',
    tone: colors.accent,
  },
  {
    n: '04',
    title: 'Hit CASH OUT',
    body:
      'Cash out before the crash and you get bet × current multiplier. Leave it too late and the whole bet is gone. Set an auto cash-out target to let the app do it for you.',
    tone: colors.success,
  },
  {
    n: '05',
    title: 'Result and reward',
    body:
      'When the round ends you get the leaderboard — you against the bots. The reward screen then adds your winnings to your main balance.',
    tone: colors.gold,
  },
  {
    n: '06',
    title: 'Withdraw',
    body:
      'Home → Withdraw. Choose a method and amount, enter your account details. The request goes pending, the amount moves to hold, and it lands in your account within the method ETA.',
    tone: colors.warning,
  },
];

const MONEY_RULES = [
  ['Minimum deposit', '100'],
  ['Minimum withdrawal', '100 (bank 500)'],
  ['Withdrawal fee', '0% – 2.5% depending on method'],
  ['Payout speed', 'Wallets instant · Bank 1–2 days'],
  ['KYC', 'Required before withdrawing'],
];

const HowToPlayScreen: React.FC<Props> = ({ navigation }) => (
  <Screen>
    <AppHeader
      title="How it works"
      subtitle="The full flow, deposit to withdrawal"
      onBack={() => navigation.goBack()}
    />
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      {STEPS.map((s, i) => (
        <View key={s.n} style={styles.stepRow}>
          <View style={styles.stepRail}>
            <View style={[styles.stepDot, { borderColor: s.tone }]}>
              <Text style={[styles.stepNum, { color: s.tone }]}>{s.n}</Text>
            </View>
            {i < STEPS.length - 1 && <View style={styles.stepLine} />}
          </View>
          <View style={styles.stepBody}>
            <Text style={styles.stepTitle}>{s.title}</Text>
            <Text style={styles.stepText}>{s.body}</Text>
          </View>
        </View>
      ))}

      <SectionTitle title="Money rules" />
      <Card style={styles.rulesCard}>
        {MONEY_RULES.map(([k, v]) => (
          <View key={k} style={styles.ruleRow}>
            <Text style={styles.ruleKey}>{k}</Text>
            <Text style={styles.ruleVal}>{v}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Bot styles" />
      <View style={styles.botGrid}>
        {BOTS.map((b) => (
          <Card key={b.id} style={styles.botCard}>
            <Icon name={b.icon} size={22} color={botColors[b.type]} />
            <Text style={styles.botName}>{b.name}</Text>
            <Text style={styles.botText}>
              Cashes out between {b.range[0]}x and {b.range[1]}x · {currency(b.coins)} coins
            </Text>
          </Card>
        ))}
      </View>

      <Card style={styles.warnCard} accent="rgba(255, 176, 32, 0.4)">
        <View style={styles.warnHead}>
          <Icon name="alert" size={16} color={colors.warning} />
          <Pill label="REMEMBER" color={colors.warning} />
        </View>
        <Text style={styles.warnText}>
          The crash point is random every round — no trick or pattern beats it. Only bet
          what you can afford to lose.
        </Text>
      </Card>

      <AppButton
        label="Got it — start playing"
        size="lg"
        onPress={() => navigation.navigate('QuickMatch')}
        style={styles.cta}
      />
    </ScrollView>
  </Screen>
);

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  stepRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  stepRail: {
    alignItems: 'center',
    width: 38,
  },
  stepDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    ...font.caption,
    fontSize: 12,
  },
  stepLine: {
    flex: 1,
    width: 1.5,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  stepBody: {
    flex: 1,
    paddingBottom: spacing.xl,
  },
  stepTitle: {
    ...font.h3,
    color: colors.text,
    marginTop: spacing.sm,
  },
  stepText: {
    ...font.body,
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: spacing.xs,
  },

  rulesCard: {
    marginBottom: spacing.xxl,
  },
  ruleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    gap: spacing.lg,
  },
  ruleKey: {
    ...font.body,
    color: colors.textMuted,
  },
  ruleVal: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },

  botGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  botCard: {
    width: '47.5%',
    flexGrow: 1,
  },
  botName: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  botText: {
    ...font.caption,
    color: colors.textFaint,
    marginTop: 2,
    lineHeight: 15,
  },

  warnCard: {
    backgroundColor: 'rgba(255, 176, 32, 0.08)',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  warnHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  warnText: {
    ...font.body,
    color: colors.textMuted,
    lineHeight: 20,
  },
  cta: {
    marginTop: spacing.sm,
  },
});

export default HowToPlayScreen;
