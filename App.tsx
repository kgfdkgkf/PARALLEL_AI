import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Image, Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Atmosphere } from './src/components/Atmosphere';
import { BottomNav } from './src/components/BottomNav';
import { useDesktopWeb } from './src/components/useDesktopWeb';
import { Onboarding, useOnboarding } from './src/components/Onboarding';
import { useReducedMotion } from './src/components/useReducedMotion';
import { useParallel, type Screen } from './src/state/useParallel';
import { HomeScreen } from './src/screens/HomeScreen';
import { CreateScreen } from './src/screens/CreateScreen';
import { ForgeScreen } from './src/screens/ForgeScreen';
import { WorldScreen } from './src/screens/WorldScreen';
import { CharacterScreen } from './src/screens/CharacterScreen';
import { DecisionScreen } from './src/screens/DecisionScreen';
import { OutcomeScreen } from './src/screens/OutcomeScreen';
import { BranchesScreen } from './src/screens/BranchesScreen';
import { EndingScreen } from './src/screens/EndingScreen';
import { ArchiveScreen } from './src/screens/ArchiveScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { font, palette } from './src/theme';

function BootSplash() {
  const pulse = useRef(new Animated.Value(0)).current;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  return (
    <View style={{ flex: 1 }}>
      <Atmosphere accent="violet" intensity="flat" starCount={reducedMotion ? 0 : 32} />
      <View style={styles.boot} accessible accessibilityRole="progressbar" accessibilityLabel="Параллель загружается">
        <Image source={require('./assets/splash.png')} style={styles.bootMark} fadeDuration={0} />
        <Text style={styles.bootTitle}>ПАРАЛЛЕЛЬ</Text>
        <Animated.View style={[styles.bootSignal, !reducedMotion && {
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
          transform: [{ scaleX: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.42, 1] }) }],
        }]} />
      </View>
    </View>
  );
}

function Scene({ screen, desktop, children }: { screen: Screen; desktop: boolean; children: React.ReactNode }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (desktop) return;
    progress.setValue(0);
    const transition = Animated.timing(progress, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    transition.start();
    return () => transition.stop();
  }, [desktop, progress, screen]);

  return (
    <Animated.View
      style={desktop ? styles.desktopScene : {
        flex: 1,
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function AppShell() {
  const store = useParallel();
  const desktop = useDesktopWeb();
  const onboarding = useOnboarding();
  const [fontsLoaded, fontError] = useFonts({
    UnboundedLight: require('./assets/fonts/UnboundedLight.ttf'),
    Unbounded: require('./assets/fonts/Unbounded.ttf'),
    UnboundedSemi: require('./assets/fonts/UnboundedSemi.ttf'),
    Manrope: require('./assets/fonts/Manrope.ttf'),
    ManropeSemi: require('./assets/fonts/ManropeSemi.ttf'),
    ManropeBold: require('./assets/fonts/ManropeBold.ttf'),
  });

  const ready = store.hydrated && (fontsLoaded || fontError) && onboarding.status !== 'loading';

  const goBack = store.back;
  const back = useCallback(() => {
    if (ready && onboarding.status === 'done') goBack();
    return true;
  }, [goBack, onboarding.status, ready]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', back);
    return () => subscription.remove();
  }, [back]);

  if (!ready) return <BootSplash />;
  if (onboarding.status === 'active') return <Onboarding onFinish={onboarding.finish} />;

  const screen = (() => {
    switch (store.screen) {
      case 'home':
        return <HomeScreen store={store} />;
      case 'create':
        return <CreateScreen store={store} />;
      case 'forge':
        return <ForgeScreen store={store} />;
      case 'world':
        return <WorldScreen store={store} />;
      case 'character':
        return <CharacterScreen store={store} />;
      case 'decision':
        return <DecisionScreen store={store} />;
      case 'outcome':
        return <OutcomeScreen store={store} />;
      case 'branches':
        return <BranchesScreen store={store} />;
      case 'ending':
        return <EndingScreen store={store} />;
      case 'archive':
        return <ArchiveScreen store={store} />;
      case 'profile':
        return <ProfileScreen store={store} onOpenTour={onboarding.start} />;
      default:
        return <HomeScreen store={store} />;
    }
  })();

  return (
    <View style={{ flex: 1, backgroundColor: palette.ink }}>
      <StatusBar barStyle="light-content" />
      <View style={desktop ? styles.desktopFrame : styles.body}>
        {desktop ? (
          <BottomNav sidebar active={store.tab} onChange={(tab) => {
            if (store.screen === 'forge') store.back();
            store.go(tab);
          }} />
        ) : null}
        <Scene screen={store.screen} desktop={desktop}>{screen}</Scene>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  desktopFrame: { flex: 1, flexDirection: 'row', width: '100%', maxWidth: 1290, alignSelf: 'center' },
  desktopScene: { flex: 1, minWidth: 0, overflow: 'hidden' },
  boot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bootMark: { width: 184, height: 184, marginBottom: 8 },
  bootTitle: {
    fontFamily: font.displayBook,
    fontSize: 17,
    letterSpacing: 6,
    color: palette.text,
  },
  bootSignal: { backgroundColor: palette.cyan, borderRadius: 2, width: 54, height: 2, marginTop: 22 },
});
