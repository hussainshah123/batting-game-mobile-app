import { IconName } from '../components/Icon';
import { BotType } from '../types';

export interface BotProfile {
  id: string;
  name: string;
  icon: IconName;
  type: BotType;
  coins: number;
  behavior: string;
  /** Cash-out target range — this is where the personality comes from. */
  range: [number, number];
}

export const BOTS: BotProfile[] = [
  {
    id: 'bot_safe',
    name: 'Safe Ali',
    icon: 'shield',
    type: 'safe',
    coins: 5100,
    behavior: 'Cashes out early — small but reliable wins',
    range: [1.2, 1.8],
  },
  {
    id: 'bot_smart',
    name: 'Smart Hamza',
    icon: 'eye',
    type: 'smart',
    coins: 2900,
    behavior: 'Balances safe and risky exits',
    range: [1.9, 3.4],
  },
  {
    id: 'bot_risky',
    name: 'Risky Ahmed',
    icon: 'zap',
    type: 'risky',
    coins: 3800,
    behavior: 'Holds on for big multipliers',
    range: [3, 7],
  },
  {
    id: 'bot_crazy',
    name: 'Crazy Hassan',
    icon: 'sparkle',
    type: 'crazy',
    coins: 2000,
    behavior: 'Completely unpredictable — 1.1x or 12x',
    range: [1.1, 12],
  },
];

export const DEFAULT_BOT_IDS = ['bot_safe', 'bot_smart', 'bot_risky'];

export const botById = (id: string) => BOTS.find((b) => b.id === id);
