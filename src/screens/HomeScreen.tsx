import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { useGame } from '../context/GameContext';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { AppButton } from '../components/AppButton';
import { Icon, IconName } from '../components/Icon';
import { Avatar, Coins, Pill, SectionTitle, StatTile } from '../components/Bits';
import { colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const FLOW: { icon: IconName; title: string; detail: string }[] = [
  { icon: 'coin', title: 'Place your bet', detail: 'Pick an amount and choose your opponents' },
  { icon: 'chart', title: 'The multiplier climbs', detail: 'The curve rises from 1.00x upward' },
  { icon: 'withdraw', title: 'Cash out in time', detail: 'Exit before the crash or you lose the bet' },
  { icon: 'trophy', title: 'Reward and wallet', detail: 'Winnings hit your balance, then withdraw' },
];

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { balance, bonus, profile, locked } = useUser();
  const { gameState } = useGame();

  const last = gameState.gameHistory.slice(-3).reverse();

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.userChip}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.8}
          >
            <Avatar name={profile.name} icon="user" size={42} />
            <View>
              <Text style={styles.hello}>Welcome back</Text>
              <Text style={styles.userName}>{profile.name}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => navigation.navigate('HowToPlay')}
            activeOpacity={0.8}
            accessibilityLabel="How to play"
          >
            <Icon name="help" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Balance */}
        <Card style={styles.balanceCard} accent={colors.borderStrong}>
          <View style={styles.balanceTop}>
            <View style={styles.balanceTopLeft}>
              <Text style={styles.balanceLabel}>MAIN BALANCE</Text>
              <Coins amount={balance} size={32} style={styles.balanceValue} />
            </View>
            <Pill label={`LEVEL ${profile.level}`} color={colors.accent} />
          </View>

          <View style={styles.balanceMeta}>
            <Text style={styles.metaText}>Bonus {currency(bonus)}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaText}>
              {locked > 0 ? `On hold ${currency(locked)}` : 'Nothing on hold'}
            </Text>
          </View>

          <View style={styles.balanceActions}>
            <AppButton
              label="Deposit"
              icon="plus"
              size="sm"
              onPress={() => navigation.navigate('Deposit')}
              style={styles.flexBtn}
            />
            <AppButton
              label="Withdraw"
              icon="withdraw"
              size="sm"
              variant="secondary"
              onPress={() => navigation.navigate('Withdraw')}
              style={styles.flexBtn}
            />
            <AppButton
              label="Wallet"
              size="sm"
              variant="ghost"
              onPress={() => navigation.navigate('Wallet')}
              style={styles.flexBtn}
            />
          </View>
        </Card>

        {/* Play */}
        <SectionTitle title="Play" />
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('QuickMatch')}
          style={styles.playCard}
        >
          <View style={styles.playCardGlow} />
          <Icon name="rocket" size={30} color={colors.cyan} />
          <View style={styles.playTextWrap}>
            <Text style={styles.playTitle}>Quick Match</Text>
            <Text style={styles.playSub}>
              One round against 3 bots · 10 second setup
            </Text>
          </View>
          <Icon name="chevronRight" size={22} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.tileRow}>
          <TouchableOpacity
            style={styles.tile}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('PlayerSelection')}
          >
            <Icon name="sliders" size={22} color={colors.accent} />
            <Text style={styles.tileTitle}>Custom Game</Text>
            <Text style={styles.tileSub}>Choose opponents</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tile}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Profile')}
          >
            <Icon name="chart" size={22} color={colors.cyan} />
            <Text style={styles.tileTitle}>Profile</Text>
            <Text style={styles.tileSub}>Stats & achievements</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <SectionTitle title="Your form" />
        <View style={styles.statRow}>
          <StatTile label="Rounds" value={`${profile.stats.roundsPlayed}`} />
          <StatTile
            label="Win rate"
            value={`${Math.round(
              (profile.stats.wins / Math.max(profile.stats.roundsPlayed, 1)) * 100,
            )}%`}
            color={colors.success}
          />
          <StatTile
            label="Best"
            value={`${profile.stats.bestMultiplier.toFixed(2)}x`}
            color={colors.accent}
          />
          <StatTile
            label="Streak"
            value={`${profile.stats.currentStreak}`}
            color={colors.warning}
            icon="flame"
          />
        </View>

        {/* Flow */}
        <SectionTitle
          title="How the app works"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('HowToPlay')}>
              <Text style={styles.link}>Full guide ›</Text>
            </TouchableOpacity>
          }
        />
        <Card style={styles.flowCard}>
          {FLOW.map((f, i) => (
            <View key={f.title} style={styles.flowRow}>
              <View style={styles.flowIcon}>
                <Icon name={f.icon} size={16} color={colors.primary} />
              </View>
              <View style={styles.flowText}>
                <Text style={styles.flowTitle}>
                  {i + 1}. {f.title}
                </Text>
                <Text style={styles.flowDetail}>{f.detail}</Text>
              </View>
              {i < FLOW.length - 1 && <View style={styles.flowConnector} />}
            </View>
          ))}
        </Card>

        {/* Recent rounds */}
        {last.length > 0 && (
          <>
            <SectionTitle title="Recent rounds" />
            <Card padded={false} style={styles.recentCard}>
              {last.map((r) => (
                <View key={r.round} style={styles.recentRow}>
                  <Text style={styles.recentRound}>Round #{r.round}</Text>
                  <Text style={styles.recentCrash}>{r.crashPoint.toFixed(2)}x</Text>
                  <Text style={styles.recentWinners}>
                    {r.winners.length} won · {r.losers.length} lost
                  </Text>
                </View>
              ))}
            </Card>
          </>
        )}

        <Text style={styles.disclaimer}>
          This is a demo build — coins are virtual and payments are simulated.
        </Text>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  hello: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    letterSpacing: 0.5,
  },
  userName: {
    ...font.h3,
    color: colors.text,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  balanceCard: {
    marginBottom: spacing.xxl,
    backgroundColor: colors.surfaceAlt,
  },
  balanceTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  // Without flex the large balance text gets squeezed and clipped in the row
  balanceTopLeft: {
    flex: 1,
  },
  balanceLabel: {
    ...font.caption,
    fontSize: 9,
    letterSpacing: 1.2,
    color: colors.textFaint,
  },
  balanceValue: {
    marginTop: 2,
  },
  balanceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  metaText: {
    ...font.caption,
    color: colors.textMuted,
  },
  metaDot: {
    color: colors.textFaint,
  },
  balanceActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },

  playCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  playCardGlow: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(91, 140, 255, 0.18)',
  },
  playTextWrap: {
    flex: 1,
  },
  playTitle: {
    ...font.h3,
    color: colors.text,
  },
  playSub: {
    ...font.caption,
    color: colors.textMuted,
    marginTop: 2,
  },

  tileRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  tile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  tileTitle: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
  },
  tileSub: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 2,
  },

  statRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },

  link: {
    ...font.caption,
    color: colors.primary,
  },
  flowCard: {
    marginBottom: spacing.xxl,
    gap: spacing.lg,
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    position: 'relative',
  },
  flowIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primaryDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowText: {
    flex: 1,
  },
  flowTitle: {
    ...font.body,
    fontWeight: '700',
    color: colors.text,
  },
  flowDetail: {
    ...font.caption,
    color: colors.textMuted,
    marginTop: 1,
    lineHeight: 16,
  },
  flowConnector: {
    position: 'absolute',
    left: 13,
    top: 28,
    width: 1,
    height: spacing.xl,
    backgroundColor: colors.border,
  },

  recentCard: {
    marginBottom: spacing.xl,
    overflow: 'hidden',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  recentRound: {
    ...font.caption,
    color: colors.textMuted,
  },
  recentCrash: {
    ...font.caption,
    fontSize: 13,
    color: colors.accent,
  },
  recentWinners: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
  },

  disclaimer: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    textAlign: 'center',
    lineHeight: 15,
    marginTop: spacing.md,
  },
});

export default HomeScreen;
