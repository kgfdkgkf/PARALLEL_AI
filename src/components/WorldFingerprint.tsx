import React, { useState } from 'react';
import { Platform, Share, StyleSheet, Text, View } from 'react-native';
import type { Universe } from '../engine/types';
import { accents, font, palette, radius } from '../theme';
import { Constellation, constellationCode } from './Constellation';
import { GhostButton } from './ui';

export function WorldFingerprint({ universe }: { universe: Universe }) {
  const { question, accent, title } = universe;
  const scheme = accents[accent];
  const code = constellationCode(question);
  const [feedback, setFeedback] = useState('');
  const [manualCopy, setManualCopy] = useState(false);
  const message = `ПАРАЛЛЕЛЬ · ${title}\nСозвездие ${code}\n${question}`;

  const share = async () => {
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(message);
        setFeedback('Отпечаток скопирован');
      } else {
        const result = await Share.share({ message });
        if (result.action === Share.sharedAction) setFeedback('Отпечаток отправлен');
      }
    } catch {
      setManualCopy(true);
      setFeedback('Выдели и скопируй текст ниже');
    }
  };

  return (
    <View style={[styles.card, { borderColor: scheme.core + '46' }]}>
      <View style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.title}>Отпечаток мира</Text>
          <Text selectable style={[styles.code, { color: scheme.hi }]}>{code}</Text>
          <Text style={styles.caption}>Созвездие из твоей гипотезы</Text>
        </View>
        <View style={[styles.chart, { backgroundColor: scheme.core + '16' }]} pointerEvents="none">
          <Constellation question={question} accent={accent} />
        </View>
      </View>
      <View style={styles.action}>
        <GhostButton title={Platform.OS === 'web' ? 'Копировать отпечаток' : 'Поделиться отпечатком'}
          icon="send" accent={accent} compact onPress={() => void share()} />
      </View>
      {feedback ? <Text style={styles.caption} accessibilityLiveRegion="polite">{feedback}</Text> : null}
      {manualCopy ? <Text selectable style={styles.caption}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14, maxWidth: 515, gap: 10, borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md, backgroundColor: 'rgba(20,16,40,0.68)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  copy: { flex: 1, gap: 5 },
  chart: { width: 96, height: 96, borderRadius: radius.md },
  action: { alignSelf: 'flex-start', maxWidth: '100%' },
  title: { color: palette.text, fontSize: 15, lineHeight: 22, fontFamily: font.displayBook },
  code: { fontFamily: font.mono, fontSize: 18, letterSpacing: 0.8 },
  caption: { color: palette.muted, fontFamily: font.body, fontSize: 12, lineHeight: 18 },
});
