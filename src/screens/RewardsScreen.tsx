import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { FlowSteps } from '../components/FlowSteps';
import { Icon, IconName } from '../components/Icon';
import { KeyValue, Pill, SectionTitle } from '../components/Bits';
import { colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Rewards'>;

const STEPS = ['Setup', 'Opponents', 'Play', 'Result', 'Reward'];

const RewardsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { winnings, playerName, betAmount } = route.params;
  const { balance, profile } = useUser();

  const won = winnings > 0;
  const profit = winnings - betAmount;

  const pop = useRef(new Animated.Value(0.7)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: -8, duration: 900, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pop, fade, float]);

  const xpPct = Math.min(100, Math.round((profile.xp / profile.xpToNext) * 100));

  const nextSteps: { icon: IconName; title: string; detail: string; go: () => void }[] = [
    {
      icon: 'refresh',
      title: 'One more round',
      detail: 'Same setup, brand new crash point',
      go: () => navigation.navigate('QuickMatch'),
    },
    {
      icon: 'atm',
      title: 'Withdraw',
      detail: `${currency(balance)} available`,
      go: () => navigation.navigate('Withdraw'),
    },
    {
      icon: 'chart',
      title: 'View stats',
      detail: 'Your lifetime record in Profile',
      go: () => navigation.navigate('Profile'),
    },
  ];

  return (
    <Screen>
      <FlowSteps steps={STEPS} current={4} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[styles.hero, { opacity: fade, transform: [{ scale: pop }] }]}
        >
          <Animated.View
            style={[
              styles.heroBadge,
              won ? styles.heroBadgeWon : styles.heroBadgeLost,
              { transform: [{ translateY: float }] },
            ]}
          >
            <Icon
              name={won ? 'trophy' : 'heartCrack'}
              size={38}
              color={won ? colors.success : colors.danger}
            />
          </Animated.View>
          <Text style={styles.heroTitle}>
            {won ? 'Congratulations!' : 'Better luck next round'}
          </Text>
          <Text style={styles.heroSub}>{playerName}</Text>
        </Animated.View>

        <Card
          style={styles.payoutCard}
          accent={won ? 'rgba(46,230,168,0.45)' : 'rgba(255,93,115,0.35)'}
        >
          <Text style={styles.payoutLabel}>
            {won ? 'ADDED TO YOUR BALANCE' : 'LOST THIS ROUND'}
          </Text>
          <Text
            style={[styles.payoutValue, { color: won ? colors.success : colors.danger }]}
          >
            {won ? '+' : '−'}
            {currency(won ? winnings : betAmount)}
          </Text>
          <Pill
            label={
              won ? `PROFIT ${profit >= 0 ? '+' : ''}${currency(profit)}` : 'BETTER LUCK'
            }
            color={won ? colors.success : colors.danger}
            style={styles.payoutPill}
          />

          <View style={styles.payoutBreak}>
            <KeyValue label="Bet" value={currency(betAmount)} />
            <KeyValue label="Payout" value={currency(winnings)} />
            <View style={styles.divider} />
            <KeyValue
              label="Net"
              value={`${profit >= 0 ? '+' : '−'}${currency(Math.abs(profit))}`}
              valueColor={profit >= 0 ? colors.success : colors.danger}
              strong
            />
            <KeyValue label="New balance" value={currency(balance)} />
          </View>
        </Card>

        {/* XP progress */}
        <SectionTitle title="Level progress" />
        <Card style={styles.xpCard}>
          <View style={styles.xpHead}>
            <Text style={styles.xpLevel}>Level {profile.level}</Text>
            <Text style={styles.xpNum}>
              {profile.xp} / {profile.xpToNext} XP
            </Text>
          </View>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
          </View>
          <Text style={styles.xpHint}>
            {won ? '+120 XP earned' : '+40 XP earned'} · next level is{' '}
            {profile.xpToNext - profile.xp} XP away
          </Text>
        </Card>

        {/* Next step guidance */}
        <SectionTitle title="What next" />
        <Card padded={false} style={styles.nextCard}>
          {nextSteps.map((n, i, arr) => (
            <TouchableOpacity
              key={n.title}
              style={[styles.nextRow, i === arr.length - 1 && styles.nextRowLast]}
              activeOpacity={0.8}
              onPress={n.go}
            >
              <Icon name={n.icon} size={19} color={colors.primary} />
              <View style={styles.nextMid}>
                <Text style={styles.nextTitle}>{n.title}</Text>
                <Text style={styles.nextDetail}>{n.detail}</Text>
              </View>
              <Icon name="chevronRight" size={18} color={colors.textFaint} />
            </TouchableOpacity>
          ))}
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          label="Play again"
          size="lg"
          onPress={() => navigation.navigate('QuickMatch')}
        />
        <AppButton
          label="Home"
          variant="ghost"
          size="sm"
          onPress={() => navigation.navigate('Home')}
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
  hero: {
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  heroBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  heroBadgeWon: {
    backgroundColor: colors.successDim,
    borderColor: colors.success,
  },
  heroBadgeLost: {
    backgroundColor: colors.dangerDim,
    borderColor: colors.danger,
  },
  heroTitle: {
    ...font.h1,
    color: colors.text,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  heroSub: {
    ...font.body,
    color: colors.textMuted,
    marginTop: 2,
  },

  payoutCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.xxl,
  },
  payoutLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.textFaint,
  },
  payoutValue: {
    fontSize: 44,
    fontWeight: '900',
    letterSpacing: -1.2,
    marginTop: 2,
  },
  payoutPill: {
    marginTop: spacing.sm,
  },
  payoutBreak: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },

  xpCard: {
    marginBottom: spacing.xxl,
  },
  xpHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLevel: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  xpNum: {
    ...font.caption,
    color: colors.primary,
  },
  xpTrack: {
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  xpHint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 6,
  },

  nextCard: {
    overflow: 'hidden',
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  nextRowLast: {
    borderBottomWidth: 0,
  },
  nextMid: { flex: 1 },
  nextTitle: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  nextDetail: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 1,
  },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
    gap: spacing.sm,
  },
});

export default RewardsScreen;
