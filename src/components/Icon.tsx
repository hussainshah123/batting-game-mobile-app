import React from 'react';
import Svg, { Circle, Path, Rect, Polyline } from 'react-native-svg';
import { colors } from '../theme';

/**
 * Single stroke-based icon set (24x24 grid, 2px stroke) so every glyph in the
 * app shares one visual language. Replaces the emoji we used earlier — emoji
 * render differently per device and mis-measure inside Text.
 */
export type IconName =
  | 'coin'
  | 'rocket'
  | 'burst'
  | 'trophy'
  | 'dice'
  | 'gift'
  | 'deposit'
  | 'withdraw'
  | 'bank'
  | 'card'
  | 'phone'
  | 'crypto'
  | 'check'
  | 'checkCircle'
  | 'close'
  | 'chevronLeft'
  | 'chevronRight'
  | 'plus'
  | 'target'
  | 'flame'
  | 'diamond'
  | 'crown'
  | 'medal'
  | 'shield'
  | 'eye'
  | 'zap'
  | 'sparkle'
  | 'lock'
  | 'user'
  | 'heartCrack'
  | 'refresh'
  | 'chart'
  | 'sliders'
  | 'bulb'
  | 'alert'
  | 'help'
  | 'receipt'
  | 'archive'
  | 'atm'
  | 'star';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  /** Some icons read better filled (coin, diamond, medal). */
  fill?: boolean;
}

const F = 'none';

