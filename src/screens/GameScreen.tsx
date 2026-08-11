import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Player, RootStackParamList } from '../types';
import { useGame } from '../context/GameContext';
import { useUser } from '../context/UserContext';
import { BOTS, DEFAULT_BOT_IDS } from '../data/bots';
import { Screen } from '../components/Screen';
import { CrashChart } from '../components/CrashChart';
import { HistoryStrip } from '../components/HistoryStrip';
import { AppButton } from '../components/AppButton';
import { Icon } from '../components/Icon';
import { Avatar, Coins, Pill } from '../components/Bits';
import { botColors, colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

type Phase = 'countdown' | 'flying' | 'crashed';

const TICK = 60;
const SAMPLE_EVERY = 3; // add a chart point every 180ms
const MAX_POINTS = 46;
const GROWTH = 0.00022; // mult = e^(GROWTH * elapsedMs)
const AUTO_TARGETS = [1.5, 2, 5, 10];

/** House-edge style distribution — median around 2x, occasional big runs. */
const rollCrashPoint = () => {
  const u = Math.random();
  return Math.min(25, Math.max(1.01, 0.97 / (1 - u)));
};

const rangeRoll = ([lo, hi]: [number, number]) => lo + Math.random() * (hi - lo);

const GameScreen: React.FC<Props> = ({ navigation, route }) => {
  const { playerName, betAmount, botIds } = route.params;
  const { gameState, saveGameResult, resetGame } = useGame();
  const { balance, placeBet, recordRound } = useUser();

  const round = gameState.currentRound;
  const roster = useMemo(
    () => BOTS.filter((b) => (botIds ?? DEFAULT_BOT_IDS).includes(b.id)),
    [botIds],
  );

  const [phase, setPhase] = useState<Phase>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [multiplier, setMultiplier] = useState(1);
  const [points, setPoints] = useState<number[]>([1]);
  const [autoTarget, setAutoTarget] = useState<number | null>(null);
  const [cashedAt, setCashedAt] = useState<number | null>(null);
  const [bots, setBots] = useState<Player[]>(() =>
    roster.map((b) => ({
      id: b.id,
      name: b.name,
      coins: b.coins,
      multiplier: 1,
      status: 'playing' as const,
      betAmount,
      winnings: 0,
      isBot: true,
      botType: b.type,
    })),
  );

  const crashPointRef = useRef(rollCrashPoint());
  const botTargetsRef = useRef<Record<string, number>>({});
  const loopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cashedRef = useRef<number | null>(null);
  const betPlacedRef = useRef(false);
  const settledRef = useRef(false);
  const pulse = useRef(new Animated.Value(0)).current;

  // The flight loop reads both of these through refs, otherwise the interval
  // would be torn down and recreated on every tick.
  const botsRef = useRef(bots);
  botsRef.current = bots;
  const autoTargetRef = useRef(autoTarget);
  autoTargetRef.current = autoTarget;

  // Deduct the bet exactly once
  useEffect(() => {
    if (!betPlacedRef.current) {
      betPlacedRef.current = true;
      placeBet(betAmount);
    }
  }, [betAmount, placeBet]);

  // Bot targets are fixed at the start of the round
  useEffect(() => {
    botTargetsRef.current = Object.fromEntries(
      roster.map((b) => [b.id, rangeRoll(b.range)]),
    );
  }, [roster]);

  /** Round is over — settle stats, history and payout in one place. */
  const settle = useCallback(
    (crashPoint: number, cashOut: number | null) => {
      if (settledRef.current) return;
      settledRef.current = true;

      const won = cashOut !== null;
      const roundBots = botsRef.current;
      recordRound({
        won,
        betAmount,
        payout: won ? betAmount * cashOut! : 0,
        multiplier: cashOut ?? crashPoint,
        round,
      });
      saveGameResult({
        round,
        crashPoint,
        winners: [
          ...(won ? [playerName] : []),
          ...roundBots.filter((b) => b.status === 'cashed_out').map((b) => b.name),
        ],
        losers: [
          ...(won ? [] : [playerName]),
          ...roundBots.filter((b) => b.status !== 'cashed_out').map((b) => b.name),
        ],
        timestamp: Date.now(),
      });
    },
    [betAmount, playerName, recordRound, round, saveGameResult],
  );

  // Countdown
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('flying');
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // Flight loop
  useEffect(() => {
    if (phase !== 'flying') return;

    const startedAt = Date.now();
    const crashPoint = crashPointRef.current;
    let ticks = 0;

    loopRef.current = setInterval(() => {
      ticks += 1;
      const elapsed = Date.now() - startedAt;
      const m = Math.exp(GROWTH * elapsed);

      if (m >= crashPoint) {
        if (loopRef.current) clearInterval(loopRef.current);
        setMultiplier(crashPoint);
        setPoints((prev) => [...prev.slice(-MAX_POINTS), crashPoint]);
        setBots((prev) =>
          prev.map((b) =>
            b.status === 'playing' ? { ...b, status: 'crashed', multiplier: crashPoint } : b,
          ),
        );
        setPhase('crashed');
        settle(crashPoint, cashedRef.current);
        return;
      }

      setMultiplier(m);
      if (ticks % SAMPLE_EVERY === 0) {
        setPoints((prev) => [...prev.slice(-MAX_POINTS), m]);
      }

      // Bots leave at their own target
      setBots((prev) =>
        prev.map((b) => {
          if (b.status !== 'playing') return b;
          const target = botTargetsRef.current[b.id];
          if (m >= target) {
            return {
              ...b,
              status: 'cashed_out',
              multiplier: target,
              winnings: b.betAmount * target,
            };
          }
          return { ...b, multiplier: m };
        }),
      );

      // Auto cash out
      const auto = autoTargetRef.current;
      if (cashedRef.current === null && auto && m >= auto) {
        cashedRef.current = auto;
        setCashedAt(auto);
      }
    }, TICK);

    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
    };
  }, [phase, settle]);

  // Small shake on crash
  useEffect(() => {
    if (phase !== 'crashed') return;
    Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 120, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 260, useNativeDriver: true }),
    ]).start();
  }, [phase, pulse]);

  const handleCashOut = () => {
    if (phase !== 'flying' || cashedRef.current !== null) return;
    cashedRef.current = multiplier;
    setCashedAt(multiplier);
  };

  const handleContinue = () => {
    const me: Player = {
      id: 'player',
      name: playerName,
      coins: balance,
      multiplier: cashedAt ?? crashPointRef.current,
      status: cashedAt ? 'cashed_out' : 'crashed',
      betAmount,
      winnings: cashedAt ? betAmount * cashedAt : 0,
      isBot: false,
    };
    resetGame();
    navigation.replace('Leaderboard', {
      betAmount,
      players: [me, ...bots],
      roundResults: {
        round,
        crashPoint: crashPointRef.current,
        winners: [me, ...bots].filter((p) => p.status === 'cashed_out').map((p) => p.name),
        losers: [me, ...bots].filter((p) => p.status !== 'cashed_out').map((p) => p.name),
        timestamp: Date.now(),
      },
    });
  };

  const history = useMemo(
    () => gameState.gameHistory.slice(-8).reverse().map((h) => h.crashPoint),
    [gameState.gameHistory],
  );

  const livePayout = betAmount * multiplier;
  const crashed = phase === 'crashed';
  const won = cashedAt !== null;

  const phaseLabel =
    phase === 'countdown'
      ? 'Round is starting…'
      : crashed
      ? won
        ? `You got out at ${cashedAt!.toFixed(2)}x`
        : 'You were caught in the crash'
      : won
      ? 'Cashed out — watch the rest'
      : 'In flight — cash out any time';

  const tableRows: Player[] = [
    {
      id: 'player',
      name: `${playerName} (You)`,
      coins: balance,
      multiplier: cashedAt ?? multiplier,
      status: won ? 'cashed_out' : crashed ? 'crashed' : 'playing',
      betAmount,
      winnings: won ? betAmount * cashedAt! : 0,
      isBot: false,
    },
    ...bots,
  ];

  return (
    <Screen glow={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.exit}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Leave round"
        >
          <Icon name="close" size={16} color={colors.textMuted} />
        </TouchableOpacity>
        <View style={styles.headerMid}>
          <Text style={styles.roundText}>Round #{round}</Text>
          <Text style={styles.phaseText} numberOfLines={1}>
            {phaseLabel}
          </Text>
        </View>
        <View style={styles.balanceChip}>
          <Coins amount={balance} size={13} color={colors.gold} />
        </View>
      </View>

      <HistoryStrip history={history} />

      {/* Chart + multiplier */}
      <Animated.View
        style={[
          styles.stage,
          crashed && styles.stageCrashed,
          won && !crashed && styles.stageWon,
          {
            transform: [
              {
                translateX: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 6],
                }),
              },
            ],
          },
        ]}
      >
        <CrashChart points={points} crashed={crashed} cashOutAt={cashedAt} />

        <View style={styles.stageOverlay} pointerEvents="none">
          {phase === 'countdown' ? (
            <>
              <Text style={styles.countdownNum}>{countdown === 0 ? 'GO!' : countdown}</Text>
              <Text style={styles.countdownHint}>Bet placed · {currency(betAmount)}</Text>
            </>
          ) : (
            <>
              <Text
                style={[
                  styles.multiplier,
                  crashed && styles.multiplierCrashed,
                  won && styles.multiplierWon,
                ]}
              >
                {multiplier.toFixed(2)}x
              </Text>
              {crashed ? (
                <Pill
                  label={won ? `WON ${currency(betAmount * cashedAt!)}` : 'CRASHED'}
                  color={won ? colors.success : colors.danger}
                />
              ) : (
                <Text style={styles.payoutHint}>
                  Cash out now → {currency(livePayout)}
                </Text>
              )}
            </>
          )}
        </View>
      </Animated.View>

      {/* Bet summary */}
      <View style={styles.betRow}>
        <View style={styles.betCell}>
          <Text style={styles.betCellLabel}>Your bet</Text>
          <Text style={styles.betCellValue}>{currency(betAmount)}</Text>
        </View>
        <View style={styles.betDivider} />
        <View style={styles.betCell}>
          <Text style={styles.betCellLabel}>
            {won ? 'Locked payout' : crashed ? 'Payout' : 'Live payout'}
          </Text>
          <Text
            style={[
              styles.betCellValue,
              { color: won || !crashed ? colors.success : colors.danger },
            ]}
          >
            {won ? currency(betAmount * cashedAt!) : crashed ? '0' : currency(livePayout)}
          </Text>
        </View>
        <View style={styles.betDivider} />
        <View style={styles.betCell}>
          <Text style={styles.betCellLabel}>Auto cash out</Text>
          <Text style={styles.betCellValue}>
            {autoTarget ? `${autoTarget}x` : 'Off'}
          </Text>
        </View>
      </View>

      {/* Table */}
      <View style={styles.tableWrap}>
        <Text style={styles.tableTitle}>TABLE · {tableRows.length} PLAYERS</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {tableRows.map((p) => {
            const tone = p.isBot ? botColors[p.botType ?? 'safe'] : colors.primary;
            const bot = BOTS.find((b) => b.id === p.id);
            return (
              <View key={p.id} style={[styles.row, !p.isBot && styles.rowMe]}>
                <Avatar
                  name={p.name}
                  size={34}
                  color={tone}
                  icon={bot?.icon ?? 'user'}
                />
                <View style={styles.rowMid}>
                  <Text style={styles.rowName} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={styles.rowSub}>
                    Bet {currency(p.betAmount)}
                    {p.isBot ? ` · ${p.botType}` : ''}
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text
                    style={[
                      styles.rowMult,
                      p.status === 'cashed_out' && { color: colors.success },
                      p.status === 'crashed' && { color: colors.danger },
                    ]}
                  >
                    {p.status === 'playing' ? '—' : `${p.multiplier.toFixed(2)}x`}
                  </Text>
                  <Text
                    style={[
                      styles.rowAmount,
                      p.status === 'cashed_out' && { color: colors.success },
                      p.status === 'crashed' && { color: colors.danger },
                    ]}
                  >
                    {p.status === 'cashed_out'
                      ? `+${currency(p.winnings - p.betAmount)}`
                      : p.status === 'crashed'
                      ? `-${currency(p.betAmount)}`
                      : 'in flight'}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        {phase !== 'crashed' && (
          <View style={styles.autoRow}>
            <Text style={styles.autoLabel}>AUTO</Text>
            {AUTO_TARGETS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.autoChip, autoTarget === t && styles.autoChipOn]}
                onPress={() => setAutoTarget(autoTarget === t ? null : t)}
                disabled={won}
              >
                <Text
                  style={[styles.autoChipText, autoTarget === t && styles.autoChipTextOn]}
                >
                  {t}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {phase === 'countdown' && (
          <AppButton label="Get ready…" variant="secondary" disabled />
        )}

        {phase === 'flying' && !won && (
          <AppButton
            label={`CASH OUT · ${currency(livePayout)}`}
            variant="success"
            size="lg"
            onPress={handleCashOut}
          />
        )}

        {phase === 'flying' && won && (
          <AppButton
            label={`Locked at ${cashedAt!.toFixed(2)}x`}
            variant="secondary"
            disabled
            subLabel="Waiting for the round to end"
          />
        )}

        {crashed && (
          <AppButton
            label="See round results"
            variant="primary"
            size="lg"
            onPress={handleContinue}
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  exit: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMid: {
    // flexBasis stays 'auto' (not flex:1) so the balance chip keeps its width
    flexGrow: 1,
    flexShrink: 1,
  },
  roundText: {
    ...font.h3,
    color: colors.text,
  },
  phaseText: {
    ...font.caption,
    color: colors.textMuted,
    marginTop: 1,
  },
  balanceChip: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },

  stage: {
    height: 212,
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  stageCrashed: {
    borderColor: 'rgba(255, 93, 115, 0.5)',
  },
  stageWon: {
    borderColor: 'rgba(46, 230, 168, 0.45)',
  },
  stageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  countdownNum: {
    fontSize: 68,
    fontWeight: '900',
    color: colors.primary,
  },
  countdownHint: {
    ...font.caption,
    color: colors.textMuted,
  },
  multiplier: {
    fontSize: 58,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -1,
  },
  multiplierCrashed: {
    color: colors.danger,
  },
  multiplierWon: {
    color: colors.success,
  },
  payoutHint: {
    ...font.caption,
    fontSize: 12,
    color: colors.textMuted,
  },

  betRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
  },
  betCell: {
    flex: 1,
    alignItems: 'center',
  },
  betCellLabel: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  betCellValue: {
    ...font.caption,
    fontSize: 14,
    color: colors.text,
    marginTop: 2,
  },
  betDivider: {
    width: StyleSheet.hairlineWidth,
    height: 24,
    backgroundColor: colors.border,
  },

  tableWrap: {
    flex: 1,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  tableTitle: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.textFaint,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowMe: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.primaryDim,
  },
  rowMid: {
    flex: 1,
  },
  rowName: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  rowSub: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 1,
    textTransform: 'capitalize',
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  rowMult: {
    ...font.caption,
    fontSize: 13,
    color: colors.textMuted,
  },
  rowAmount: {
    ...font.caption,
    fontSize: 11,
    color: colors.textFaint,
    marginTop: 1,
  },

  actions: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  autoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  autoLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.textFaint,
    marginRight: 2,
  },
  autoChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  autoChipOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  autoChipText: {
    ...font.caption,
    fontSize: 11,
    color: colors.textMuted,
  },
  autoChipTextOn: {
    color: colors.primary,
  },
});

export default GameScreen;
