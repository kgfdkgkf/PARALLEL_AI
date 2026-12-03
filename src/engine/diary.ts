import type { ChronicleEntry, Option, Universe, WorldState } from './types';
import { currentYear } from './chronology';
import { hashString, mulberry32 } from './hash';

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Медленный дрейф цивилизации: мир живёт по своим законам между решениями. */
export function driftMetrics(state: WorldState, random: () => number): WorldState['metrics'] {
  const laws = state.laws.length;
  const avgBond = state.characters.length
    ? state.characters.reduce((sum, character) => sum + character.bond, 0) / state.characters.length
    : 50;
  const jitter = () => (random() > 0.5 ? 1 : -1);

  return {
    order: clamp(state.metrics.order + (laws >= 5 ? 1 : -1) + jitter()),
    freedom: clamp(state.metrics.freedom + (laws >= 5 ? -2 : 1) + jitter()),
    trust: clamp(state.metrics.trust + (avgBond >= 50 ? 1 : -1) + (random() > 0.6 ? 1 : 0)),
    tech: clamp(state.metrics.tech + (state.metrics.tech >= 55 ? 1 : 0) + jitter()),
  };
}

/** Записывает реакцию жителей на решение один раз за ход. */
export function tickWorld(universe: Universe, option: Option): Universe {
  const state = universe.state;
  const turn = state.turn;
  if (state.chronicle.some((entry) => entry.id === `diary-${turn}-0`)) return universe;

  const seed = hashString(`tick:${universe.seed}:${turn}`);
  const random = mulberry32(seed);
  const character = state.characters.find((item) => item.stance === option.stance);
  const year = currentYear(universe);
  const metrics = driftMetrics(state, random);

  const nextSteps: Record<Option['stance'], string> = {
    control: 'Дежурный собирает вопросы жителей, чтобы передать их тем, кто будет выполнять решение.',
    liberty: 'Соседи назначают встречу, чтобы договориться, кто отвечает за первые шаги.',
    transcend: 'Специалисты записывают исходные условия, чтобы позже сравнить их с результатом.',
  };
  const place = state.locations.find((item) => item.id === character?.home)?.name;
  const entries: ChronicleEntry[] = [
    {
      id: `diary-${turn}-0`,
      year,
      label: 'дневник',
      title: place ? `После собрания. ${place}` : 'После собрания',
      text: `Жители обсуждают решение «${option.title}». ${option.ripple[0] ?? option.explanation}`,
      kind: 'scene',
      accent: universe.accent,
      turn,
    },
    {
      id: `diary-${turn}-1`,
      year,
      label: 'дневник',
      title: character?.name ?? 'Первые шаги',
      text: nextSteps[option.stance],
      kind: 'scene',
      accent: character?.accent ?? universe.accent,
      turn,
    },
  ];

  return {
    ...universe,
    state: {
      ...state,
      metrics,
      chronicle: [...state.chronicle, ...entries].slice(-80),
    },
  };
}

/** Записи дневника для отдельного блока в хронике. */
export function diaryEntries(state: WorldState): ChronicleEntry[] {
  return state.chronicle.filter((entry) => entry.label === 'дневник').slice(-8).reverse();
}
