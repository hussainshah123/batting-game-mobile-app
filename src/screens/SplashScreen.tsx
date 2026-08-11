import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { Icon } from '../components/Icon';
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const scale = useRef(new Animated.Value(0.85)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();

    const t = setTimeout(() => navigation.replace('Home'), 1800);
    return () => clearTimeout(t);
  }, [navigation, scale, fade, rise]);

  return (
    <View style={styles.container}>
      <View style={styles.blobA} />
      <View style={styles.blobB} />

      <Animated.View
        style={[styles.logo, { opacity: fade, transform: [{ scale }] }]}
      >
        <Icon name="rocket" size={44} color={colors.cyan} />
      </Animated.View>

      <Animated.View
        style={{ opacity: fade, transform: [{ translateY: rise }] }}
      >
        <Text style={styles.title}>GameBot</Text>
        <Text style={styles.subtitle}>Crash · Cash out · Withdraw</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blobA: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(91, 140, 255, 0.18)',
  },
  blobB: {
    position: 'absolute',
    bottom: -100,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(157, 107, 255, 0.16)',
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 30,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  subtitle: {
    ...font.caption,
    color: colors.primary,
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 1,
  },
});

export default SplashScreen;
