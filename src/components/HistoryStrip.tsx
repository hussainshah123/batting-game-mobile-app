import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors, font, radius, spacing } from '../theme';

/** Crash points from previous rounds. */
export const HistoryStrip: React.FC<{ history: number[] }> = ({ history }) => (
  <View style={styles.wrap}>
    <Text style={styles.label}>LAST</Text>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {history.length === 0 && <Text style={styles.empty}>No rounds yet</Text>}
      {history.map((m, i) => {
        const tone = m >= 5 ? colors.accent : m >= 2 ? colors.success : colors.danger;
        return (
          <View
            key={`${i}-${m}`}
            style={[styles.chip, { borderColor: `${tone}55`, backgroundColor: `${tone}1a` }]}
          >
            <Text style={[styles.chipText, { color: tone }]}>{m.toFixed(2)}x</Text>
          </View>
        );
      })}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  label: {
    ...font.caption,
    fontSize: 9,
    color: colors.textFaint,
    letterSpacing: 1,
  },
  row: {
    gap: 6,
    paddingRight: spacing.xl,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  chipText: {
    ...font.caption,
    fontSize: 11,
  },
  empty: {
    ...font.caption,
    color: colors.textFaint,
  },
});
