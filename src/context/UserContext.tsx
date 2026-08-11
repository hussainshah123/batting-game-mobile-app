import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Achievement,
  PaymentMethod,
  Transaction,
  UserProfile,
} from '../types';

/**
 * Frontend-only wallet + profile store.
 *
 * Deposit/withdraw never touch a real gateway — they create a pending
 * transaction and mark it completed a moment later so the full UX is visible.
 */

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'easypaisa',
    name: 'Easypaisa',
    kind: 'wallet',
    fieldLabel: 'Easypaisa Number',
    fieldPlaceholder: '03XX XXXXXXX',
    keyboard: 'number-pad',
    min: 100,
    max: 50000,
    feePct: 1,
    eta: 'Instant',
    deposit: true,
    withdraw: true,
  },
  {
    id: 'jazzcash',
    name: 'JazzCash',
    kind: 'wallet',
    fieldLabel: 'JazzCash Number',
    fieldPlaceholder: '03XX XXXXXXX',
    keyboard: 'number-pad',
    min: 100,
    max: 50000,
    feePct: 1,
    eta: 'Instant',
    deposit: true,
    withdraw: true,
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    kind: 'bank',
    fieldLabel: 'IBAN',
    fieldPlaceholder: 'PK00 XXXX 0000 0000 0000',
    keyboard: 'default',
    min: 500,
    max: 200000,
    feePct: 0,
    eta: '1–2 working days',
    deposit: true,
    withdraw: true,
  },
  {
    id: 'card',
    name: 'Debit / Credit Card',
    kind: 'card',
    fieldLabel: 'Card Number',
    fieldPlaceholder: '4242 4242 4242 4242',
    keyboard: 'number-pad',
    min: 200,
    max: 100000,
    feePct: 2.5,
    eta: 'Instant',
    deposit: true,
    withdraw: false,
  },
  {
    id: 'usdt',
    name: 'USDT (TRC-20)',
    kind: 'crypto',
    fieldLabel: 'Wallet Address',
    fieldPlaceholder: 'TXxxxxxxxxxxxxxxxxxxxxxxxxxx',
    keyboard: 'default',
    min: 1000,
    max: 500000,
    feePct: 0.5,
    eta: '10–30 minutes',
    deposit: false,
    withdraw: true,
  },
];

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', icon: 'target', title: 'First Cash Out', detail: 'Win a round', unlocked: true },
  { id: 'x5', icon: 'rocket', title: '5x Club', detail: 'Cash out at 5x', unlocked: true },
  { id: 'streak3', icon: 'flame', title: 'Hat-trick', detail: '3 wins in a row', unlocked: true },
  { id: 'x10', icon: 'diamond', title: 'Diamond Hands', detail: 'Cash out at 10x', unlocked: false },
  { id: 'whale', icon: 'crown', title: 'High Roller', detail: 'Place a 10,000 bet', unlocked: false },
  { id: 'beatall', icon: 'medal', title: 'Bot Slayer', detail: 'Beat every bot', unlocked: false },
];

const INITIAL_PROFILE: UserProfile = {
  name: 'Ali Raza',
  username: '@aliraza',
  level: 7,
  xp: 640,
  xpToNext: 1000,
  joinedAt: new Date(2025, 10, 3).getTime(),
  kycVerified: true,
  stats: {
    roundsPlayed: 48,
    wins: 29,
    losses: 19,
    bestMultiplier: 7.84,
    totalWagered: 12400,
    netProfit: 3180,
    currentStreak: 3,
  },
  achievements: ACHIEVEMENTS,
};

const seedTx = (): Transaction[] => {
  const day = 86400000;
  // Relative to app start, otherwise new transactions look older than the seeds
  const now = Date.now();
  return [
    { id: 't1', kind: 'win', amount: 480, status: 'completed', createdAt: now - 3600e3, note: 'Round #48 · 2.40x' },
    { id: 't2', kind: 'bet', amount: -200, status: 'completed', createdAt: now - 3700e3, note: 'Round #48' },
    { id: 't3', kind: 'deposit', amount: 2000, status: 'completed', method: 'Easypaisa', account: '0300 1234567', createdAt: now - day },
    { id: 't4', kind: 'withdraw', amount: -1500, status: 'completed', method: 'Bank Transfer', account: 'PK36 SCBL 0000 0011 2345 6702', createdAt: now - day * 2 },
    { id: 't5', kind: 'bonus', amount: 250, status: 'completed', createdAt: now - day * 3, note: 'Daily login bonus' },
    { id: 't6', kind: 'withdraw', amount: -800, status: 'failed', method: 'JazzCash', account: '0301 7654321', createdAt: now - day * 5, note: 'Account name mismatch' },
  ];
};

interface RoundOutcome {
  won: boolean;
  betAmount: number;
  payout: number;
  multiplier: number;
  round: number;
}

