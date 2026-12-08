import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Atmosphere } from './Atmosphere';
import { Icon, type IconName } from './Icon';
import { PressableScale, PrimaryButton } from './ui';
import { font, palette, radius } from '../theme';

const SEEN_KEY = 'parallel.onboarded.v2';

type Tip = { icon: IconName; label: string; detail: string };

const STEPS: { title: string; tips: Tip[] }[] = [
  {
    title: 'С чего начать',
    tips: [
      { icon: 'home', label: 'Главная', detail: 'Открой готовый мир или продолжи с того места, где остановился.' },
      { icon: 'spark', label: 'Создать', detail: 'Напиши свой вопрос «Что, если…?» и посмотри, как изменится жизнь людей.' },
      { icon: 'archive', label: 'Архив и профиль', detail: 'В архиве лежат твои миры. В профиле можно настроить нейросеть и иллюстрации.' },
    ],
  },
  {
    title: 'Познакомься с миром',
    tips: [
      { icon: 'map', label: 'Карта', detail: 'Выбери место. Его можно осмотреть, а иногда и найти артефакт.' },
      { icon: 'people', label: 'Жители', detail: 'Открой карточку человека и напиши ему. Спроси, чем он живёт и что думает о событиях.' },
      { icon: 'timeline', label: 'Хроника', detail: 'Здесь видны ближайшие события и последствия твоих решений. Предысторию можно открыть отдельно.' },
      { icon: 'eye', label: 'Дневник', detail: 'Пока идёт время, жители оставляют новые записи. Здесь же лежат найденные артефакты.' },
    ],
  },
  {
    title: 'Повлияй на события',
    tips: [
      { icon: 'spark', label: 'Вмешаться в историю', detail: 'Выбери, как поступить в важный момент. Решение изменит отношения, жизнь людей и следующие события.' },
      { icon: 'branch', label: 'Ветви', detail: 'Вернись к прошлому выбору, чтобы попробовать другой путь. Первая версия мира сохранится в архиве.' },
      { icon: 'spark', label: 'Бог', detail: 'Нажми «Сделать лучше» или «Сделать хуже». Приложение покажет, что произошло и как отреагировали жители.' },
    ],
  },
];

export function useOnboarding() {
  const [status, setStatus] = useState<'loading' | 'active' | 'done'>('loading');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(SEEN_KEY).then(
      (value) => { if (mounted) setStatus(value ? 'done' : 'active'); },
      () => { if (mounted) setStatus('active'); },
    );
    return () => { mounted = false; };
  }, []);

  const finish = () => {
    setStatus('done');
    AsyncStorage.setItem(SEEN_KEY, '1').catch(() => undefined);
  };

  return { status, finish, start: () => setStatus('active') };
}

export function Onboarding({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0);
  const insets = useSafeAreaInsets();
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <Atmosphere accent="violet" intensity="flat" starCount={0} />
      <ScrollView
        contentContainerStyle={[styles.scroll, {
          paddingTop: insets.top + 16,
          paddingBottom: Math.max(insets.bottom, 14),
        }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Image source={require('../../assets/splash.png')} style={styles.mark} fadeDuration={0} />
            <Text style={styles.step}>Знакомство с приложением · {step + 1} из {STEPS.length}</Text>
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{current.title}</Text>
          </View>
          <View style={styles.card}>
            {current.tips.map((tip, index) => (
              <View key={tip.label} style={[styles.tip, index > 0 && styles.divider]}>
                <View style={styles.tipIcon}><Icon name={tip.icon} color={palette.cyan} size={19} /></View>
                <View style={styles.tipCopy}>
                  <Text style={styles.tipLabel}>{tip.label}</Text>
                  <Text style={styles.tipDetail}>{tip.detail}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.actions}>
            <PrimaryButton title={last ? 'Начать' : 'Дальше'} icon={last ? 'spark' : 'chevron'} accent="violet"
              onPress={() => last ? onFinish() : setStep((value) => Math.min(value + 1, STEPS.length - 1))} />
            <View style={styles.secondary}>
              {step > 0 && <PressableScale label="Назад" onPress={() => setStep((value) => Math.max(value - 1, 0))}>
                <Text style={styles.link}>Назад</Text>
              </PressableScale>}
              {!last && <PressableScale label="Пропустить" onPress={onFinish}>
                <Text style={styles.link}>Пропустить</Text>
              </PressableScale>}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ink },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  container: { width: '100%', maxWidth: 470, gap: 20 },
  header: { alignItems: 'center', gap: 6 },
  mark: { width: 76, height: 76, marginBottom: 2 },
  step: { color: palette.violetHi, fontFamily: font.bodySemi, fontSize: 13, textAlign: 'center' },
  title: { color: palette.text, fontFamily: font.displayBook, fontSize: 24, lineHeight: 34, textAlign: 'center' },
  card: { paddingHorizontal: 15, backgroundColor: palette.panelSolid, borderColor: palette.line, borderWidth: 1, borderRadius: radius.lg },
  tip: { flexDirection: 'row', gap: 13, alignItems: 'flex-start', paddingVertical: 13 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.line },
  tipIcon: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: '#17152B' },
  tipCopy: { flex: 1, minWidth: 0, gap: 3 },
  tipLabel: { color: palette.text, fontFamily: font.bodyBold, fontSize: 14 },
  tipDetail: { color: palette.muted, fontFamily: font.body, fontSize: 13, lineHeight: 20 },
  actions: { gap: 4 },
  secondary: { flexDirection: 'row', minHeight: 40, justifyContent: 'center', gap: 24 },
  link: { fontFamily: font.bodySemi, fontSize: 13, color: palette.textSoft, textAlign: 'center', paddingVertical: 12, paddingHorizontal: 6 },
});
