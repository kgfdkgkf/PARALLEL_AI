import { dedupeCulture } from './culture';
import { startingYears } from './chronology';
import { hashString, mulberry32 } from './hash';
import { hypothesisText } from './hypothesis';
import { scenarioFor } from './scenarios';
import { GENESIS_TEMPLATE, type CastSeed, type LocationSeed, type ThemePack } from './themes';
import type { CultureFact, Stance } from './types';

/**
 * Универсальный конструктор мира.
 *
 * Используется, когда гипотеза не попала ни в один тематический пакет.
 * В отличие от статичного шаблона, собирает законы, места, культуру и жителей
 * из пулов по seed вопроса и вплетает саму гипотезу в названия и тексты —
 * поэтому два разных вопроса дают заметно разные миры.
 */

const PLACE_KINDS = ['Институт', 'Бюро', 'Площадь', 'Квартал', 'Музей', 'Станция'];
const PLACE_GENERIC: LocationSeed[] = [
  {
    name: 'Периферия',
    kind: 'Граница',
    blurb: 'Территория, где правило соблюдают наполовину.',
    detail: 'Формально это часть страны, фактически — место, куда уезжают те, кому новый порядок не подошёл. Здесь дешевле жить и проще не отвечать на вопросы.',
  },
  {
    name: 'Архив «До»',
    kind: 'Память',
    blurb: 'Хранилище свидетельств прежнего мира.',
    detail: 'Плёнки, дневники и вещи людей, которые жили иначе. Доступ по записи и только для исследователей — так решили, чтобы не тревожить общество.',
  },
  {
    name: 'Рынок исключений',
    kind: 'Экономика',
    blurb: 'Здесь торгуют разрешениями обойти правило.',
    detail: 'Официально — «консультационные услуги». На прилавках — бумаги, лазейки и имена тех, кто закрывает глаза. Цены растут к концу месяца.',
  },
  {
    name: 'Совет Пересмотра',
    kind: 'Власть',
    blurb: 'Собрание, которое решает, можно ли что-то изменить.',
    detail: 'Заседает раз в год, обсуждает поправки и почти всегда отклоняет их. Зал построен так, чтобы публика слышала только утвердительные ответы.',
  },
  {
    name: 'Станция наблюдения',
    kind: 'Наука',
    blurb: 'Лаборатория, которая измеряет последствия правила.',
    detail: 'Здесь считают, сколько людей нарушило закон за месяц и сколько из них об этом пожалело. Отчёты публикуют выборочно.',
  },
  {
    name: 'Старый город',
    kind: 'Город',
    blurb: 'Район, который перестраивали последним.',
    detail: 'Дома помнят прежнюю планировку: широкие кухни, длинные коридоры. Местные говорят, что архитектура сопротивляется новому порядку медленнее людей.',
  },
];

const CULTURE_POOL: CultureFact[] = [
  { label: 'Язык', value: 'Слово «раньше» стало ругательством. Вместо «так было принято» говорят «так больше не считается».' },
  { label: 'Обычай', value: 'По выходным соседи меняются полезными вещами. Кто-то приносит инструменты, кто-то показывает, как их починить.' },
  { label: 'Искусство', value: 'Художники рисуют одни и те же улицы до и после перемен. Рисунки вывешивают на остановках.' },
  { label: 'Школа', value: 'На уроках дети сравнивают записи из двух районов. Учитель просит найти расхождение и назвать возможную причину.' },
  { label: 'Быт', value: 'Семьи хранят бумажные инструкции рядом с аптечкой. Цифровую копию бывает трудно найти, когда она нужна.' },
  { label: 'Работа', value: 'Мастерские устраивают открытые субботы. Можно принести свою вещь и научиться чинить её вместе с мастером.' },
];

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

function take<T>(random: () => number, items: T[], count: number): T[] {
  const pool = [...items];
  const result: T[] = [];
  while (pool.length > 0 && result.length < count) {
    result.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  }
  return result;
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
    detail: `На ближайшем собрании обсуждают один случай: ${scenario.failure}. Жители принесли свои записи и ждут ответа городской службы.`,
  }, ...take(random, PLACE_GENERIC, 1)];
  const usedKinds = new Set(places.map((place) => place.kind));
  const namedKinds = PLACE_KINDS.filter((kind) => !usedKinds.has(kind)).slice(0, 3);
  namedKinds.forEach((kind) => {
    const map: Record<string, { blurb: string; detail: string }> = {
      Институт: {
        blurb: 'Здесь проверяют районные меры перед тем, как рекомендовать их всему городу.',
        detail: `В приёмной можно посмотреть, как используют предмет «${scenario.artifact}». Дежурный пускает на испытания жителей по предварительной записи.`,
      },
      Бюро: {
        blurb: 'Приём заявок на материалы и помощь специалистов.',
        detail: 'У окна выдачи висят два списка. В первом заявки, которые приняли утром, во втором время, когда можно забрать материалы.',
      },
      Площадь: {
        blurb: 'Площадь для районных собраний.',
        detail: 'По вечерам жители ставят складные стулья у доски объявлений. На следующий день там вывешивают список предложений, за которые люди голосовали.',
      },
      Квартал: {
        blurb: 'Район, где живут те, кто помнит, как было раньше.',
        detail: 'В первом подъезде сохранилась мастерская. Соседи приходят туда со старыми вещами и вместе решают, что ещё можно использовать.',
      },
      Музей: {
        blurb: 'Экспозиция о том, как правило стало обыденностью.',
        detail: 'В одной витрине лежат две версии одного инструмента. Под ними фотографии семей, которые пользовались каждой из них.',
      },
      Станция: {
        blurb: 'Точка, откуда наблюдают за последствиями.',
        detail: 'Дежурный сверяет записи из районов и вывешивает отчёт у входа. На полях оставляют место для замечаний.',
      },
    };
    const seed = map[kind];
    places.push({
      name: `${kind} городских испытаний`,
      kind,
      blurb: seed.blurb,
      detail: seed.detail,
    });
  });

  const culture = dedupeCulture([
    {
      label: 'Технология',
      value: `«${scenario.artifact}» ${scenario.artifactUse}.`,
    },
    ...take(random, CULTURE_POOL, 4),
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
