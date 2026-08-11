import React, { useState } from 'react';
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
import { BOTS, DEFAULT_BOT_IDS } from '../data/bots';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { FlowSteps } from '../components/FlowSteps';
import { Icon } from '../components/Icon';
import { Avatar, Coins, Pill, SectionTitle } from '../components/Bits';
import { AmountField, ErrorNote } from '../components/MoneyForm';
import { botColors, colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PlayerSelection'>;

const STEPS = ['Setup', 'Opponents', 'Play', 'Result', 'Reward'];
const QUICK_BETS = [100, 250, 500, 1000];

const PlayerSelectionScreen: React.FC<Props> = ({ navigation, route }) => {
  const { balance, profile } = useUser();
  const [selected, setSelected] = useState<string[]>(DEFAULT_BOT_IDS);
  const [betText, setBetText] = useState(String(route.params?.betAmount || 250));
  const [error, setError] = useState<string | null>(null);

  const bet = parseInt(betText || '0', 10);
  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const start = () => {
    if (selected.length === 0) {
      setError('Choose at least one opponent');
      return;
    }
    if (!bet || bet < 50) {
      setError('Minimum bet is 50');
      return;
    }
    if (bet > balance) {
      setError('Not enough balance — deposit first');
      return;
    }
    setError(null);
    navigation.navigate('Game', {
      playerName: profile.name,
      betAmount: bet,
      botIds: selected,
    });
  };

  const pot = bet * (selected.length + 1);

  return (
    <Screen>
      <AppHeader
        title="Custom Game"
        subtitle="Pick your opponents and your stake"
        onBack={() => navigation.goBack()}
      />
      <FlowSteps steps={STEPS} current={1} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* You */}
        <Card style={styles.meCard} accent={colors.borderStrong}>
          <Avatar name={profile.name} icon="user" size={44} />
          <View style={styles.meMid}>
            <Text style={styles.meName}>{profile.name}</Text>
            <Coins amount={balance} size={13} color={colors.gold} />
          </View>
          <Pill label="READY" color={colors.success} />
        </Card>

        <SectionTitle title={`Opponents · ${selected.length} selected`} />
        <View style={styles.botList}>
          {BOTS.map((b) => {
            const on = selected.includes(b.id);
            const tone = botColors[b.type];
            return (
              <TouchableOpacity
                key={b.id}
                activeOpacity={0.85}
                onPress={() => toggle(b.id)}
                style={[
                  styles.botCard,
                  on && { borderColor: tone, backgroundColor: `${tone}12` },
                ]}
              >
                <Avatar name={b.name} icon={b.icon} size={40} color={tone} />
                <View style={styles.botMid}>
                  <View style={styles.botHead}>
                    <Text style={styles.botName}>{b.name}</Text>
                    <Pill label={b.type} color={tone} />
                  </View>
                  <Text style={styles.botBehavior}>{b.behavior}</Text>
                  <Text style={styles.botRange}>
                    Cash-out range {b.range[0]}x – {b.range[1]}x · {currency(b.coins)} coins
                  </Text>
                </View>
                <View style={[styles.check, on && { backgroundColor: tone, borderColor: tone }]}>
                  {on && <Icon name="check" size={13} color={colors.onPrimary} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.gap} />
        <SectionTitle title="Bet amount" />
        <AmountField value={betText} onChange={setBetText} quick={QUICK_BETS} />

        <View style={styles.gapSm} />
        <View style={styles.potRow}>
          <View style={styles.potCell}>
            <Text style={styles.potLabel}>TABLE SIZE</Text>
            <Text style={styles.potValue}>{selected.length + 1} players</Text>
          </View>
          <View style={styles.potDivider} />
          <View style={styles.potCell}>
            <Text style={styles.potLabel}>TOTAL POT</Text>
            <Text style={styles.potValue}>{currency(pot)}</Text>
          </View>
          <View style={styles.potDivider} />
          <View style={styles.potCell}>
            <Text style={styles.potLabel}>YOUR RISK</Text>
            <Text style={[styles.potValue, { color: colors.danger }]}>
              {currency(bet)}
            </Text>
          </View>
        </View>

        <View style={styles.hintRow}>
          <Icon name="bulb" size={14} color={colors.textFaint} />
          <Text style={styles.hint}>
            More risky bots at the table make it easier to top the leaderboard — but your
            own crash risk stays exactly the same.
          </Text>
        </View>

        {!!error && <ErrorNote message={error} />}
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          label={`Start · ${selected.length} opponent${selected.length === 1 ? '' : 's'}`}
          size="lg"
          onPress={start}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  gap: { height: spacing.xxl },
  gapSm: { height: spacing.lg },

  meCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xxl,
    backgroundColor: colors.surfaceAlt,
  },
  meMid: { flex: 1, gap: 2 },
  meName: {
    ...font.h3,
    color: colors.text,
  },

  botList: {
    gap: spacing.md,
  },
  botCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  botMid: { flex: 1 },
  botHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  botName: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  botBehavior: {
    ...font.caption,
    color: colors.textMuted,
    marginTop: 3,
    lineHeight: 15,
  },
  botRange: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    marginTop: 3,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  potRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  potCell: {
    flex: 1,
    alignItems: 'center',
  },
  potLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 0.8,
    color: colors.textFaint,
  },
  potValue: {
    ...font.caption,
    fontSize: 13,
    color: colors.text,
    marginTop: 2,
  },
  potDivider: {
    width: StyleSheet.hairlineWidth,
    height: 24,
    backgroundColor: colors.border,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  hint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    lineHeight: 15,
    flex: 1,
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

export default PlayerSelectionScreen;
