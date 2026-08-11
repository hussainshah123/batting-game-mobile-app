import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import { Icon } from './Icon';
import { colors, font, radius } from '../theme';

interface Props {
  /** Multiplier samples, oldest first. The first sample is always 1.0. */
  points: number[];
  crashed?: boolean;
  /** Draws a marker line at the multiplier the player cashed out on. */
  cashOutAt?: number | null;
}

const THICKNESS = 3;
const PAD = 10;
const TIP = 26;

/**
 * Crash curve without an SVG chart library: a faint area underneath (one thin
 * bar per sample) plus the line itself, drawn as rotated Views. The Y axis
 * auto-scales to the current multiplier.
 */
const CrashChartBase: React.FC<Props> = ({ points, crashed, cashOutAt }) => {
  const [size, setSize] = useState({ w: 0, h: 0 });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };

  const stroke = crashed ? colors.danger : colors.cyan;
  const last = points.length ? points[points.length - 1] : 1;
  const maxY = Math.max(2, last * 1.08);

  const { segments, bars, tip } = useMemo(() => {
    const w = size.w - PAD * 2;
    const h = size.h - PAD * 2;
    if (w <= 0 || h <= 0 || points.length < 2) {
      return { segments: [], bars: [], tip: null as null | { x: number; y: number } };
    }

    const toXY = (val: number, i: number) => ({
      x: PAD + (i / (points.length - 1)) * w,
      y: PAD + h - ((val - 1) / (maxY - 1)) * h,
    });

    const xy = points.map(toXY);

    const segs = xy.slice(1).map((p2, i) => {
      const p1 = xy[i];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.sqrt(dx * dx + dy * dy) + 1; // +1 keeps joints gap-free
      return {
        key: i,
        left: (p1.x + p2.x) / 2 - len / 2,
        top: (p1.y + p2.y) / 2 - THICKNESS / 2,
        width: len,
        angle: `${(Math.atan2(dy, dx) * 180) / Math.PI}deg`,
      };
    });

    // Area fill: a thin vertical bar under every point
    const barW = w / Math.max(points.length - 1, 1) + 1;
    const areaBars = xy.map((p, i) => ({
      key: i,
      left: p.x - barW / 2,
      top: p.y,
      width: barW,
      height: Math.max(0, PAD + h - p.y),
    }));

    return { segments: segs, bars: areaBars, tip: xy[xy.length - 1] };
  }, [points, size, maxY]);

  const cashOutY =
    cashOutAt && size.h
      ? PAD + (size.h - PAD * 2) - ((cashOutAt - 1) / (maxY - 1)) * (size.h - PAD * 2)
      : null;

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {/* Grid lines give a sense of height */}
      {[0.25, 0.5, 0.75].map((f) => (
        <View key={f} style={[styles.grid, { top: `${f * 100}%` }]} />
      ))}

      {bars.map((b) => (
        <View
          key={`b${b.key}`}
          style={[
            styles.bar,
            { left: b.left, top: b.top, width: b.width, height: b.height },
            crashed && styles.barCrashed,
          ]}
        />
      ))}

      {segments.map((s) => (
        <View
          key={`s${s.key}`}
          style={[
            styles.seg,
            {
              left: s.left,
              top: s.top,
              width: s.width,
              backgroundColor: stroke,
              transform: [{ rotate: s.angle }],
            },
          ]}
        />
      ))}

      {cashOutY !== null && (
        <View style={[styles.cashLine, { top: cashOutY }]}>
          <Text style={styles.cashLabel}>CASHED {cashOutAt?.toFixed(2)}x</Text>
        </View>
      )}

      {!!tip && (
        <View
          style={[
            styles.tip,
            {
              // Clamped so the marker never gets half-cut at the chart edge
              left: Math.min(Math.max(tip.x - TIP / 2, 0), size.w - TIP),
              top: Math.min(Math.max(tip.y - TIP / 2, 0), size.h - TIP),
              backgroundColor: stroke,
            },
          ]}
        >
          <Icon
            name={crashed ? 'burst' : 'rocket'}
            size={15}
            color={crashed ? '#2a0710' : colors.bg}
          />
        </View>
      )}

      <Text style={styles.axisMax}>{maxY.toFixed(1)}x</Text>
    </View>
  );
};

/** Points change every 180ms, so memo skips the 60ms multiplier ticks. */
export const CrashChart = React.memo(CrashChartBase);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: radius.lg,
  },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  bar: {
    position: 'absolute',
    backgroundColor: 'rgba(61, 218, 215, 0.12)',
  },
  barCrashed: {
    backgroundColor: 'rgba(255, 93, 115, 0.14)',
  },
  seg: {
    position: 'absolute',
    height: THICKNESS,
    borderRadius: THICKNESS / 2,
  },
  tip: {
    position: 'absolute',
    width: TIP,
    height: TIP,
    borderRadius: TIP / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.success,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  cashLabel: {
    ...font.caption,
    fontSize: 9,
    color: colors.success,
    backgroundColor: 'rgba(46, 230, 168, 0.16)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginTop: -14,
    marginRight: 4,
  },
  axisMax: {
    position: 'absolute',
    top: 6,
    left: 8,
    ...font.caption,
    fontSize: 10,
    color: colors.textFaint,
  },
});
