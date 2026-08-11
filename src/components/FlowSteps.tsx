import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Icon } from './Icon';
import { colors, font, spacing } from '../theme';

interface Props {
  steps: string[];
  /** 0-based active step. */
  current: number;
}

const DOT = 22;
const LINE = 2;
/** Gap between a dot's edge and the connector, so they never overlap. */
const GAP = 3;

/**
 * Small progress trail so the user always knows where they are in the flow
 * (Setup → Opponents → Play → Result → Reward).
 *
 * Every step gets an equal flex slot and the connector is drawn as two absolute
 * half-lines inside the slot. That keeps the layout identical whether there are
 * 3 steps or 5 — a fixed step width would make the connectors stretch or shrink
 * depending on the count.
 */
export const FlowSteps: React.FC<Props> = ({ steps, current }) => (
  <View style={styles.row}>
    {steps.map((s, i) => {
      const done = i < current;
      const active = i === current;
      const first = i === 0;
      const last = i === steps.length - 1;

      return (
        <View key={s} style={styles.item}>
          <View style={styles.rail}>
            {!first && (
              // Connector coming into this step
              <View style={[styles.half, styles.halfLeft, i <= current && styles.halfDone]} />
            )}
            {!last && (
              // Connector leaving this step
              <View style={[styles.half, styles.halfRight, done && styles.halfDone]} />
            )}
            <View
              style={[styles.dot, done && styles.dotDone, active && styles.dotActive]}
            >
              {done ? (
                <Icon name="check" size={12} color={colors.success} />
              ) : (
                <Text style={[styles.dotText, active && styles.dotTextOn]}>{i + 1}</Text>
              )}
            </View>
          </View>

          <Text
            style={[styles.label, active && styles.labelActive]}
            numberOfLines={1}
          >
            {s}
          </Text>
        </View>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  rail: {
    alignSelf: 'stretch',
    height: DOT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  half: {
    position: 'absolute',
    top: (DOT - LINE) / 2,
    height: LINE,
    backgroundColor: colors.border,
  },
  halfLeft: {
    left: 0,
    right: '50%',
    marginRight: DOT / 2 + GAP,
  },
  halfRight: {
    right: 0,
    left: '50%',
    marginLeft: DOT / 2 + GAP,
  },
  halfDone: {
    backgroundColor: colors.success,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: colors.successDim,
    borderColor: colors.success,
  },
  dotActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dotText: {
    ...font.caption,
    fontSize: 10,
    lineHeight: 12,
    color: colors.textFaint,
  },
  dotTextOn: {
    color: colors.text,
  },
  label: {
    ...font.caption,
    fontSize: 10,
    lineHeight: 13,
    color: colors.textFaint,
    marginTop: 6,
    textAlign: 'center',
    // Fixed line height + one line => every step is exactly the same height
    paddingHorizontal: 2,
  },
  labelActive: {
    color: colors.text,
  },
});
