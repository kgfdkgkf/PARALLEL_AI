import { hypothesisText } from './hypothesis';
import type { Universe } from './types';

export function startingYears(question: string, present = new Date().getFullYear()): { origin: number; latest: number } {
  const premise = hypothesisText(question);
  const mentioned = [...premise.matchAll(/(?<![\p{L}\d])([1-9]\d{2,3})(?=(?:\s*гг?\.|\s+год(?:у|а|ом|ы|ах)?|[-‑–]м)(?!\p{L}))/giu)];
  const prefixed = [...premise.matchAll(/(?:^|[^\p{L}\d])(?:в|с|к)\s+([1-9]\d{3})(?![\p{L}\d])/giu)];
  const dates = [...mentioned, ...prefixed].map((match) => Number(match[1]));
  const ago = interval(premise.match(/(?:^|\s)(\d{1,4}|двести)\s+(?:год|года|лет)\s+назад/iu)?.[1]);
  const ahead = interval(premise.match(/(?:^|\s)через\s+(\d{1,4}|двести)\s+(?:год|года|лет)(?!\p{L})/iu)?.[1]);
  const origin = dates.length ? Math.min(...dates) : Math.max(1, present - ago);
  const latest = Math.max(origin + (ahead || 3), ...dates, ago ? present : origin);
  return { origin, latest };
}

function interval(value?: string): number {
  return value?.toLowerCase() === 'двести' ? 200 : Number(value ?? 0);
}

export function currentYear(universe: Universe, turn = universe.state.turn): number {
  const expected = universe.era + Math.floor(turn / 3);
  return universe.state.chronicle.reduce(
    (latest, entry) => Number.isFinite(entry.year) ? Math.max(latest, entry.year) : latest,
    expected,
  );
}

export function chronicleGroups(universe: Universe) {
  const entries = [...universe.state.chronicle].reverse();
  const startOfRecentHistory = universe.era - 3;
  const isBackstory = (entry: (typeof entries)[number]) =>
    (entry.kind === 'origin' || entry.kind === 'era') && entry.year < startOfRecentHistory;
  return {
    recent: entries.filter((entry) => !isBackstory(entry)),
    backstory: entries.filter(isBackstory),
  };
}
