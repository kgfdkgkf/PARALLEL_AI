import { clamp } from '../theme';
import { hashString } from './hash';
import { scenarioFor } from './scenarios';
import type { Artifact, Location, Universe, WorldLife } from './types';

export const WORLD_DAY_MS = 60 * 1000;
export const MAX_MISSED_DAYS = 12;

export function lifeOf(universe: Universe, now = Date.now()): WorldLife {
  if (universe.state.life) return universe.state.life;
  const scenario = scenarioFor(universe.question);
  const first = universe.state.characters[0];
  const second = universe.state.characters[1];
  const place = universe.state.locations[0];
  const savedAt = Date.parse(universe.updatedAt || universe.createdAt);
  const subject = universe.state.pending?.title ?? place?.name ?? scenario.disputes[0];
  return {
    day: 0,
    lastAt: Number.isFinite(savedAt) ? Math.min(savedAt, now) : now,
    journal: [{
      day: 0,
      title: `Первая запись. ${place?.name ?? universe.title}`,
      text: place?.blurb || universe.premise,
      accent: 'violet',
    }],
    threads: [
      { title: subject, detail: `${first?.name ?? 'Местный мастер'} собирает записи. В журнале будут время, место и имя человека, который видел событие.`, progress: 0 },
      { title: 'Проверка районных записей', detail: `${second?.name ?? 'Местный житель'} сравнивает отчёты городской службы с журналами соседей.`, progress: 0 },
      { title: 'Выставка местных вещей', detail: 'Жители собирают вещи, которыми пользуются после перемен, и рассказывают, как они им помогают.', progress: 0 },
    ],
    artifacts: [],
  };
}

const REPORTS = [
  [
    'Жители начали общий журнал и оставили место для записей тех, кто работает в ночную смену.',
    'Два журнала показали разное время одного происшествия. На следующее утро свидетелей позвали сверить записи.',
    'Местная служба договорилась вывешивать расписание у входа и записывать каждое изменение отдельной строкой.',
  ],
  [
    'Жители принесли две версии отчёта. В одной не было адреса, поэтому записи пока хранят рядом.',
    'Утром нашли недостающую страницу журнала. По ней можно восстановить, кто принял заявку и куда её отправил.',
    'Служба добавила в отчёт ссылку на журнал. Теперь соседям больше не нужно приходить лично, чтобы проверить дату заявки.',
  ],
  [
    'Владельцы принесли вещи и подписали карточки. На каждой написано, где и когда вещь пригодилась.',
    'Школьники записали объяснения мастеров, чтобы посетители могли послушать, как здесь чинят свои вещи.',
    'Выставка открылась. У входа поставили стол, где мастера помогают посетителям повторить ремонт.',
  ],
];

const FOLLOW_UPS = [
  { title: 'Запись на вечернюю смену', text: 'Рабочие, которые не попали на собрание, попросили открыть приём вечером. На пробу выделили два дежурства.' },
  { title: 'Заявка без ответа', text: 'Во время проверки нашли заявку, на которую никто не ответил. Номер вывесили у входа и попросили заявителя зайти.' },
  { title: 'Вещь из соседнего района', text: 'В мастерскую принесли инструмент из соседнего района. Его рукоять оказалась удобнее для работы в перчатках, и мастера зарисовали размеры.' },
  { title: 'Обновление на доске объявлений', text: 'Жители попросили указывать, когда меняется общий график. Дежурный начал ставить дату рядом с каждой поправкой.' },
  { title: 'Проверка на месте', text: 'Два соседа вызвались пройти маршрут из инструкции. В отчёте отметили лестницу без пандуса и передали заявку на её ремонт.' },
  { title: 'Встреча двух бригад', text: 'Бригады принесли списки инструментов и договорились, что смогут одалживать друг другу до следующей поставки.' },
];

