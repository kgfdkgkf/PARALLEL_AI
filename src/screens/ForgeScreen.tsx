import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { Atmosphere } from '../components/Atmosphere';
import { Constellation } from '../components/Constellation';
import { Icon } from '../components/Icon';
import { GhostButton, Mono, Overline } from '../components/ui';
import { useDesktopWeb } from '../components/useDesktopWeb';
import { useReducedMotion } from '../components/useReducedMotion';
import { detectTheme } from '../engine/themes';
import { accents, fillImage, font, palette, radius, type AccentKey } from '../theme';
import type { ParallelStore } from '../state/useParallel';

const FORGE_ART = require('../../assets/forge-nebula.jpg');
const STAGES = ['Формулируем закон', 'Пишем историю', 'Собираем жителей', 'Связываем события'];

function ForgeVisual({ question, accent, progress, size }: {
  question: string;
  accent: AccentKey;
  progress: number;
  size: number;
}) {
  const color = accents[accent];
  const reduced = useReducedMotion();
  const orbit = useRef(new Animated.Value(0)).current;
  const clarity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) {
      orbit.setValue(0);
      return;
    }
    const loop = Animated.loop(Animated.timing(orbit, {
      toValue: 1, duration: 30000, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }));
    loop.start();
    return () => loop.stop();
  }, [orbit, reduced]);

  useEffect(() => {
    if (reduced) {
      clarity.setValue(progress);
      return;
    }
    const fade = Animated.timing(clarity, { toValue: progress, duration: 310, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [clarity, progress, reduced]);

  return (
    <View pointerEvents="none" style={[styles.visual, { width: size, height: size, borderColor: color.core + '46' }]}>
      <Animated.View style={[StyleSheet.absoluteFill, {
        opacity: clarity.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
        transform: [{ scale: clarity.interpolate({ inputRange: [0, 1], outputRange: [1.13, 1] }) }],
      }]}>
        <Image source={FORGE_ART} resizeMode="cover" style={fillImage} />
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, styles.shade]} />
      <Animated.View style={[StyleSheet.absoluteFill, {
        transform: [{ rotate: orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
      }]}>
        <Svg width="100%" height="100%" viewBox="0 0 300 300">
          <Circle cx={150} cy={150} r={137} stroke={color.hi} strokeOpacity={0.29} strokeWidth={0.8} fill="none" strokeDasharray="1 9" />
          <Circle cx={150} cy={150} r={119} stroke={color.hi} strokeOpacity={0.24} strokeWidth={0.8} fill="none" />
          <Path d="M150 31 A119 119 0 0 1 257 98 M150 269 A119 119 0 0 1 43 202"
            stroke={color.hi} strokeOpacity={0.87} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <Path d="M150 9v20 M150 271v20 M9 150h20 M271 150h20"
            stroke={color.hi} strokeOpacity={0.55} strokeWidth={0.85} />
          <Circle cx={257} cy={98} r={3} fill={color.hi} />
          <Circle cx={43} cy={202} r={3} fill={color.hi} />
        </Svg>
      </Animated.View>
      <View style={styles.chart}>
        <Constellation question={question} accent={accent} progress={progress} />
      </View>
    </View>
  );
}

export function ForgeScreen({ store }: { store: ParallelStore }) {
  const { width, height } = useWindowDimensions();
  const desktop = useDesktopWeb();
  const { forgeQuestion, forgeStage } = store;
  const accent = useMemo(() => detectTheme(forgeQuestion || 'новая реальность').accent, [forgeQuestion]);
  const color = accents[accent];
  const progress = Math.min(1, forgeStage / STAGES.length);
  const waiting = progress === 1 && store.engineMode === 'ai';
  const size = desktop ? Math.min(408, width * 0.39) : Math.min(width - 48, height < 680 ? 226 : 294);

  return (
    <View style={styles.screen}>
      <Atmosphere accent={accent} intensity="soft" starCount={48} />
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={[styles.content, desktop && styles.wide]} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Overline color={color.text}>Сборка вселенной</Overline>
            <Text style={styles.title} accessibilityRole="header">
              {waiting ? 'Ждём ответ модели' : 'Мир обретает форму'}
            </Text>
          </View>
          <View style={[styles.layout, desktop && styles.wideLayout]}>
            <ForgeVisual question={forgeQuestion} accent={accent} progress={progress} size={size} />
            <View style={[styles.panel, desktop && styles.widePanel]}>
              <Text style={styles.question}>«{forgeQuestion}»</Text>
              <View style={styles.timeline}>
                {STAGES.map((stage, index) => {
                  const done = forgeStage > index;
                  const current = forgeStage === index;
                  return (
                    <View key={stage} style={[
                      styles.stage,
                      current && { borderColor: color.core + '72', backgroundColor: color.core + '18' },
                    ]}>
                      {done ? <Icon name="check" size={16} color={color.hi} strokeWidth={2} /> : (
                        <View style={[styles.stageDot, { borderColor: current ? color.hi : palette.faint }]} />
                      )}
                      <Text style={[styles.stageTitle, (done || current) && styles.currentTitle]}>{stage}</Text>
                    </View>
                  );
                })}
              </View>
              <View style={styles.segments} accessible accessibilityRole="progressbar"
                accessibilityLabel="Этапы сборки вселенной" accessibilityValue={{ min: 0, max: STAGES.length, now: forgeStage }}>
                {STAGES.map((stage, index) => (
                  <View key={stage} style={[styles.segment, index < forgeStage && { backgroundColor: color.core }]} />
                ))}
              </View>
              {waiting ? <Mono>Можно начать с локальной версии</Mono> : null}
              <View style={styles.actions}>
                {waiting ? <GhostButton title="Начать локально" icon="spark" accent={accent} compact onPress={store.playLocal} /> : null}
                <GhostButton title="Вернуться к гипотезе" icon="back" accent={accent} compact onPress={store.back} />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 22, gap: 20 },
  wide: { paddingHorizontal: 34 },
  header: { alignItems: 'center', gap: 5 },
  title: { color: palette.text, fontFamily: font.displayBook, fontSize: 23, lineHeight: 34, textAlign: 'center' },
  layout: { alignItems: 'center', gap: 18 },
  wideLayout: { flexDirection: 'row', justifyContent: 'center', gap: 34 },
  visual: { backgroundColor: '#080714', borderWidth: 1, borderRadius: radius.xl, overflow: 'hidden' },
  shade: { backgroundColor: 'rgba(5,5,12,0.22)' },
  chart: { position: 'absolute', top: 28, right: 28, bottom: 28, left: 28 },
  panel: {
    width: '100%', maxWidth: 480, padding: 12, gap: 10,
    borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.line,
    backgroundColor: 'rgba(12,10,26,0.83)',
  },
  widePanel: { flex: 1, minWidth: 0, maxWidth: 420, padding: 20, gap: 14 },
  question: { fontFamily: font.bodySemi, fontSize: 14, lineHeight: 21, color: palette.textSoft },
  timeline: { gap: 3 },
  stage: {
    flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 33, paddingHorizontal: 9,
    borderRadius: radius.xs, borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent',
  },
  stageTitle: { color: palette.faint, fontFamily: font.bodySemi, fontSize: 12.5 },
  currentTitle: { color: palette.text },
  stageDot: { width: 10, height: 10, marginHorizontal: 3, borderRadius: 5, borderWidth: 1 },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 3, borderRadius: 2, backgroundColor: palette.line },
  actions: { gap: 6 },
});