interface UserContextValue {
  balance: number;
  bonus: number;
  locked: number;
  transactions: Transaction[];
  profile: UserProfile;
  methods: PaymentMethod[];
  deposit: (amount: number, method: PaymentMethod, account: string) => Transaction;
  withdraw: (amount: number, method: PaymentMethod, account: string) => Transaction;
  placeBet: (amount: number) => void;
  recordRound: (o: RoundOutcome) => void;
  validate: (
    amount: number,
    method: PaymentMethod | null,
    account: string,
    mode: 'deposit' | 'withdraw',
  ) => string | null;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

let txSeq = 100;
const nextId = () => `tx${txSeq++}`;

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState(4820);
  const [bonus] = useState(250); // promo coins — playable, not withdrawable
  const [transactions, setTransactions] = useState<Transaction[]>(seedTx);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /** Marks a pending transaction completed after a delay (mock gateway). */
  const settleLater = useCallback((id: string, delay: number, after?: () => void) => {
    const t = setTimeout(() => {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === id ? { ...tx, status: 'completed' } : tx)),
      );
      after?.();
    }, delay);
    timers.current.push(t);
  }, []);

  const deposit = useCallback<UserContextValue['deposit']>(
    (amount, method, account) => {
      const tx: Transaction = {
        id: nextId(),
        kind: 'deposit',
        amount,
        status: 'pending',
        method: method.name,
        account,
        createdAt: Date.now(),
      };
      setTransactions((prev) => [tx, ...prev]);
      settleLater(tx.id, method.kind === 'bank' ? 2500 : 1400, () =>
        setBalance((b) => b + amount),
      );
      return tx;
    },
    [settleLater],
  );

  const withdraw = useCallback<UserContextValue['withdraw']>(
    (amount, method, account) => {
      // A payout request puts the money on hold immediately
      setBalance((b) => b - amount);
      const tx: Transaction = {
        id: nextId(),
        kind: 'withdraw',
        amount: -amount,
        status: 'pending',
        method: method.name,
        account,
        createdAt: Date.now(),
        note: `Fee ${method.feePct}% · ${method.eta}`,
      };
      setTransactions((prev) => [tx, ...prev]);
      settleLater(tx.id, 3000);
      return tx;
    },
    [settleLater],
  );

  const placeBet = useCallback((amount: number) => {
    setBalance((b) => b - amount);
    setTransactions((prev) => [
      {
        id: nextId(),
        kind: 'bet',
        amount: -amount,
        status: 'completed',
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  }, []);

  const recordRound = useCallback((o: RoundOutcome) => {
    if (o.won) {
      setBalance((b) => b + o.payout);
      setTransactions((prev) => [
        {
          id: nextId(),
          kind: 'win',
          amount: o.payout,
          status: 'completed',
          createdAt: Date.now(),
          note: `Round #${o.round} · ${o.multiplier.toFixed(2)}x`,
        },
        ...prev,
      ]);
    }
    setProfile((p) => {
      const xp = p.xp + (o.won ? 120 : 40);
      return {
        ...p,
        level: xp >= p.xpToNext ? p.level + 1 : p.level,
        xp: xp >= p.xpToNext ? xp - p.xpToNext : xp,
        stats: {
          ...p.stats,
          roundsPlayed: p.stats.roundsPlayed + 1,
          wins: p.stats.wins + (o.won ? 1 : 0),
          losses: p.stats.losses + (o.won ? 0 : 1),
          bestMultiplier: o.won
            ? Math.max(p.stats.bestMultiplier, o.multiplier)
            : p.stats.bestMultiplier,
          totalWagered: p.stats.totalWagered + o.betAmount,
          netProfit: p.stats.netProfit + (o.won ? o.payout - o.betAmount : -o.betAmount),
          currentStreak: o.won ? p.stats.currentStreak + 1 : 0,
        },
      };
    });
  }, []);

  const validate = useCallback<UserContextValue['validate']>(
    (amount, method, account, mode) => {
      if (!method) return 'Pick a payment method first';
      if (!amount || Number.isNaN(amount)) return 'Enter an amount';
      if (amount < method.min)
        return `Minimum ${method.name} ${mode} is ${method.min}`;
      if (amount > method.max) return `Maximum ${mode} is ${method.max}`;
      if (mode === 'withdraw' && amount > balance) return 'Not enough balance';
      if (account.trim().length < 6) return `Enter a valid ${method.fieldLabel}`;
      if (mode === 'withdraw' && !profile.kycVerified)
        return 'Verify your KYC before withdrawing';
      return null;
    },
    [balance, profile.kycVerified],
  );

  /** Pending withdrawals are on hold — shown separately in the UI. */
  const locked = useMemo(
    () =>
      transactions
        .filter((t) => t.kind === 'withdraw' && t.status === 'pending')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0),
    [transactions],
  );

  const value = useMemo(
    () => ({
      balance,
      bonus,
      locked,
      transactions,
      profile,
      methods: PAYMENT_METHODS,
      deposit,
      withdraw,
      placeBet,
      recordRound,
      validate,
    }),
    [balance, bonus, locked, transactions, profile, deposit, withdraw, placeBet, recordRound, validate],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
