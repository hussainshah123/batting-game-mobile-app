/**
 * Smoke tests: har screen bina crash render honi chahiye.
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameProvider } from '../src/context/GameContext';
import { UserProvider } from '../src/context/UserContext';
import { DEFAULT_BOT_IDS } from '../src/data/bots';

import HomeScreen from '../src/screens/HomeScreen';
import HowToPlayScreen from '../src/screens/HowToPlayScreen';
import QuickMatchScreen from '../src/screens/QuickMatchScreen';
import PlayerSelectionScreen from '../src/screens/PlayerSelectionScreen';
import GameScreen from '../src/screens/GameScreen';
import LeaderboardScreen from '../src/screens/LeaderboardScreen';
import RewardsScreen from '../src/screens/RewardsScreen';
import ProfileScreen from '../src/screens/ProfileScreen';
import WalletScreen from '../src/screens/WalletScreen';
import DepositScreen from '../src/screens/DepositScreen';
import WithdrawScreen from '../src/screens/WithdrawScreen';
import TransactionsScreen from '../src/screens/TransactionsScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const navigation: any = {
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
  push: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
};

const player = {
  id: 'player',
  name: 'Ali Raza',
  coins: 4820,
  multiplier: 2.4,
  status: 'cashed_out' as const,
  betAmount: 250,
  winnings: 600,
  isBot: false,
};

const bot = {
  id: 'bot_safe',
  name: 'Safe Ali',
  coins: 5100,
  multiplier: 1.4,
  status: 'cashed_out' as const,
  betAmount: 250,
  winnings: 350,
  isBot: true,
  botType: 'safe' as const,
};

const roundResults = {
  round: 1,
  crashPoint: 3.1,
  winners: ['Ali Raza', 'Safe Ali'],
  losers: [],
  timestamp: 1_700_000_000_000,
};

const render = (node: React.ReactElement) => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={metrics}>
        <UserProvider>
          <GameProvider>{node}</GameProvider>
        </UserProvider>
      </SafeAreaProvider>,
    );
  });
  return tree!;
};

const CASES: [string, React.ReactElement][] = [
  ['Home', <HomeScreen navigation={navigation} route={{} as any} />],
  ['HowToPlay', <HowToPlayScreen navigation={navigation} route={{} as any} />],
  ['QuickMatch', <QuickMatchScreen navigation={navigation} route={{} as any} />],
  [
    'PlayerSelection',
    <PlayerSelectionScreen
      navigation={navigation}
      route={{ params: { betAmount: 250 } } as any}
    />,
  ],
  [
    'Game',
    <GameScreen
      navigation={navigation}
      route={
        {
          params: { playerName: 'Ali', betAmount: 250, botIds: DEFAULT_BOT_IDS },
        } as any
      }
    />,
  ],
  [
    'Leaderboard',
    <LeaderboardScreen
      navigation={navigation}
      route={
        { params: { roundResults, players: [player, bot], betAmount: 250 } } as any
      }
    />,
  ],
  [
    'Rewards',
    <RewardsScreen
      navigation={navigation}
      route={
        { params: { winnings: 600, playerName: 'Ali', betAmount: 250 } } as any
      }
    />,
  ],
  ['Profile', <ProfileScreen navigation={navigation} route={{} as any} />],
  ['Wallet', <WalletScreen navigation={navigation} route={{} as any} />],
  ['Deposit', <DepositScreen navigation={navigation} route={{} as any} />],
  ['Withdraw', <WithdrawScreen navigation={navigation} route={{} as any} />],
  ['Transactions', <TransactionsScreen navigation={navigation} route={{} as any} />],
];

describe('screens', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it.each(CASES)('%s renders', (_name, element) => {
    const tree = render(element);
    expect(tree.toJSON()).toBeTruthy();
    ReactTestRenderer.act(() => {
      tree.unmount();
    });
  });
});
