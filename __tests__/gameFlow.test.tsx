/**
 * Game loop ka behaviour: countdown → multiplier barhta hai → cash out lock hota hai.
 *
 * Note: jest ke fake timers Date.now() ko fake nahi karte, aur game loop elapsed time
 * Date.now() se nikalta hai — is liye clock ko manually aage barhate hain.
 * @format
 */

import React from 'react';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import { Text, TouchableOpacity } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameProvider } from '../src/context/GameContext';
import { UserProvider } from '../src/context/UserContext';
import { DEFAULT_BOT_IDS } from '../src/data/bots';
import GameScreen from '../src/screens/GameScreen';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const navigation: any = {
  navigate: jest.fn(),
  replace: jest.fn(),
  goBack: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
};

let clock = 1_700_000_000_000;

/** Kisi node ke andar ke saare visible strings. */
const textOf = (node: ReactTestInstance): string[] =>
  node
    .findAllByType(Text)
    .flatMap((n) =>
      Array.isArray(n.props.children) ? n.props.children : [n.props.children],
    )
    .filter((c) => typeof c === 'string' || typeof c === 'number')
    .map(String);

/** "CASH OUT · 1,240" button se live payout nikalta hai. */
const livePayout = (tree: ReactTestRenderer.ReactTestRenderer) => {
  const btn = buttonWithText(tree, 'CASH OUT');
  if (!btn) return null;
  const label = textOf(btn).find((t) => t.includes('CASH OUT'))!;
  return parseInt(label.replace(/[^0-9]/g, ''), 10);
};

const renderGame = () => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={metrics}>
        <UserProvider>
          <GameProvider>
            <GameScreen
              navigation={navigation}
              route={
                {
                  params: {
                    playerName: 'Ali',
                    betAmount: 250,
                    botIds: DEFAULT_BOT_IDS,
                  },
                } as any
              }
            />
          </GameProvider>
        </UserProvider>
      </SafeAreaProvider>,
    );
  });
  return tree!;
};

/** Ek act me ek timer step — React batching ki wajah se chained timeouts alag step lete hain. */
const step = (ms: number) => {
  ReactTestRenderer.act(() => {
    clock += ms;
    jest.advanceTimersByTime(ms);
  });
};

const finishCountdown = () => {
  for (let i = 0; i < 5; i++) step(800);
};

const fly = (ticks: number) => {
  for (let i = 0; i < ticks; i++) step(60);
};

const buttonWithText = (
  tree: ReactTestRenderer.ReactTestRenderer,
  needle: string,
) =>
  tree.root
    .findAllByType(TouchableOpacity)
    .find((n) => textOf(n).some((t) => t.includes(needle)));

describe('game loop', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    clock = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockImplementation(() => clock);
    // Crash point aur bot targets random hote hain — test me fix kar dete hain (crash ≈ 9.7x)
    jest.spyOn(Math, 'random').mockReturnValue(0.9);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('countdown ke baad payout barhta rehta hai', () => {
    const tree = renderGame();
    expect(textOf(tree.root)).toContain('3');

    finishCountdown();
    fly(10); // 600ms
    const first = livePayout(tree);
    expect(first).toBeGreaterThan(250); // bet se zyada, matlab multiplier > 1

    // Interval reset nahi hona chahiye — value aage barhti rahe
    fly(10);
    expect(livePayout(tree)!).toBeGreaterThan(first!);

    ReactTestRenderer.act(() => tree.unmount());
  });

  it('crash hone par result button dikhata hai', () => {
    const tree = renderGame();
    finishCountdown();
    fly(400); // 24s — 25x cap se upar, crash pakka

    const all = textOf(tree.root);
    expect(all.some((t) => t === 'CRASHED' || t.startsWith('WON '))).toBe(true);
    expect(buttonWithText(tree, 'See round results')).toBeDefined();

    ReactTestRenderer.act(() => tree.unmount());
  });

  it('CASH OUT dabane par payout lock ho jata hai', () => {
    const tree = renderGame();
    finishCountdown();
    fly(15);

    const cashOut = buttonWithText(tree, 'CASH OUT');
    expect(cashOut).toBeDefined();

    ReactTestRenderer.act(() => cashOut!.props.onPress());

    expect(textOf(tree.root).some((t) => t.startsWith('Locked at '))).toBe(true);
    expect(buttonWithText(tree, 'CASH OUT')).toBeUndefined();

    ReactTestRenderer.act(() => tree.unmount());
  });

  it('auto cash out set karne par target par khud nikal jata hai', () => {
    const tree = renderGame();

    const auto2x = tree.root
      .findAllByType(TouchableOpacity)
      .find((n) => textOf(n).join('') === '2x');
    expect(auto2x).toBeDefined();
    ReactTestRenderer.act(() => auto2x!.props.onPress());

    finishCountdown();
    fly(80); // ~4.8s → 2x cross ho jata hai

    expect(textOf(tree.root).some((t) => t.startsWith('Locked at 2.00'))).toBe(true);

    ReactTestRenderer.act(() => tree.unmount());
  });
});
