import React, { useId, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, Line, Path, RadialGradient, Stop } from 'react-native-svg';
import { accents, type AccentKey, font, palette, radius } from '../theme';
import type { Location } from '../engine/types';
import { PressableScale } from './ui';
import { Icon, type IconName } from './Icon';
import { LocationArt } from './Portraits';

type Props = {
  locations: Location[];
  accent?: AccentKey;
  activeId?: string | null;
  onSelect: (location: Location) => void;
  heightRatio?: number;
};

const placeIcons: [RegExp, IconName][] = [
  [/медицин|больниц|клиник|лечеб|госпитал|hospital|clinic/i, 'medical'],
  [/исслед|наук|институт|лаборатор|обсерватор|research|laborator/i, 'flask'],
  [/памят|мемориал|архив|музе|библиотек|образован|школ|archive|museum|school/i, 'book'],
  [/эконом|финанс|рынок|банк|торгов|market|bank/i, 'market'],
  [/власт|право|правлен|бюро|суд|совет|правитель|council/i, 'institution'],
  [/промышлен|инфраструктур|завод|фабрик|станци|порт|мастерск|station|factory|workshop/i, 'factory'],
  [/границ|перифери|горах|горный|лес|остров|border|forest|island/i, 'mountains'],
  [/обществен|обществ|площад|общежит|центр|square/i, 'people'],
  [/район|квартал|город|поселен|жил|district|city|village/i, 'city'],
];

export function placeIcon({ kind, name }: Location): IconName {
  return placeIcons.find(([pattern]) => pattern.test(kind))?.[1]
    ?? placeIcons.find(([pattern]) => pattern.test(name))?.[1]
    ?? 'pin';
}

const CONTOURS = [
  'M-12 97C39 100 56 33 115 30c62-3 72 26 122 22 40-3 64-29 111-28 25 0 43 9 67 22',
  'M-12 115C41 118 63 48 116 48c59-1 75 28 123 23 43-4 65-32 109-29 27 1 43 10 67 23',
  'M-12 133c61 9 86-65 129-67 56-3 76 29 123 24 44-5 75-33 113-30 27 2 42 13 62 26',
  'M-15 245c76 3 107-64 176-49 57 13 63 51 115 48 58-4 75-65 143-52',
  'M-15 264c87 3 112-66 177-50 47 12 68 52 116 48 58-5 86-62 141-51',
  'M-15 286c86 2 125-68 178-54 44 12 68 54 117 47 58-7 91-59 139-49',
];

export function WorldMap({ locations, accent = 'violet', activeId, onSelect, heightRatio = 0.92 }: Props) {
  const [width, setWidth] = useState(0);
  const glowId = useId();
  const height = Math.max(244, width * heightRatio);
  const scheme = accents[accent];
  const labelWidth = Math.min(132, width * 0.39);
  const nodes = locations.map((location) => ({
    location,
    x: location.x * width,
    y: location.y * height,
  }));
  const hub = nodes[0];

  return (
    <View style={styles.map}>
      <View style={{ height }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <>
            <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false}>
              <Svg width={width} height={height} viewBox="0 0 400 320" preserveAspectRatio="none">
                {CONTOURS.map((path) => (
                  <Path key={path} d={path} fill="none" stroke={scheme.core} strokeOpacity={0.17} strokeWidth={0.8} />
                ))}
                {[60, 130, 200, 270, 340].map((x) => (
                  <Line key={x} x1={x} y1={0} x2={x} y2={320} stroke={palette.lineSoft} strokeDasharray="2 7" />
                ))}
              </Svg>
              <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
                <Defs>
                  <RadialGradient id={glowId} cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={scheme.core} stopOpacity={0.24} />
                    <Stop offset="100%" stopColor={scheme.core} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                {hub ? <Circle cx={hub.x} cy={hub.y} r={width * 0.4} fill={`url(#${glowId})`} /> : null}
                {hub ? nodes.slice(1).map(({ location, x, y }) => (
                  <Path
                    key={location.id}
                    d={`M${hub.x} ${hub.y} Q${(hub.x + x) / 2} ${y} ${x} ${y}`}
                    fill="none"
                    stroke={location.unlocked ? scheme.hi : palette.faint}
                    strokeOpacity={location.unlocked ? 0.46 : 0.29}
                    strokeWidth={1}
                    strokeDasharray={location.unlocked ? undefined : '3 6'}
                  />
                )) : null}
              </Svg>
            </View>

            {nodes.map(({ location, x, y }) => {
              const active = location.id === activeId;
              const nodeScheme = accents[location.accent];
              const icon = placeIcon(location);
              const label = location.unlocked ? location.name : `${location.name}, закрыто`;
              return (
                <View
                  key={location.id}
                  style={[styles.node, { left: x - labelWidth / 2, top: y - 22, width: labelWidth, zIndex: active ? 1 : 0 }]}
                >
                  <PressableScale
                    label={label}
                    selected={active}
                    onPress={() => onSelect(location)}
                    disabled={!location.unlocked}
                    style={styles.nodeInner}
                  >
                    <View style={styles.markerTarget}>
                      <View
                        style={[
                          styles.marker,
                          {
                            backgroundColor: location.unlocked ? '#1A172D' : palette.panelSolid,
                            borderColor: active ? nodeScheme.hi : location.unlocked ? nodeScheme.core + 'AA' : palette.line,
                          },
                          active && { shadowColor: nodeScheme.core, shadowOpacity: 0.7, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
                        ]}
                      >
                        <Icon name={icon} size={19} color={location.unlocked ? nodeScheme.hi : palette.faint} strokeWidth={1.7} />
                      </View>
                      {!location.unlocked ? (
                        <View style={styles.lockBadge}>
                          <Icon name="lock" size={10} color={palette.muted} strokeWidth={2} />
                        </View>
                      ) : null}
                    </View>
                    <Text
                      numberOfLines={2}
                      style={[styles.nodeName, { color: active ? nodeScheme.hi : location.unlocked ? palette.text : palette.faint }]}
                    >
                      {location.name}
                    </Text>
                  </PressableScale>
                </View>
              );
            })}
          </>
        ) : null}
      </View>
      <View style={styles.mapFoot}>
        <Text style={styles.mapCaption}>Открыто мест: {locations.filter((item) => item.unlocked).length} из {locations.length}</Text>
        <View style={styles.mapKey}>
          <Icon name="lock" size={12} color={palette.faint} />
          <Text style={styles.mapCaption}>Закрыто</Text>
        </View>
      </View>
    </View>
  );
}


