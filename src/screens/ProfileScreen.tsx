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
import { Avatar, KeyValue, Pill, SectionTitle, StatTile } from '../components/Bits';
import { colors, currency, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

const fmtDate = (ts: number) =>
  new Date(ts).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const MENU: { icon: IconName; label: string; to: 'Transactions' | 'HowToPlay' }[] = [
  { icon: 'receipt', label: 'Transaction history', to: 'Transactions' },
  { icon: 'help', label: 'How the game works', to: 'HowToPlay' },
];

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { profile, balance, bonus, locked, transactions } = useUser();
  const s = profile.stats;
  const winRate = Math.round((s.wins / Math.max(s.roundsPlayed, 1)) * 100);
  const xpPct = Math.min(100, Math.round((profile.xp / profile.xpToNext) * 100));

  const unlocked = profile.achievements.filter((a) => a.unlocked).length;

  return (
    <Screen>
      <AppHeader title="Profile" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity */}
        <Card style={styles.idCard} accent={colors.borderStrong}>
          <View style={styles.idTop}>
            <Avatar name={profile.name} icon="user" size={64} />
            <View style={styles.idText}>
              <Text style={styles.name}>{profile.name}</Text>
              <Text style={styles.handle}>{profile.username}</Text>
              <View style={styles.badgeRow}>
                <Pill label={`LEVEL ${profile.level}`} color={colors.accent} />
                <Pill
                  label={profile.kycVerified ? 'KYC VERIFIED' : 'KYC PENDING'}
                  color={profile.kycVerified ? colors.success : colors.warning}
                />
              </View>
            </View>
          </View>

          {/* XP bar */}
          <View style={styles.xpWrap}>
            <View style={styles.xpHead}>
              <Text style={styles.xpLabel}>
                Level {profile.level} → {profile.level + 1}
              </Text>
              <Text style={styles.xpValue}>
                {profile.xp} / {profile.xpToNext} XP
              </Text>
            </View>
            <View style={styles.xpTrack}>
              <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
            </View>
            <Text style={styles.xpHint}>
              +120 XP for every win, +40 XP for every round played
            </Text>
          </View>
        </Card>

        {/* Wallet snapshot */}
        <SectionTitle
          title="Wallet"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Wallet')}>
              <Text style={styles.link}>Open wallet ›</Text>
            </TouchableOpacity>
          }
        />
        <Card style={styles.walletCard}>
          <KeyValue label="Main balance" value={currency(balance)} strong />
          <KeyValue label="Bonus coins" value={currency(bonus)} />
          <KeyValue
            label="On hold (withdrawing)"
            value={currency(locked)}
            valueColor={locked > 0 ? colors.warning : undefined}
          />
          <View style={styles.walletBtns}>
            <AppButton
              label="Deposit"
              size="sm"
              onPress={() => navigation.navigate('Deposit')}
              style={styles.flexBtn}
            />
            <AppButton
              label="Withdraw"
              size="sm"
              variant="secondary"
              onPress={() => navigation.navigate('Withdraw')}
              style={styles.flexBtn}
            />
          </View>
        </Card>

        {/* Stats */}
        <SectionTitle title="Lifetime stats" />
        <View style={styles.statRow}>
          <StatTile label="Rounds" value={`${s.roundsPlayed}`} />
          <StatTile label="Wins" value={`${s.wins}`} color={colors.success} />
          <StatTile label="Losses" value={`${s.losses}`} color={colors.danger} />
        </View>
        <View style={[styles.statRow, styles.statRowGap]}>
          <StatTile label="Win rate" value={`${winRate}%`} color={colors.cyan} />
          <StatTile
            label="Best mult"
            value={`${s.bestMultiplier.toFixed(2)}x`}
            color={colors.accent}
          />
          <StatTile
            label="Streak"
            value={`${s.currentStreak}`}
            color={colors.warning}
            icon="flame"
          />
        </View>

        <Card style={styles.moneyCard}>
          <KeyValue label="Total wagered" value={currency(s.totalWagered)} />
          <KeyValue
            label="Net profit"
            value={`${s.netProfit >= 0 ? '+' : ''}${currency(s.netProfit)}`}
            valueColor={s.netProfit >= 0 ? colors.success : colors.danger}
            strong
          />
          <KeyValue label="Member since" value={fmtDate(profile.joinedAt)} />
          <KeyValue label="Transactions" value={`${transactions.length}`} />
        </Card>

        {/* Achievements */}
        <SectionTitle
          title={`Achievements · ${unlocked}/${profile.achievements.length}`}
        />
        <View style={styles.achGrid}>
          {profile.achievements.map((a) => (
            <View key={a.id} style={[styles.achCard, !a.unlocked && styles.achLocked]}>
              <Icon
                name={a.unlocked ? a.icon : 'lock'}
                size={24}
                color={a.unlocked ? colors.gold : colors.textFaint}
                fill={a.unlocked}
              />
              <Text style={styles.achTitle} numberOfLines={1}>
                {a.title}
              </Text>
              <Text style={styles.achDetail} numberOfLines={2}>
                {a.detail}
              </Text>
            </View>
          ))}
        </View>

        {/* Account menu */}
        <SectionTitle title="Account" />
        <Card padded={false} style={styles.menuCard}>
          {MENU.map((m, i, arr) => (
            <TouchableOpacity
              key={m.label}
              style={[styles.menuRow, i === arr.length - 1 && styles.menuRowLast]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(m.to)}
            >
              <Icon name={m.icon} size={18} color={colors.primary} />
              <Text style={styles.menuLabel}>{m.label}</Text>
              <Icon name="chevronRight" size={18} color={colors.textFaint} />
            </TouchableOpacity>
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
  idCard: {
    marginBottom: spacing.xxl,
    backgroundColor: colors.surfaceAlt,
  },
  idTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  idText: {
    flex: 1,
  },
  name: {
    ...font.h2,
    color: colors.text,
  },
  handle: {
    ...font.caption,
    color: colors.textFaint,
    marginTop: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  xpWrap: {
    marginTop: spacing.xl,
  },
  xpHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLabel: {
    ...font.caption,
    color: colors.textMuted,
  },
  xpValue: {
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
    backgroundColor: colors.primary,
  },
  xpHint: {
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
    marginTop: 6,
  },

  link: {
    ...font.caption,
    color: colors.primary,
  },
  walletCard: {
    marginBottom: spacing.xxl,
  },
  walletBtns: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  flexBtn: {
    flex: 1,
  },

  statRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statRowGap: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  moneyCard: {
    marginBottom: spacing.xxl,
  },

  achGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  achCard: {
    width: '30.5%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  achLocked: {
    opacity: 0.5,
  },
  achTitle: {
    ...font.caption,
    fontSize: 11,
    color: colors.text,
    marginTop: 6,
    textAlign: 'center',
  },
  achDetail: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    marginTop: 2,
    textAlign: 'center',
    lineHeight: 13,
  },

  menuCard: {
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  menuRowLast: {
    borderBottomWidth: 0,
  },
  menuLabel: {
    ...font.body,
    color: colors.text,
    flex: 1,
  },
});

export default ProfileScreen;
