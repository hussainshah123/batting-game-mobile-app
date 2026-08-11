import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { BOTS, DEFAULT_BOT_IDS } from '../data/bots';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { FlowSteps } from '../components/FlowSteps';
import { Icon } from '../components/Icon';
import { Avatar, Coins, KeyValue, SectionTitle } from '../components/Bits';
import { AmountField, ErrorNote, Field } from '../components/MoneyForm';
import { botColors, colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'QuickMatch'>;

const QUICK_BETS = [100, 250, 500, 1000, 2500];
const STEPS = ['Setup', 'Opponents', 'Play', 'Result', 'Reward'];

const QuickMatchScreen: React.FC<Props> = ({ navigation }) => {
  const { balance, profile } = useUser();
  const [name, setName] = useState(profile.name);
  const [betText, setBetText] = useState('250');
  const [error, setError] = useState<string | null>(null);

  const bet = parseInt(betText || '0', 10);
  const defaultBots = BOTS.filter((b) => DEFAULT_BOT_IDS.includes(b.id));

  const start = () => {
    if (name.trim().length < 2) {
      setError('Enter your name');
      return;
    }
    if (!bet) {
      setError('Enter a bet amount');
      return;
    }
    if (bet < 50) {
      setError('Minimum bet is 50');
      return;
    }
    if (bet > balance) {
      setError('Not enough balance — deposit first');
      return;
    }
    setError(null);
    navigation.navigate('Game', {
      playerName: name.trim(),
      betAmount: bet,
      botIds: DEFAULT_BOT_IDS,
    });
  };

  return (
    <Screen>
      <AppHeader
        title="Quick Match"
        subtitle="Set two things and the round begins"
        onBack={() => navigation.goBack()}
      />
      <FlowSteps steps={STEPS} current={0} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Balance strip */}
          <View style={styles.balanceStrip}>
            <Text style={styles.balanceLabel}>BALANCE</Text>
            <Coins amount={balance} size={14} color={colors.gold} style={styles.balanceValue} />
            <TouchableOpacity onPress={() => navigation.navigate('Deposit')}>
              <Text style={styles.balanceAction}>+ Deposit</Text>
            </TouchableOpacity>
          </View>

          <SectionTitle title="1 · Your name" />
          <Field
            label="Display name"
            value={name}
            onChange={setName}
            placeholder="Enter your name"
          />

          <View style={styles.gap} />
          <SectionTitle title="2 · Bet amount" />
          <AmountField
            value={betText}
            onChange={setBetText}
            quick={QUICK_BETS}
            onMax={() => setBetText(String(Math.min(balance, 10000)))}
          />

          <View style={styles.gap} />
          <SectionTitle title="Your opponents" />
          <Card style={styles.oppCard}>
            {defaultBots.map((b) => (
              <View key={b.id} style={styles.oppRow}>
                <Avatar name={b.name} icon={b.icon} size={34} color={botColors[b.type]} />
                <View style={styles.oppMid}>
                  <Text style={styles.oppName}>{b.name}</Text>
                  <Text style={styles.oppBehavior}>{b.behavior}</Text>
                </View>
                <Text style={[styles.oppRange, { color: botColors[b.type] }]}>
                  {b.range[0]}–{b.range[1]}x
                </Text>
              </View>
            ))}
            <TouchableOpacity
              onPress={() => navigation.navigate('PlayerSelection', { betAmount: bet })}
              style={styles.oppChange}
            >
              <Text style={styles.oppChangeText}>
                Want different opponents? Custom Game ›
              </Text>
            </TouchableOpacity>
          </Card>

          <View style={styles.gap} />
          <Card style={styles.summary}>
            <KeyValue label="Bet" value={currency(bet)} />
            <KeyValue label="Balance now" value={currency(balance)} />
            <KeyValue
              label="After the round (if you lose)"
              value={currency(balance - bet)}
              valueColor={colors.danger}
            />
            <KeyValue
              label="If you cash out at 2x"
              value={`+${currency(bet)}`}
              valueColor={colors.success}
            />
          </Card>

          <Card style={styles.tipCard}>
            <View style={styles.tipHead}>
              <Icon name="bulb" size={16} color={colors.primary} />
              <Text style={styles.tipTitle}>How the round plays out</Text>
            </View>
            <Text style={styles.tipText}>
              3 second countdown → the multiplier starts climbing from 1.00x → hit CASH OUT
              whenever you want → if you got out before the crash, bet × multiplier is
              yours.
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('HowToPlay')}>
              <Text style={styles.tipLink}>Read the full guide ›</Text>
            </TouchableOpacity>
          </Card>

          {!!error && (
            <>
              <View style={styles.gapSm} />
              <ErrorNote message={error} />
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <AppButton
            label={`Start round · ${currency(bet)}`}
            size="lg"
            onPress={start}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  gap: { height: spacing.xxl },
  gapSm: { height: spacing.lg },

  balanceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.xl,
  },
  balanceLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.textFaint,
  },
  balanceValue: {
    flex: 1,
  },
  balanceAction: {
    ...font.caption,
    color: colors.primary,
  },

  oppCard: {
    gap: spacing.md,
  },
  oppRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  oppMid: { flex: 1 },
  oppName: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  oppBehavior: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 1,
  },
  oppRange: {
    ...font.caption,
    fontSize: 12,
  },
  oppChange: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  oppChangeText: {
    ...font.caption,
    color: colors.primary,
  },

  summary: {
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.lg,
  },
  tipCard: {
    backgroundColor: colors.primaryDim,
    borderColor: colors.borderStrong,
    gap: spacing.sm,
  },
  tipHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tipTitle: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  tipText: {
    ...font.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
  tipLink: {
    ...font.caption,
    color: colors.primary,
  },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
});

export default QuickMatchScreen;
