import { dedupeCulture } from './culture';
import { startingYears } from './chronology';
import { hashString, mulberry32 } from './hash';
import { hypothesisText } from './hypothesis';
import { scenarioFor } from './scenarios';
import { GENESIS_TEMPLATE, type CastSeed, type LocationSeed, type ThemePack } from './themes';
import type { Stance } from './types';

/**
 * Универсальный конструктор мира.
 *
 * Используется, когда гипотеза не попала ни в один тематический пакет.
 * В отличие от статичного шаблона, собирает законы, места, культуру и жителей
 * из пулов по seed вопроса и вплетает саму гипотезу в названия и тексты —
 * поэтому два разных вопроса дают заметно разные миры.
 */

const NAMES: { name: string; stance: Stance }[] = [
  { name: 'Тейя Ланн', stance: 'liberty' },
  { name: 'Кирилл Дан', stance: 'control' },
  { name: 'Ася Рой', stance: 'transcend' },
  { name: 'Марта Ивен', stance: 'liberty' },
  { name: 'Оскар Грин', stance: 'control' },
  { name: 'Нина Штерн', stance: 'transcend' },
  { name: 'Илья Ворон', stance: 'liberty' },
  { name: 'Вера Крон', stance: 'control' },
  { name: 'Лев Аста', stance: 'transcend' },
  { name: 'Дана Мир', stance: 'liberty' },
];

function pick<T>(random: () => number, items: T[]): T {
  return items[Math.floor(random() * items.length) % items.length];
}

export function buildGenesisPack(question: string): ThemePack {
  const core = hypothesisText(question) || 'правило изменилось';
  const topic = core.length <= 46 ? core : core.slice(0, 46).replace(/\s+\S*$/, '') + '…';
  const scenario = scenarioFor(core);
  const rule = core.charAt(0).toUpperCase() + core.slice(1) + '.';
  const random = mulberry32(hashString(`${question}:genesis`));
  const { origin, latest } = startingYears(question);

  const laws = [
    rule,
    `Районные службы публикуют, как они приспособились: ${scenario.adaptation}.`,
    'Школы один раз в год проводят учения по местному аварийному плану.',
    'Жители вправе запросить исходные наблюдения, на которых основано решение районной службы.',
    'Общие меры пересматривают после совместного испытания хотя бы в двух районах.',
  ];

  const places: LocationSeed[] = [{
    name: scenario.district,
    kind: 'Квартал',
    blurb: scenario.adaptation.charAt(0).toUpperCase() + scenario.adaptation.slice(1) + '.',
    detail: `На ближайшем собрании обсуждают один случай: ${scenario.failure}.`,
  }, ...(scenario.places ?? [
    {
      name: 'Учебная мастерская', kind: 'Мастерская',
      blurb: `Здесь можно увидеть предмет «${scenario.artifact}» в работе.`,
      detail: `Показывают, как он ${scenario.artifactUse}.`,
    },
    {
      name: 'Приёмная районной службы', kind: 'Бюро',
      blurb: `Здесь разбирают жалобы жителей района «${scenario.district}».`,
      detail: `В последней жалобе сказано следующее: ${scenario.failure}. Сотрудник записал, кто видел это лично.`,
    },
    {
      name: 'Площадь у управы', kind: 'Площадь',
      blurb: `На собрании обсуждают вопрос «${scenario.disputes[1]}».`,
      detail: 'Можно подойти к столу и записать своё предложение. Итоги общего голосования вывешивают у входа.',
    },
    {
      name: 'Выставка районных находок', kind: 'Музей',
      blurb: `Здесь хранят предмет «${scenario.artifact}» и записи тех, кто им пользовался.`,
      detail: `По записям можно проследить, как поменялась жизнь района «${scenario.district}».`,
    },
  ])];

  const culture = dedupeCulture([
    { label: 'Быт', value: scenario.adaptation.charAt(0).toUpperCase() + scenario.adaptation.slice(1) + '.' },
    { label: 'Технология', value: `«${scenario.artifact}» ${scenario.artifactUse}.` },
    { label: 'Работа', value: `Одна из местных профессий — ${scenario.trade}.` },
  ]);

  const stances: Stance[] = ['liberty', 'control', 'transcend'];
  const castSeeds = stances.map((stance) => pick(random, NAMES.filter((person) => person.stance === stance)));
  const portraits = [
    {
      role: scenario.trade,
      bio: `Работает в районе «${scenario.district}». Приносит на собрания записную книжку с жалобами соседей.`,
      goal: 'Дать соседям право самостоятельно выбрать, как им работать.',
      fear: 'Что после очередной проверки район лишат помощи.',
      secret: 'Раз в неделю получает материалы в обход очереди, чтобы закончить срочный ремонт.',
      quote: 'Покажите мне, кто будет отвечать за это на месте.',
    },
    {
      role: 'дежурный районной службы',
      bio: 'Распределяет заявки между бригадами. В споре открывает журнал и просит назвать время и адрес.',
      goal: 'Установить один порядок работы, чтобы службы соседних районов могли подменять друг друга.',
      fear: 'Что две бригады не смогут договориться во время аварии.',
      secret: 'Знает, в какой отчёт не попал первый отказ оборудования.',
      quote: 'Если заявка придёт ночью, у дежурного должна быть инструкция.',
    },
    {
      role: 'специалист по испытаниям',
      bio: `Собирает сравнительные данные и использует предмет «${scenario.artifact}». Записывает замечания сразу после каждого испытания.`,
      goal: 'Повторить испытание в двух районах и опубликовать оба результата.',
      fear: 'Что испытание закроют после первой ошибки.',
      secret: 'Хранит черновик с результатом, которого больше никто не смог добиться.',
      quote: 'Дайте мне два одинаковых набора и бригаду на утро.',
    },
  ];
  const cast: CastSeed[] = castSeeds.map((seed, index) => ({
    ...portraits[index],
    age: 24 + Math.floor(random() * 38),
    ...seed,
    sigil: ['◈', '◇', '⌘'][index],
  }));

  const eras = [
    {
      year: origin,
      title: 'Первые свидетельства',
      text: 'Районные службы начинают вести журнал необычных случаев. Соседи сверяют, где и когда произошли первые из них.',
    },
    {
      year: Math.min(origin + 1, latest),
      title: 'Новые привычки',
      text: `Первые меры становятся привычными: ${scenario.adaptation}.`,
    },
    {
      year: Math.min(origin + 2, latest),
      title: 'Первые инструкции',
      text: 'Городская служба собирает опыт районов в одну инструкцию. Некоторые бригады оставляют у себя старый порядок работы.',
    },
    {
      year: latest,
      title: scenario.disputes[0],
      text: `Общий порядок приходится пересмотреть после нового случая: ${scenario.failure}.`,
    },
  ];

  const title = scenario.title ?? `МИР, ГДЕ ${topic.toUpperCase()}`;

  return {
    ...GENESIS_TEMPLATE,
    id: 'genesis',
    title,
    codename: 'АЛЬТЕРНАТИВА',
    genre: 'Спекулятивная история',
    era: latest,
    rule,
    premise: `${rule} За первые годы жители изменили привычный распорядок: ${scenario.adaptation}. Теперь на собрании обсуждают, что делать дальше. Поводом стало то, что ${scenario.failure}.`,
    laws,
    locations: places.slice(0, 5),
    culture,
    eras,
    cast,
    lexicon: GENESIS_TEMPLATE.lexicon,
  } as ThemePack;
}
