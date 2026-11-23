import React, { useMemo } from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { hashString, mulberry32 } from '../engine/hash';
import { accents, palette, type AccentKey } from '../theme';

function seedOf(question: string) {
  return hashString(question.normalize('NFC').trim().toLowerCase().replace(/\s+/gu, ' '));
}

export function constellationCode(question: string) {
  const code = seedOf(question).toString(36).toUpperCase().padStart(7, '0');
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

const LINKS = [[0, 2], [2, 4], [4, 6], [6, 1], [1, 3], [3, 5], [5, 0], [1, 4], [2, 6]];

export function Constellation({ question, accent, progress = 1 }: {
  question: string;
  accent: AccentKey;
  progress?: number;
}) {
  const { core, hi } = accents[accent];
  const stars = useMemo(() => {
    const random = mulberry32(seedOf(question));
    const phase = random() * Math.PI * 2;
    return Array.from({ length: 7 }, (_, index) => {
      const angle = phase + (index + random() * 0.55) * Math.PI * 2 / 7;
      const radius = 37 + random() * 70;
      return { x: 120 + Math.cos(angle) * radius, y: 120 + Math.sin(angle) * radius, size: 2 + random() * 2 };
    });
  }, [question]);
  const active = Math.floor(progress * LINKS.length);

  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 240" accessible={false}>
      {LINKS.map(([a, b], index) => (
        <Line key={index} x1={stars[a].x} y1={stars[a].y} x2={stars[b].x} y2={stars[b].y}
          stroke={index < active ? hi : core}
          strokeWidth={index < active ? 1.35 : 0.75}
          strokeOpacity={index < active ? 0.8 : 0.25}
          strokeDasharray={index < active ? undefined : '3 6'}
        />
      ))}
      {stars.map(({ x, y, size }, index) => (
        <React.Fragment key={index}>
          <Circle cx={x} cy={y} r={size * 2.45} fill={core} opacity={0.28} />
          <Circle cx={x} cy={y} r={size} fill={hi} />
          {index % 2 === 0 ? (
            <Path d={`M${x - 9} ${y}h18 M${x} ${y - 9}v18`} stroke={palette.white} strokeOpacity={0.75} strokeWidth={0.7} />
          ) : null}
          <Circle cx={x} cy={y} r={1.4} fill={palette.white} />
        </React.Fragment>
      ))}
    </Svg>
  );
}
