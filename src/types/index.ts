import { IconName } from '../components/Icon';

export type BotType = 'safe' | 'risky' | 'smart' | 'crazy';

export interface Player {
  id: string;
  name: string;
  coins: number;
  multiplier: number;
  status: 'playing' | 'cashed_out' | 'crashed';
  betAmount: number;
  winnings: number;
  isBot: boolean;
  botType?: BotType;
}

export interface GameState {
  players: Player[];
  multiplier: number;
  status: 'waiting' | 'countdown' | 'playing' | 'ended';
  currentRound: number;
  startTime: number;
  crashPoint: number;
  playerBets: Record<string, number>;
  gameHistory: GameResult[];
  playerChoice?: 'safe' | 'risk' | null;
}

export interface GameResult {
  round: number;
  crashPoint: number;
  winners: string[];
  losers: string[];
  timestamp: number;
}

/* ── Wallet ───────────────────────────────────────────────────── */

export type TxKind = 'deposit' | 'withdraw' | 'win' | 'bet' | 'bonus';
export type TxStatus = 'pending' | 'completed' | 'failed';

export interface Transaction {
  id: string;
  kind: TxKind;
  amount: number;
  status: TxStatus;
  method?: string;
  account?: string;
  createdAt: number;
  note?: string;
}

export type MethodKind = 'wallet' | 'bank' | 'card' | 'crypto';

export interface PaymentMethod {
  id: string;
  name: string;
  kind: MethodKind;
  /** Which detail we need — number / IBAN / card / address. */
  fieldLabel: string;
  fieldPlaceholder: string;
  keyboard: 'number-pad' | 'default';
  min: number;
  max: number;
  /** Percentage fee applied to the amount. */
  feePct: number;
  eta: string;
  deposit: boolean;
  withdraw: boolean;
}

/* ── Profile ──────────────────────────────────────────────────── */

export interface ProfileStats {
  roundsPlayed: number;
  wins: number;
  losses: number;
  bestMultiplier: number;
  totalWagered: number;
  netProfit: number;
  currentStreak: number;
}

export interface Achievement {
  id: string;
  icon: IconName;
  title: string;
  detail: string;
  unlocked: boolean;
}

export interface UserProfile {
  name: string;
  username: string;
  level: number;
  xp: number;
  xpToNext: number;
  joinedAt: number;
  kycVerified: boolean;
  stats: ProfileStats;
  achievements: Achievement[];
}

/* ── Navigation ───────────────────────────────────────────────── */

export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  HowToPlay: undefined;
  QuickMatch: undefined;
  PlayerSelection: { betAmount: number } | undefined;
  Game: { playerName: string; betAmount: number; botIds?: string[] };
  Leaderboard: { roundResults: GameResult; players: Player[]; betAmount: number };
  Rewards: { winnings: number; playerName: string; betAmount: number };
  Profile: undefined;
  Wallet: undefined;
  Deposit: undefined;
  Withdraw: undefined;
  Transactions: undefined;
};
