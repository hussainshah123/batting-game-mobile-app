import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { colors } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Soft ambient glow blobs — adds depth without a gradient library. */
  glow?: boolean;
  edges?: readonly Edge[];
}

/** Base for every screen: dark background + safe area + optional ambient glow. */
export const Screen: React.FC<Props> = ({
  children,
  style,
  glow = true,
  edges = ['top', 'bottom'],
}) => (
  <View style={styles.root}>
    {glow && (
      <>
        <View pointerEvents="none" style={[styles.blob, styles.blobTop]} />
        <View pointerEvents="none" style={[styles.blob, styles.blobBottom]} />
      </>
    )}
    <SafeAreaView style={[styles.safe, style]} edges={edges}>
      {children}
    </SafeAreaView>
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safe: {
    flex: 1,
  },
  blob: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.5,
  },
  blobTop: {
    top: -140,
    right: -110,
    backgroundColor: 'rgba(91, 140, 255, 0.16)',
  },
  blobBottom: {
    bottom: -170,
    left: -130,
    backgroundColor: 'rgba(157, 107, 255, 0.14)',
  },
});
