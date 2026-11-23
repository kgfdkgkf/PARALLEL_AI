import React, { useEffect, useId, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { accents, palette, type AccentKey } from '../theme';
import { PressableScale } from './ui';
import { useReducedMotion } from './useReducedMotion';

const QUESTION_MARK = 'M32 29 C33 20 47 17 54 23 C62 30 55 38 49 42 C44 46 43 48 43 53';
const STARS = [[15, 44], [27, 16], [68, 34], [67, 55], [25, 68], [58, 69]];

export function DeityOrb({ accent = 'violet', onPress }: { accent?: AccentKey; onPress: () => void }) {
  const color = accents[accent];
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const fog = `divineFog${id}`;
  const mark = `divineMark${id}`;
  const drift = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      drift.setValue(0);
      return;
    }
    const settings = { duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true, isInteraction: false };
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(drift, { ...settings, toValue: 1 }),
      Animated.timing(drift, { ...settings, toValue: 0 }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [drift, reduced]);

  return (
    <PressableScale label="Открыть вкладку «Бог»" onPress={onPress}>
      <View style={styles.space} pointerEvents="none">
        <Animated.View style={[StyleSheet.absoluteFill, {
          opacity: drift.interpolate({ inputRange: [0, 1], outputRange: [0.78, 1] }),
          transform: [{ scale: drift.interpolate({ inputRange: [0, 1], outputRange: [0.93, 1.06] }) }],
        }]}>
          <Svg width={84} height={84} viewBox="0 0 84 84">
            <Defs>
              <RadialGradient id={fog}>
                <Stop offset="0" stopColor={color.hi} stopOpacity={0.65} />
                <Stop offset="0.5" stopColor={color.core} stopOpacity={0.48} />
                <Stop offset="1" stopColor={color.core} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={42} cy={43} rx={42} ry={37} fill={`url(#${fog})`} />
            <Ellipse cx={48} cy={41} rx={35} ry={13} rotation={-29} originX={48} originY={41} fill={`url(#${fog})`} />
          </Svg>
        </Animated.View>
        <Svg width={84} height={84} viewBox="0 0 84 84">
          <Defs>
            <LinearGradient id={mark} x1="20%" y1="0%" x2="70%" y2="100%">
              <Stop offset="0" stopColor={palette.white} />
              <Stop offset="1" stopColor={color.hi} />
            </LinearGradient>
          </Defs>
          <Path d="M12 52 C18 64 69 53 73 32 C74 27 66 25 58 26 M20 46 C16 42 17 36 25 29"
            fill="none" stroke={color.hi} strokeOpacity={0.48} strokeWidth={0.9} />
          <Path d="M19 54 L24 61 L30 57 M60 16 L66 24 L73 22" fill="none" stroke={color.hi} strokeOpacity={0.4} />
          {STARS.map(([x, y], i) => <Circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.75} fill={color.hi} opacity={0.57} />)}
          <Path d={QUESTION_MARK} fill="none" stroke={color.core} strokeWidth={9} strokeOpacity={0.35} strokeLinecap="round" />
          <Path d={QUESTION_MARK} fill="none" stroke={`url(#${mark})`} strokeWidth={3} strokeLinecap="round" />
          <Circle cx={43} cy={61} r={2.25} fill={palette.white} />
        </Svg>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  space: { width: 84, height: 84 },
});
