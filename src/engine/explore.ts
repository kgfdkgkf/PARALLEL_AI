import { clamp, type AccentKey } from '../theme';
import { currentYear } from './chronology';
import { collectArtifact, findArtifact } from './life';
import { hashString } from './hash';
import type { Artifact, ChronicleEntry, Metrics, Universe } from './types';

export type Scene = {
  title: string;
  text: string;
  effectLabel: string;
  metric: keyof Metrics;
  delta: number;
  accent: AccentKey;
  locationName: string;
  locationId: string;
  artifact?: Artifact;
};

type SceneEffect = { metric: keyof Metrics; delta: number };

const BASE_EFFECTS: SceneEffect[] = [
  { metric: 'trust', delta: 2 },
  { metric: 'order', delta: 1 },
  { metric: 'freedom', delta: 2 },
];

const EFFECTS_BY_KIND: Record<string, SceneEffect[]> = {
  Институт: [{ metric: 'order', delta: 3 }, { metric: 'trust', delta: 2 }],
  Рынок: [{ metric: 'freedom', delta: 2 }],
  Архив: [{ metric: 'tech', delta: 2 }],
  Мемориал: [{ metric: 'trust', delta: 3 }],
  Граница: [{ metric: 'freedom', delta: 3 }],
  Наука: [{ metric: 'tech', delta: 3 }],
  Квартал: [{ metric: 'trust', delta: 2 }],
};

function effectsFor(kind: string): SceneEffect[] {
  const match = Object.keys(EFFECTS_BY_KIND).find((key) => kind.toLowerCase().includes(key.toLowerCase()));
  return match ? [...EFFECTS_BY_KIND[match], ...BASE_EFFECTS] : BASE_EFFECTS;
}

export function exploreLocation(universe: Universe, locationId: string): { universe: Universe; scene: Scene } | null {
  const location = universe.state.locations.find((item) => item.id === locationId);
  if (!location || !location.unlocked || universe.state.ending) return null;
  if (location.visitedTurn === universe.state.turn) return null;

  const seed = hashString(`${universe.seed}:${location.id}:${universe.state.turn}`);
  const variants = effectsFor(location.kind);
  const effect = variants[seed % variants.length];

  const artifact = findArtifact(universe, location);
  const current = artifact ? collectArtifact(universe, artifact) : universe;
  const next: Universe = { ...current, state: {
    ...current.state,
    metrics: { ...current.state.metrics },
    memory: [...current.state.memory],
    chronicle: [...current.state.chronicle],
  } };
  const before = next.state.metrics[effect.metric];
  next.state.metrics[effect.metric] = clamp(before + effect.delta);
  const delta = next.state.metrics[effect.metric] - before;
  next.state.locations = next.state.locations.map((item) =>
    item.id === location.id ? { ...item, visitedTurn: next.state.turn } : item,
  );

  const text = location.detail.trim() || location.blurb.trim();
  const title = 'Осмотр места';

  next.state.memory.push({
    id: `fact-place-${location.id}-${next.state.memory.length}`,
    turn: next.state.turn,
    text: `Осмотрено место «${location.name}». ${text}`,
    kind: 'event',
  });

  const entry: ChronicleEntry = {
    id: `chr-place-${location.id}-${next.state.turn}`,
    year: currentYear(next),
    label: 'МЕСТО',
    title: location.name,
    text,
    kind: 'scene',
    accent: location.accent,
    turn: next.state.turn,
  };
  next.state.chronicle.push(entry);
  next.updatedAt = new Date().toISOString();

  const metricLabel: Record<keyof Metrics, string> = {
    order: 'порядок',
    freedom: 'свобода',
    trust: 'доверие',
    tech: 'технологии',
  };

  return {
    universe: next,
    scene: {
      title,
      text,
      effectLabel: delta ? `${delta > 0 ? '+' : ''}${delta} ${metricLabel[effect.metric]}` : 'Показатели без изменений',
      metric: effect.metric,
      delta,
      accent: location.accent,
      locationName: location.name,
      locationId: location.id,
      artifact: artifact ?? undefined,
    },
  };
}
