import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Player, RootStackParamList } from '../types';
import { Screen } from '../components/Screen';
import { AppHeader } from '../components/AppHeader';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { FlowSteps } from '../components/FlowSteps';
import { Icon } from '../components/Icon';
import { Avatar, Pill, SectionTitle, StatTile } from '../components/Bits';
import { BOTS } from '../data/bots';
import { botColors, colors, currency, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Leaderboard'>;

const STEPS = ['Setup', 'Opponents', 'Play', 'Result', 'Reward'];
const MEDAL_TONES = [colors.gold, '#c8d2e0', '#cd8b5c'];

const net = (p: Player) =>
  p.status === 'cashed_out' ? p.winnings - p.betAmount : -p.betAmount;

const LeaderboardScreen: React.FC<Props> = ({ navigation, route }) => {
  const { roundResults, players, betAmount } = route.params;

  const ranked = useMemo(
    () => [...players].sort((a, b) => net(b) - net(a)),
    [players],
  );

  const me = players.find((p) => !p.isBot)!;
  const myNet = net(me);
  const myRank = ranked.findIndex((p) => !p.isBot) + 1;
  const pot = players.reduce((s, p) => s + p.betAmount, 0);
  const bestMult = Math.max(
    ...players.filter((p) => p.status === 'cashed_out').map((p) => p.multiplier),
    0,
  );

  return (
    <Screen>
      <AppHeader
        title={`Round #${roundResults.round} result`}
        subtitle={`Crashed at ${roundResults.crashPoint.toFixed(2)}x`}
        onBack={() => navigation.navigate('Home')}
        right={
          <Pill
            label={myNet >= 0 ? 'YOU WON' : 'YOU LOST'}
            color={myNet >= 0 ? colors.success : colors.danger}
          />
        }
      />
      <FlowSteps steps={STEPS} current={3} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Your result */}
        <Card
          style={styles.myCard}
          accent={myNet >= 0 ? 'rgba(46,230,168,0.4)' : 'rgba(255,93,115,0.4)'}
        >
          <Text style={styles.myLabel}>YOUR RESULT</Text>
          <Text
            style={[
              styles.myAmount,
              { color: myNet >= 0 ? colors.success : colors.danger },
            ]}
          >
            {myNet >= 0 ? '+' : '−'}
            {currency(Math.abs(myNet))}
          </Text>
          <Text style={styles.myDetail}>
            {me.status === 'cashed_out'
              ? `Cashed out at ${me.multiplier.toFixed(2)}x · bet ${currency(betAmount)}`
              : `Never cashed out · lost your ${currency(betAmount)} bet`}
          </Text>
          <Text style={styles.myRank}>
            Rank #{myRank} of {players.length}
          </Text>
        </Card>

        {/* Round stats */}
        <View style={styles.statRow}>
          <StatTile
            label="Crash"
            value={`${roundResults.crashPoint.toFixed(2)}x`}
            color={colors.danger}
          />
          <StatTile label="Total pot" value={currency(pot)} />
          <StatTile
            label="Best exit"
            value={bestMult ? `${bestMult.toFixed(2)}x` : '—'}
            color={colors.accent}
          />
        </View>

        <SectionTitle title="Leaderboard" />
        <Card padded={false} style={styles.listCard}>
          {ranked.map((p, i) => {
            const bot = BOTS.find((b) => b.id === p.id);
            const tone = p.isBot ? botColors[p.botType ?? 'safe'] : colors.primary;
            const amount = net(p);
            const medal = amount > 0 && i < 3;
            return (
              <View
                key={p.id}
                style={[
                  styles.row,
                  i === ranked.length - 1 && styles.rowLast,
                  !p.isBot && styles.rowMe,
                ]}
              >
                {/* Medal only for players who actually won */}
                <View style={styles.rankBox}>
                  {medal ? (
                    <Icon name="medal" size={19} color={MEDAL_TONES[i]} fill />
                  ) : (
                    <Text style={styles.rank}>{i + 1}</Text>
                  )}
                </View>
                <Avatar name={p.name} icon={bot?.icon ?? 'user'} size={34} color={tone} />
                <View style={styles.rowMid}>
                  <Text style={styles.rowName} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={styles.rowSub}>
                    {p.status === 'cashed_out'
                      ? `Cashed out at ${p.multiplier.toFixed(2)}x`
                      : 'Caught in the crash'}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.rowAmount,
                    { color: amount >= 0 ? colors.success : colors.danger },
                  ]}
                >
                  {amount >= 0 ? '+' : '−'}
                  {currency(Math.abs(amount))}
                </Text>
              </View>
            );
          })}
        </Card>

        <Text style={styles.hint}>
          {roundResults.winners.length} player
          {roundResults.winners.length === 1 ? '' : 's'} got out,{' '}
          {roundResults.losers.length} crashed. Every round's crash point is independently
          random.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          label={myNet >= 0 ? 'Claim your reward' : 'See round summary'}
          size="lg"
          onPress={() =>
            navigation.replace('Rewards', {
              winnings: me.status === 'cashed_out' ? me.winnings : 0,
              playerName: me.name,
              betAmount,
            })
          }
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
  myCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.lg,
  },
  myLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.textFaint,
  },
  myAmount: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
    marginTop: 2,
  },
  myDetail: {
    ...font.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
  myRank: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 6,
  },

  statRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },

  listCard: {
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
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
  rowMe: {
    backgroundColor: colors.primaryDim,
  },
  rankBox: {
    width: 22,
    alignItems: 'center',
  },
  rank: {
    ...font.caption,
    fontSize: 14,
    color: colors.textMuted,
  },
  rowMid: { flex: 1 },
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
  },
  rowAmount: {
    ...font.caption,
    fontSize: 14,
  },

  hint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    lineHeight: 15,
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

export default LeaderboardScreen;