export function advanceLife(universe: Universe, now = Date.now(), observe = false): Universe {
  let life = lifeOf(universe, now);
  const elapsed = Math.max(0, Math.floor((now - life.lastAt) / WORLD_DAY_MS));
  const days = Math.min(MAX_MISSED_DAYS, elapsed) + Number(observe);
  if (!days) return universe.state.life ? universe : { ...universe, state: { ...universe.state, life } };

  const metrics = { ...universe.state.metrics };
  const memory = [...universe.state.memory];
  const finished = Boolean(universe.state.ending);
  const unlocked = universe.state.locations.filter((item) => item.unlocked);
  const latestEvent = universe.state.chronicle.findLast((entry) =>
    entry.kind === 'decision' || entry.id.startsWith('chronicle-divine-'),
  );
  for (let index = 0; index < days; index += 1) {
    const day = life.day + 1;
    if (latestEvent && latestEvent.id !== life.lastReportedEventId) {
      life = {
        ...life,
        day,
        lastReportedEventId: latestEvent.id,
        journal: [...life.journal, { day, title: latestEvent.title, text: latestEvent.text, accent: latestEvent.accent }].slice(-30),
      };
      continue;
    }
    const place = unlocked[(day - 1) % unlocked.length];
    const placeName = place?.name ?? 'город';
    const actor = universe.state.characters[(day - 1) % universe.state.characters.length]?.name ?? 'Местный житель';
    const threadIndex = (day - 1) % life.threads.length;
    const current = life.threads[threadIndex];
    const progress = Math.min(3, current.progress + 1);
    const incident = hashString(`life:${universe.seed}:${day}`) % 4 === 0;
    const protectedPlace = !!place && life.protectedLocationId === place.id;
    const loss = incident && !protectedPlace;
    const report = FOLLOW_UPS[day % FOLLOW_UPS.length];
    const progressing = current.progress < 3;
    const title = loss ? 'Работы приостановлены'
      : protectedPlace && incident ? 'Предупреждение сработало'
      : progressing ? current.title : report.title;
    const firstReport = place?.detail || place?.blurb || universe.premise;
    const text = loss
      ? `${actor} сообщает, что в районе «${placeName}» бригада прервала работы после жалобы жителей. Новое время начала работ обещали объявить после проверки.`
      : protectedPlace && incident
        ? `В районе «${placeName}» оберег предупредил бригаду об опасности. ${actor} записывает, на каком участке работы смогли продолжить без задержки.`
        : `${placeName}. ${actor} оставляет запись в дневнике. ${progressing
          ? threadIndex === 0 && progress === 1 ? firstReport : REPORTS[threadIndex][progress - 1]
          : report.text}`;
    const threads = life.threads.map((thread, i) => i === threadIndex && !loss ? { ...thread, progress } : thread);
    if (loss && !finished) metrics.trust = clamp(metrics.trust - 2);
    if (!loss && progressing && progress === 3) {
      if (!finished) metrics.trust = clamp(metrics.trust + 2);
      memory.push({ id: `life-${day}`, turn: universe.state.turn, kind: 'event', text: `Дневник, день ${day}. ${title}. ${text}` });
    }
    const entry: WorldLife['journal'][number] = { day, title, text, accent: loss ? 'rose' : 'cyan' };
    life = {
      ...life,
      day,
      threads,
      protectedLocationId: protectedPlace && incident ? undefined : life.protectedLocationId,
      journal: [...life.journal, entry].slice(-30),
    };
  }
  const lastAt = elapsed > MAX_MISSED_DAYS ? now : life.lastAt + elapsed * WORLD_DAY_MS;
  return {
    ...universe,
    state: { ...universe.state, metrics, memory, life: { ...life, lastAt } },
  };
}

export function findArtifact(universe: Universe, location: Location): Artifact | null {
  const index = universe.state.locations.findIndex((item) => item.id === location.id);
  const id = `artifact-${location.id}`;
  const life = lifeOf(universe);
  if (index < 0 || !location.unlocked || life.artifacts.some((item) => item.id === id)) return null;
  const variants = [
    universe.signature
      ? { title: universe.signature.title, description: universe.signature.text }
      : { title: 'Записная книжка', description: `Заметки из места «${location.name}». ${location.blurb}` },
    { title: 'Карта со старыми отметками', description: `Показывает, как менялось место «${location.name}» после появления нового правила. На обороте сохранился маршрут для тех, кто впервые приехал сюда.` },
    { title: 'Протокол первого спора', description: `Запись из места «${location.name}». В ней отмечено, какие меры жители предложили, когда стало ясно, что прежний порядок изменился.` },
    { title: 'Рабочий образец', description: `Опытный предмет из места «${location.name}». По следам переделок можно восстановить, как его приспосабливали к правилу «${universe.rule}».` },
    { title: 'Письма следующему поколению', description: `Жители места «${location.name}» написали, каким запомнили мир до перемен и какие решения оставляют детям.` },
  ];
  const item = variants[index % variants.length];
  return { id, ...item, day: life.day, locationId: location.id };
}

export function collectArtifact(universe: Universe, artifact: Artifact): Universe {
  const life = lifeOf(universe);
  if (life.artifacts.some((item) => item.id === artifact.id)) return universe;
  return {
    ...universe,
    state: {
      ...universe.state,
      life: { ...life, artifacts: [...life.artifacts, artifact] },
      memory: [...universe.state.memory, {
        id: artifact.id, turn: universe.state.turn, text: `Найдено: «${artifact.title}». ${artifact.description}`, kind: 'event',
      }],
    },
  };
}