export function MapSheet({
  location,
  accent = 'violet',
  onOpenCharacter,
  characterName,
  onExplore,
  explored,
  seed,
  renderArt,
}: {
  location: Location;
  accent?: AccentKey;
  onOpenCharacter?: () => void;
  characterName?: string;
  onExplore?: () => void;
  explored?: boolean;
  seed?: number;
  renderArt?: (fallback: React.ReactNode) => React.ReactNode;
}) {
  const scheme = accents[accent];
  const { width: screenWidth } = useWindowDimensions();
  const fallback = (
    <LocationArt
        name={location.name}
        seed={seed}
        accent={location.accent}
        width={Math.min(screenWidth - 72, 440)}
        height={92}
    />
  );
  return (
    <View style={[styles.sheet, { borderColor: scheme.core + '3D' }]}>
      {renderArt ? renderArt(fallback) : fallback}
      <View style={styles.sheetTop}>
        <View style={[styles.sheetIcon, { borderColor: scheme.core + '55' }]}>
          <Icon name={placeIcon(location)} size={18} color={scheme.hi} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={[styles.sheetKind, { color: scheme.text }]}>{location.kind}</Text>
          <Text style={styles.sheetTitle}>{location.name}</Text>
        </View>
      </View>
      <Text style={styles.sheetBlurb}>{location.blurb}</Text>
      <Text style={styles.sheetDetail}>{location.detail}</Text>
      {onExplore ? (
        <PressableScale onPress={onExplore} disabled={explored}>
          <View style={[styles.sheetAction, { borderColor: scheme.core + (explored ? '22' : '55'), opacity: explored ? 0.55 : 1 }]}>
            <Text style={[styles.sheetActionText, { color: scheme.text }]}>
              {explored ? 'Здесь уже смотрели на этом ходу' : 'Осмотреть место'}
            </Text>
            <Icon name="eye" size={13} color={scheme.text} />
          </View>
        </PressableScale>
      ) : null}
      {onOpenCharacter && characterName ? (
        <PressableScale onPress={onOpenCharacter}>
          <View style={[styles.sheetAction, { borderColor: scheme.core + '55' }]}>
            <Text style={[styles.sheetActionText, { color: scheme.text }]}>Здесь живёт {characterName}</Text>
            <Icon name="chevron" size={13} color={scheme.text} />
          </View>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#0E0D1D',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.lineStrong,
  },
  node: { position: 'absolute' },
  nodeInner: { alignItems: 'center' },
  markerTarget: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  lockBadge: {
    position: 'absolute',
    right: 0,
    bottom: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    width: 16,
    height: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.lineStrong,
    backgroundColor: palette.ink,
  },
  nodeName: { width: '100%', textAlign: 'center', fontFamily: font.bodySemi, fontSize: 12, lineHeight: 16 },
  mapFoot: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.line,
    paddingVertical: 9,
    paddingHorizontal: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    columnGap: 12,
    rowGap: 5,
    flexWrap: 'wrap',
  },
  mapKey: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  mapCaption: { fontFamily: font.body, color: palette.muted, fontSize: 12, lineHeight: 18 },
  sheet: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(16,13,32,0.82)',
    padding: 16,
    gap: 10,
  },
  sheetTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  sheetIcon: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sheetKind: { fontFamily: font.body, fontSize: 12, lineHeight: 17 },
  sheetTitle: { fontFamily: font.displayBook, fontSize: 16, lineHeight: 25, color: palette.text, letterSpacing: -0.2 },
  sheetBlurb: { fontFamily: font.bodySemi, fontSize: 14, lineHeight: 23, color: palette.textSoft },
  sheetDetail: { fontFamily: font.body, fontSize: 14, lineHeight: 24, color: palette.muted },
  sheetAction: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
  sheetActionText: { flexShrink: 1, fontFamily: font.bodySemi, fontSize: 13, letterSpacing: 0.4 },
});