const shapes: Record<IconName, (c: string, filled: boolean) => React.ReactNode> = {
  coin: (c, filled) => (
    <>
      <Circle cx={12} cy={12} r={9} fill={filled ? c : F} opacity={filled ? 0.18 : 1} />
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7.5v9M14.5 9.5a2.5 2.5 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1.1 2 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2a2.5 2.5 0 0 1-2.5-1.5" />
    </>
  ),
  rocket: () => (
    <>
      <Path d="M12.5 15.5 8.5 11.5a20 20 0 0 1 2-4A12 12 0 0 1 21 2.5c.2 3-.8 7.4-5.6 10.6a20 20 0 0 1-2.9 2.4Z" />
      <Path d="M8.5 11.5H4.8s.4-2.8 1.8-3.7c1.5-1 4.4 0 4.4 0" />
      <Path d="M12.5 15.5v3.7s2.8-.4 3.7-1.8c1-1.5 0-4.4 0-4.4" />
      <Path d="M6.5 17.5c-1.2 1-1.7 4-1.7 4s3-.5 4-1.7" />
    </>
  ),
  burst: (c) => (
    <Path
      d="M22 12 15.7 13.5 19.1 19.1 13.5 15.7 12 22 8.5 15.7 4.9 19.1 8.3 13.5 2 12 8.3 10.5 4.9 4.9 8.5 8.3 12 2 15.7 8.3 19.1 4.9 15.7 10.5Z"
      fill={c}
      strokeWidth={1}
    />
  ),
  trophy: () => (
    <>
      <Path d="M8 21h8M12 17.5V21" />
      <Path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <Path d="M17 5.5h2a2 2 0 0 1 0 4h-2M7 5.5H5a2 2 0 0 0 0 4h2" />
    </>
  ),
  dice: (c) => (
    <>
      <Rect x={3.5} y={3.5} width={17} height={17} rx={4} />
      <Circle cx={8.5} cy={8.5} r={1.2} fill={c} />
      <Circle cx={15.5} cy={8.5} r={1.2} fill={c} />
      <Circle cx={12} cy={12} r={1.2} fill={c} />
      <Circle cx={8.5} cy={15.5} r={1.2} fill={c} />
      <Circle cx={15.5} cy={15.5} r={1.2} fill={c} />
    </>
  ),
  gift: () => (
    <>
      <Rect x={3} y={8} width={18} height={4} rx={1} />
      <Path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13" />
      <Path d="M12 8H8.2a2.6 2.6 0 1 1 0-5.2C11 2.8 12 8 12 8ZM12 8h3.8a2.6 2.6 0 1 0 0-5.2C13 2.8 12 8 12 8Z" />
    </>
  ),
  deposit: () => (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7.5v9M8.5 13l3.5 3.5 3.5-3.5" />
    </>
  ),
  withdraw: () => (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 16.5v-9M8.5 11 12 7.5 15.5 11" />
    </>
  ),
  bank: () => (
    <>
      <Path d="M3 10.5 12 4l9 6.5M3.5 20.5h17" />
      <Path d="M6 20.5v-8M10 20.5v-8M14 20.5v-8M18 20.5v-8" />
    </>
  ),
  card: () => (
    <>
      <Rect x={2.5} y={5} width={19} height={14} rx={3} />
      <Path d="M2.5 10h19M6 15h4" />
    </>
  ),
  phone: () => (
    <>
      <Rect x={6} y={2.5} width={12} height={19} rx={3} />
      <Path d="M10.5 18.5h3" />
    </>
  ),
  crypto: () => (
    <>
      <Path d="M12 2.5 21 12l-9 9.5L3 12Z" />
      <Path d="M8.5 12h7M12 8.5v7" />
    </>
  ),
  check: () => <Polyline points="20 6.5 9.5 17 4 11.5" />,
  checkCircle: () => (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Polyline points="8 12.2 11 15 16 9.5" />
    </>
  ),
  close: () => <Path d="M18 6 6 18M6 6l12 12" />,
  chevronLeft: () => <Polyline points="14.5 5 8 12 14.5 19" />,
  chevronRight: () => <Polyline points="9.5 5 16 12 9.5 19" />,
  plus: () => <Path d="M12 5.5v13M5.5 12h13" />,
  target: (c) => (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Circle cx={12} cy={12} r={5} />
      <Circle cx={12} cy={12} r={1.4} fill={c} />
    </>
  ),
  flame: (c, filled) => (
    <Path
      d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5Z"
      fill={filled ? c : F}
      opacity={filled ? 0.9 : 1}
    />
  ),
  diamond: (c, filled) => (
    <>
      <Path
        d="M6.5 3.5h11L22 9.5 12 21 2 9.5Z"
        fill={filled ? c : F}
        opacity={filled ? 0.22 : 1}
      />
      <Path d="M2 9.5h20M9 3.5 7 9.5l5 11.5M15 3.5l2 6-5 11.5" />
    </>
  ),
  crown: (c, filled) => (
    <Path
      d="M2.5 18.5h19l-2-10-5.2 4.2L12 5l-2.3 7.7L4.5 8.5Z"
      fill={filled ? c : F}
      opacity={filled ? 0.22 : 1}
    />
  ),
  medal: (c, filled) => (
    <>
      <Circle cx={12} cy={15} r={6} fill={filled ? c : F} opacity={filled ? 0.22 : 1} />
      <Circle cx={12} cy={15} r={6} />
      <Path d="M8.5 9.5 6 2.5h5l1.6 4.6M15.5 9.5 18 2.5h-5" />
    </>
  ),
  shield: () => (
    <>
      <Path d="M12 21.5s7.5-3.6 7.5-9.3V5.4L12 2.5 4.5 5.4v6.8c0 5.7 7.5 9.3 7.5 9.3Z" />
      <Polyline points="9 12 11.3 14.2 15.2 10" />
    </>
  ),
  eye: () => (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <Circle cx={12} cy={12} r={3} />
    </>
  ),
  zap: (c, filled) => (
    <Path
      d="M13.5 2 4 13.5h6.5L9.5 22 20 10.5h-6.5Z"
      fill={filled ? c : F}
      opacity={filled ? 0.9 : 1}
    />
  ),
  sparkle: () => (
    <>
      <Path d="M12 3l1.9 5.6L19.5 10.5 13.9 12.4 12 18l-1.9-5.6L4.5 10.5l5.6-1.9Z" />
      <Path d="M18.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />
    </>
  ),
  lock: () => (
    <>
      <Rect x={4.5} y={10.5} width={15} height={10} rx={2.5} />
      <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  user: () => (
    <>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4.5 21v-1.5a4.5 4.5 0 0 1 4.5-4.5h6a4.5 4.5 0 0 1 4.5 4.5V21" />
    </>
  ),
  heartCrack: () => (
    <>
      <Path d="M19 5.5a5 5 0 0 0-7-.3 5 5 0 0 0-7 7.3l7 8 7-8a5 5 0 0 0 0-7Z" />
      <Path d="M12 5.2 10 10l3 2-2 3.5" />
    </>
  ),
  refresh: () => (
    <>
      <Path d="M20.5 12a8.5 8.5 0 1 1-2.9-6.4" />
      <Polyline points="20.5 3.5 20.5 9 15 9" />
    </>
  ),
  chart: () => (
    <>
      <Path d="M3.5 20.5h17" />
      <Path d="M7 20.5v-5M12 20.5V9M17 20.5v-8" />
    </>
  ),
  sliders: () => (
    <>
      <Path d="M5 21v-6M5 11V3M12 21v-9M12 8V3M19 21v-4M19 13V3" />
      <Path d="M2.5 13h5M9.5 8h5M16.5 15h5" />
    </>
  ),
  bulb: () => (
    <>
      <Path d="M9.5 18h5M10.5 21.5h3" />
      <Path d="M15.2 14.2A5.6 5.6 0 0 0 17.8 9 5.8 5.8 0 1 0 6.2 9c0 2 .9 3.7 2.6 5.2" />
    </>
  ),
  alert: () => (
    <>
      <Path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <Path d="M12 9v4.5M12 17.2h.01" />
    </>
  ),
  help: () => (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M9.3 9.2A2.8 2.8 0 0 1 15 10c0 1.9-2.8 2.4-2.8 4M12 17.2h.01" />
    </>
  ),
  receipt: () => (
    <>
      <Path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z" />
      <Polyline points="14 2.5 14 8 19.5 8" />
      <Path d="M8 12.5h8M8 16.5h5" />
    </>
  ),
  archive: () => (
    <>
      <Rect x={2.5} y={4} width={19} height={5} rx={1.5} />
      <Path d="M4.5 9v9.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V9M10 13h4" />
    </>
  ),
  atm: () => (
    <>
      <Rect x={3.5} y={4} width={17} height={13} rx={2.5} />
      <Circle cx={12} cy={10.5} r={2.5} />
      <Path d="M7 20.5h10" />
    </>
  ),
  star: (c, filled) => (
    <Path
      d="M12 3l2.8 5.9 6.2.8-4.6 4.4 1.2 6.4L12 17.4 6.4 20.5l1.2-6.4L3 9.7l6.2-.8Z"
      fill={filled ? c : F}
      opacity={filled ? 0.9 : 1}
    />
  ),
};

export const Icon: React.FC<Props> = ({
  name,
  size = 20,
  color = colors.text,
  fill = false,
}) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {shapes[name](color, fill)}
  </Svg>
);
