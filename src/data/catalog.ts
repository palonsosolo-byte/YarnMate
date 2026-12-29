import {
  GarmentSize,
  PetSpecies,
  ProjectType,
  QuestDifficulty,
  QuestKind,
  QuestPeriod,
  WallFrame,
  YarnWeight,
} from '../types/knitpet';

const petImage = (fileName: string) =>
  `${import.meta.env.BASE_URL}src/assets/images/${fileName}`;

/** Стадия эволюции питомца от яйца до легендарного мастера */
export type PetStage =
  | 'egg'
  | 'baby'
  | 'apprentice'
  | 'experienced'
  | 'master'
  | 'legend';

/** Порядок стадий для галереи эволюции и предпросмотра */
export const PET_STAGE_ORDER: PetStage[] = [
  'egg',
  'baby',
  'apprentice',
  'experienced',
  'master',
  'legend',
];

/** Иллюстрации всех 6 стадий эволюции в стиле Pixar 3D CGI */
export const PET_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('pixar_stage_egg_1798539395624.jpg'),
  baby: petImage('pixar_stage_baby_1798539395320.jpg'),
  apprentice: petImage('pixar_stage_apprentice_1798539396585.jpg'),
  experienced: petImage('pixar_stage_experienced_1798539397747.jpg'),
  master: petImage('pixar_stage_master_1798539397925.jpg'),
  legend: petImage('pixar_stage_legend_1798539398664.jpg'),
};

/** Индивидуальные Pixar 3D CGI иллюстрации всех 6 стадий сапфирового Дракончика */
export const DRAGON_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('dragon_stage_egg_1798554115087.jpg'),
  baby: petImage('dragon_stage_baby_1798554116227.jpg'),
  apprentice: petImage('dragon_stage_apprentice_1798554116873.jpg'),
  experienced: petImage('dragon_stage_experienced_1798554117494.jpg'),
  master: petImage('dragon_stage_master_1798554117905.jpg'),
  legend: petImage('dragon_stage_legend_1798554118689.jpg'),
};

/** Индивидуальные Pixar 3D CGI иллюстрации всех 6 стадий золотисто-каштановой Совы */
export const OWL_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('owl_stage_egg_1798554236476.jpg'),
  baby: petImage('owl_stage_baby_1798554236414.jpg'),
  apprentice: petImage('owl_stage_apprentice_1798554237486.jpg'),
  experienced: petImage('owl_stage_experienced_1798554237843.jpg'),
  master: petImage('owl_stage_master_1798554238174.jpg'),
  legend: petImage('owl_stage_legend_1798554238201.jpg'),
};

/** Индивидуальные Pixar 3D CGI иллюстрации всех 6 стадий уютного Кролика */
export const BUNNY_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('bunny_stage_egg_1798554339542.jpg'),
  baby: petImage('bunny_stage_baby_1798554340382.jpg'),
  apprentice: petImage('bunny_stage_apprentice_1798554340402.jpg'),
  experienced: petImage('bunny_stage_experienced_1798554341230.jpg'),
  master: petImage('bunny_stage_master_1798554340998.jpg'),
  legend: petImage('bunny_stage_legend_1798554341325.jpg'),
};

/** Индивидуальные Pixar 3D CGI иллюстрации всех 6 стадий добродушного Бегемота */
export const HIPPO_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('hippo_stage_egg_1798554502098.jpg'),
  baby: petImage('hippo_stage_baby_1798554501945.jpg'),
  apprentice: petImage('hippo_stage_apprentice_1798554501763.jpg'),
  experienced: petImage('hippo_stage_experienced_1798554501976.jpg'),
  master: petImage('hippo_stage_master_1798554503691.jpg'),
  legend: petImage('hippo_stage_legend_1798554504122.jpg'),
};

/** Индивидуальные Pixar 3D CGI иллюстрации всех 6 стадий шустрого Мышонка */
export const MOUSE_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('mouse_stage_egg_1798554518660.jpg'),
  baby: petImage('mouse_stage_baby_1798554519291.jpg'),
  apprentice: petImage('mouse_stage_apprentice_1798554519145.jpg'),
  experienced: petImage('mouse_stage_experienced_1798554520036.jpg'),
  master: petImage('mouse_stage_master_1798554520170.jpg'),
  legend: petImage('mouse_stage_legend_1798554520043.jpg'),
};

/** Индивидуальные Pixar 3D CGI иллюстрации всех 6 стадий Кота-ниндзя */
export const NINJA_STAGE_IMAGES: Record<PetStage, string> = {
  egg: petImage('ninja_stage_egg_1798554532850.jpg'),
  baby: petImage('ninja_stage_baby_1798554534283.jpg'),
  apprentice: petImage('ninja_stage_apprentice_1798554534848.jpg'),
  experienced: petImage('ninja_stage_experienced_1798554534836.jpg'),
  master: petImage('ninja_stage_master_1798554534652.jpg'),
  legend: petImage('ninja_stage_legend_1798554535454.jpg'),
};

export interface PetStageMeta {
  stage: PetStage;
  title: string;
  levelsLabel: string;
  minRows: number;
  previewLevel: number;
  description: string;
  auraHex: string;
  ringClass: string;
  badgeClass: string;
}

/** Количество нажатий на яйцо, необходимое для вылупления первого питомца */
export const EGG_TAPS_REQUIRED = 10;

/** Стартовая тройка питомцев с равным шансом вылупления (по 33%) */
export const STARTER_PET_SPECIES: PetSpecies[] = ['kitten', 'owl', 'dragon'];

/** Требования для открытия легендарного питомца */
export const LEGENDARY_PET_REQUIRED_LEVEL = 10;
export const LEGENDARY_PET_COST = 150;

/** Выбирает случайного стартового питомца из первых трёх с равной вероятностью (1/3) */
export function pickRandomStarterSpecies(): PetSpecies {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit =
      Math.floor(0x100000000 / STARTER_PET_SPECIES.length) * STARTER_PET_SPECIES.length;
    let rand = 0;
    do {
      crypto.getRandomValues(buf);
      rand = buf[0];
    } while (rand >= limit);
    return STARTER_PET_SPECIES[rand % STARTER_PET_SPECIES.length];
  }
  return STARTER_PET_SPECIES[Math.floor(Math.random() * STARTER_PET_SPECIES.length)];
}

/** Метаданные оформления и описания для каждой стадии эволюции */
export const PET_STAGE_META: Record<PetStage, PetStageMeta> = {
  egg: {
    stage: 'egg',
    title: 'Яйцо',
    levelsLabel: '10 нажатий',
    minRows: 0,
    previewLevel: 0,
    description: 'Тёплое расписное яйцо в вязаном гнезде — внутри скрывается один из трёх первых спутников.',
    auraHex: '#E8C078',
    ringClass: 'ring-[#D8A85A]/50',
    badgeClass: 'bg-amber-soft text-amber-ink',
  },
  baby: {
    stage: 'baby',
    title: 'Детёныш',
    levelsLabel: 'Ур. 1–2',
    minRows: 0,
    previewLevel: 1,
    description: 'Любопытный малыш только вылупился на 1-м уровне и с восторгом знакомится с мягкими клубками.',
    auraHex: '#E8A888',
    ringClass: 'ring-[#D99B78]/45',
    badgeClass: 'bg-[#FBF0EA] text-[#8C5236] dark:bg-[#3A2820] dark:text-[#F0C2AB]',
  },
  apprentice: {
    stage: 'apprentice',
    title: 'Подмастерье',
    levelsLabel: 'Ур. 3–4',
    minRows: 80,
    previewLevel: 3,
    description: 'Первые уверенные петли, уютный шарф и деревянные спицы — вдохновение растёт с каждым рядом.',
    auraHex: '#8FB89E',
    ringClass: 'ring-sage/45',
    badgeClass: 'bg-sage-soft text-sage',
  },
  experienced: {
    stage: 'experienced',
    title: 'Опытный',
    levelsLabel: 'Ур. 5–6',
    minRows: 340,
    previewLevel: 5,
    description: 'Стильные круглые очки, вязаный кардиган и ровная жаккардовая гладь — настоящий знаток схем.',
    auraHex: '#5C9172',
    ringClass: 'ring-sage/65',
    badgeClass: 'bg-md-primary-container text-md-on-primary-container',
  },
  master: {
    stage: 'master',
    title: 'Мастер',
    levelsLabel: 'Ур. 7–9',
    minRows: 850,
    previewLevel: 7,
    description: 'Уютная мастерская, сложные косы и благородное мастерство, отточенное сотнями рядов.',
    auraHex: '#B87A2D',
    ringClass: 'ring-amber/65',
    badgeClass: 'bg-amber-soft text-amber-ink',
  },
  legend: {
    stage: 'legend',
    title: 'Легенда',
    levelsLabel: 'Ур. 10',
    minRows: 2400,
    previewLevel: 10,
    description: 'Золотой звёздный венец, изумрудная мантия и волшебная пряжа, сияющая теплом всех ваших работ.',
    auraHex: '#F2C94C',
    ringClass: 'ring-[#E8B838]/80',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#3B2E12] dark:text-[#FCD34D]',
  },
};

/** Уровень редкости спутника или рамки */
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

/** Порядок уровней редкости для фильтров и сортировки */
export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary'];

export interface RarityMeta {
  labelPet: string;
  labelFrame: string;
  filterLabel: string;
  textClass: string;
  borderClass: string;
  activeFilterClass: string;
}

/** Визуальные токены и подписи редкости с поддержкой светлой и тёмной тем */
export const RARITY_META: Record<Rarity, RarityMeta> = {
  common: {
    labelPet: 'Обычный',
    labelFrame: 'Обычная',
    filterLabel: 'Обычные',
    textClass: 'text-ink-muted',
    borderClass: 'border-hairline hover:border-ink-muted/50',
    activeFilterClass: 'bg-surface text-ink shadow-xs',
  },
  rare: {
    labelPet: 'Редкий',
    labelFrame: 'Редкая',
    filterLabel: 'Редкие',
    textClass: 'text-[#2B5D7A] dark:text-[#7BB8DB]',
    borderClass: 'border-[#2B5D7A]/30 hover:border-[#2B5D7A]/60 dark:border-[#7BB8DB]/30 dark:hover:border-[#7BB8DB]/60',
    activeFilterClass: 'bg-[#E9F1F6] text-[#234E67] dark:bg-[#1E3442] dark:text-[#9FD0EC] shadow-xs',
  },
  epic: {
    labelPet: 'Эпический',
    labelFrame: 'Эпическая',
    filterLabel: 'Эпические',
    textClass: 'text-[#6E3D7A] dark:text-[#D19CE0]',
    borderClass: 'border-[#6E3D7A]/35 hover:border-[#6E3D7A]/65 dark:border-[#D19CE0]/35 dark:hover:border-[#D19CE0]/65',
    activeFilterClass: 'bg-[#F3EAF5] text-[#5B2F66] dark:bg-[#35213B] dark:text-[#E1B6EC] shadow-xs',
  },
  legendary: {
    labelPet: 'Легендарный',
    labelFrame: 'Легендарная',
    filterLabel: 'Легендарные',
    textClass: 'text-[#9A6510] dark:text-[#F4C45D]',
    borderClass: 'border-[#C9922A]/45 hover:border-[#C9922A]/75 dark:border-[#F4C45D]/45 dark:hover:border-[#F4C45D]/75',
    activeFilterClass: 'bg-[#FEF3D6] text-[#85540A] dark:bg-[#3D2E10] dark:text-[#F8D37A] shadow-xs',
  },
};

export interface PetCatalogItem {
  id: PetSpecies;
  name: string;
  description: string;
  starter: boolean;
  cost: number;
  requiredLevel?: number;
  rarity: Rarity;
  image: string;
  accentHex: string;
  /** Индивидуальные Pixar-иллюстрации стадий эволюции */
  stageImages?: Partial<Record<PetStage, string>>;
  /** true, если для каждой из 6 стадий сгенерирована отдельная уникальная сцена */
  hasFullStageArt?: boolean;
}

/** Проверяет, достигнут ли минимальный уровень питомца для разблокировки спутника */
export function meetsPetLevelRequirement(pet: PetCatalogItem, currentLevel: number): boolean {
  return !pet.requiredLevel || currentLevel >= pet.requiredLevel;
}

/** Создаёт карту стадий: общее Pixar-яйцо + индивидуальный Pixar 3D-образ героя */
const createPixarHeroStages = (heroFile: string): Record<PetStage, string> => {
  const heroUrl = petImage(heroFile);
  return {
    egg: PET_STAGE_IMAGES.egg,
    baby: heroUrl,
    apprentice: heroUrl,
    experienced: heroUrl,
    master: heroUrl,
    legend: heroUrl,
  };
};

export const PET_CATALOG: PetCatalogItem[] = [
  {
    id: 'kitten',
    name: 'Котёнок',
    description: 'Классический уютный компаньон — любит ровную лицевую гладь и тёплые клубки.',
    starter: true,
    cost: 15,
    rarity: 'common',
    image: petImage('pixar_stage_master_1798539397925.jpg'),
    accentHex: '#C57B4A',
    stageImages: { ...PET_STAGE_IMAGES },
    hasFullStageArt: true,
  },
  {
    id: 'owl',
    name: 'Сова',
    description: 'Внимательный хранитель схем — растёт от пушистого совёнка до лесной легенды с золотыми нитями.',
    starter: true,
    cost: 15,
    rarity: 'common',
    image: OWL_STAGE_IMAGES.master,
    accentHex: '#B87A2D',
    stageImages: { ...OWL_STAGE_IMAGES },
    hasFullStageArt: true,
  },
  {
    id: 'dragon',
    name: 'Дракончик',
    description: 'Сапфировый хранитель звёздной пряжи — растёт от крошки в шарфике до великого мастера.',
    starter: true,
    cost: 15,
    rarity: 'rare',
    image: DRAGON_STAGE_IMAGES.master,
    accentHex: '#2B5B9E',
    stageImages: { ...DRAGON_STAGE_IMAGES },
    hasFullStageArt: true,
  },
  {
    id: 'bunny',
    name: 'Кролик',
    description: 'Мягкий и неспешный любитель мохера — растёт от пушистого крольчонка до мастера тёплых пледов.',
    starter: false,
    cost: 25,
    rarity: 'rare',
    image: BUNNY_STAGE_IMAGES.master,
    accentHex: '#8C7A6B',
    stageImages: { ...BUNNY_STAGE_IMAGES },
    hasFullStageArt: true,
  },
  {
    id: 'hippo',
    name: 'Бегемот',
    description: 'Добродушный уютный толстячок — обожает крупную вязку и объёмные свитера.',
    starter: false,
    cost: 40,
    rarity: 'epic',
    image: HIPPO_STAGE_IMAGES.master,
    accentHex: '#6E7FBF',
    stageImages: { ...HIPPO_STAGE_IMAGES },
    hasFullStageArt: true,
  },
  {
    id: 'mouse',
    name: 'Мышонок',
    description: 'Мастер мелких петель — помогает с носками, варежками и тонкими узорами.',
    starter: false,
    cost: 60,
    rarity: 'epic',
    image: MOUSE_STAGE_IMAGES.master,
    accentHex: '#7D634C',
    stageImages: { ...MOUSE_STAGE_IMAGES },
    hasFullStageArt: true,
  },
  {
    id: 'ninja_cat',
    name: 'Кот-ниндзя',
    description: 'Решительный мастер спиц — ловит каждую убежавшую петлю быстрее тени.',
    starter: false,
    cost: LEGENDARY_PET_COST,
    requiredLevel: LEGENDARY_PET_REQUIRED_LEVEL,
    rarity: 'legendary',
    image: NINJA_STAGE_IMAGES.master,
    accentHex: '#2C4D75',
    stageImages: { ...NINJA_STAGE_IMAGES },
    hasFullStageArt: true,
  },
];

export const EGG_LEVEL_META = {
  level: 0,
  title: 'Яйцо',
  minRows: 0,
  stage: 'egg' as PetStage,
  isTier2: false,
  description:
    'Нажмите на яйцо 10 раз, чтобы вылупился ваш случайный первый питомец (Котёнок, Сова или Дракончик — шанс по 33%) и получил 1-й уровень!',
} as const;

export const PET_LEVELS = [
  {
    level: 1,
    title: 'Детёныш',
    minRows: 0,
    stage: 'baby' as PetStage,
    isTier2: false,
    description: 'Малыш только вылупился на 1-м уровне и впервые потянулся лапками к клубку пряжи.',
  },
  {
    level: 2,
    title: 'Детёныш II',
    minRows: 25,
    stage: 'baby' as PetStage,
    isTier2: true,
    description: 'Окрепший малыш уже уверенно катает клубок и радует вас сиянием первых побед.',
  },
  {
    level: 3,
    title: 'Подмастерье',
    minRows: 80,
    stage: 'apprentice' as PetStage,
    isTier2: false,
    description: 'Первые деревянные спицы и тёплый шарфик — путь к большому мастерству открыт.',
  },
  {
    level: 4,
    title: 'Подмастерье II',
    minRows: 180,
    stage: 'apprentice' as PetStage,
    isTier2: true,
    description: 'Петли ложатся ровнее, а в копилке уже десятки уютных узоров и техник.',
  },
  {
    level: 5,
    title: 'Опытный',
    minRows: 340,
    stage: 'experienced' as PetStage,
    isTier2: false,
    description: 'Круглые очки и вязаный кардиган — ваш спутник легко читает даже сложные схемы.',
  },
  {
    level: 6,
    title: 'Опытный II',
    minRows: 560,
    stage: 'experienced' as PetStage,
    isTier2: true,
    description: 'Безупречное чувство ритма и плотности полотна — мастерская светится уютом.',
  },
  {
    level: 7,
    title: 'Мастер',
    minRows: 850,
    stage: 'master' as PetStage,
    isTier2: false,
    description: 'Настоящий хранитель ремесла, которому подвластны любые косы, араны и пледы.',
  },
  {
    level: 8,
    title: 'Мастер II',
    minRows: 1200,
    stage: 'master' as PetStage,
    isTier2: true,
    description: 'Сложные узоры даются легко, а спицы словно поют в такт каждому ряду.',
  },
  {
    level: 9,
    title: 'Хранитель пряжи',
    minRows: 1700,
    stage: 'master' as PetStage,
    isTier2: true,
    description: 'Ещё немного вдохновения — и золотая нить легенды озарит всю мастерскую!',
  },
  {
    level: 10,
    title: 'Легенда',
    minRows: 2400,
    stage: 'legend' as PetStage,
    isTier2: false,
    description: 'Легендарный мастер с золотым венцом и сияющей пряжей. Вы прошли весь путь!',
  },
] as const;

/** Определяет текущий уровень, прогресс и стадию эволюции питомца по рядам после вылупления */
export function getPetLevelInfo(
  totalRows: number,
  isHatched = true,
  hatchedAtTotalRows = 0
) {
  if (!isHatched) {
    return {
      level: 0,
      title: EGG_LEVEL_META.title,
      stage: EGG_LEVEL_META.stage,
      isTier2: false,
      description: EGG_LEVEL_META.description,
      minRows: 0,
      nextMinRows: 0,
      nextTitle: PET_LEVELS[0].title,
      rowsRemaining: 0,
      effectiveRows: 0,
      progress: 0,
      isMax: false,
    };
  }

  const effectiveRows = Math.max(0, totalRows - Math.max(0, hatchedAtTotalRows));
  let currentIndex = 0;
  for (let i = 0; i < PET_LEVELS.length; i++) {
    if (effectiveRows >= PET_LEVELS[i].minRows) {
      currentIndex = i;
    }
  }
  const current = PET_LEVELS[currentIndex];
  const next = PET_LEVELS[currentIndex + 1] ?? null;
  const rowsInLevel = effectiveRows - current.minRows;
  const rowsNeededForNext = next ? next.minRows - current.minRows : 0;
  const progress = next
    ? Math.min(100, Math.max(0, (rowsInLevel / rowsNeededForNext) * 100))
    : 100;

  return {
    level: current.level,
    title: current.title,
    stage: current.stage,
    isTier2: current.isTier2,
    description: current.description,
    minRows: current.minRows,
    nextMinRows: next?.minRows ?? null,
    nextTitle: next?.title ?? null,
    rowsRemaining: next ? Math.max(0, next.minRows - effectiveRows) : 0,
    effectiveRows,
    progress,
    isMax: !next,
  };
}

/** Возвращает изображение, метаданные и флаги отображения для конкретной стадии питомца */
export function getPetStageVisual(
  species: PetSpecies,
  level = 1,
  stageOverride?: PetStage
) {
  const pet = PET_CATALOG.find((p) => p.id === species) ?? PET_CATALOG[0];
  const isUnhatchedLevel = !stageOverride && level <= 0;
  const clampedLevel = isUnhatchedLevel ? 0 : Math.min(10, Math.max(1, Math.round(level)));
  const levelMeta = stageOverride
    ? stageOverride === 'egg'
      ? EGG_LEVEL_META
      : PET_LEVELS.find((l) => l.stage === stageOverride) ?? PET_LEVELS[0]
    : isUnhatchedLevel
      ? EGG_LEVEL_META
      : PET_LEVELS[clampedLevel - 1] ?? PET_LEVELS[0];

  const stage = stageOverride ?? levelMeta.stage;
  const stageMeta = PET_STAGE_META[stage];
  const stageImg = pet.stageImages?.[stage];
  const image = isUnhatchedLevel
    ? PET_STAGE_IMAGES.egg
    : stageImg ?? (stage === 'egg' ? PET_STAGE_IMAGES.egg : pet.image);
  const isPixarFullFrame = stage === 'egg' || Boolean(stageImg);
  const isSpeciesEggTint =
    stage === 'egg' && !isUnhatchedLevel && !pet.hasFullStageArt;

  return {
    pet,
    stage,
    levelMeta,
    stageMeta,
    image,
    isPixarFullFrame,
    hasFullStageArt: Boolean(pet.hasFullStageArt),
    isSpeciesEggTint,
    isTier2: !stageOverride && levelMeta.isTier2,
    isLegend: stage === 'legend',
  };
}

export type FrameTier = 'basic' | 'collectible';

export interface FrameItem {
  id: WallFrame;
  name: string;
  description: string;
  cost: number;
  tier: FrameTier;
  rarity: Rarity;
  borderClass: string;
  canvasStroke: string;
  /** Полнокадровая иллюстрация рамки в стиле Pixar 3D */
  image?: string;
  /** Признак объёмной рамки Pixar 3D */
  isPixar?: boolean;
  /** Внутренние отступы окна, куда помещается фото готовой работы */
  windowInset?: {
    top: string;
    right: string;
    bottom: string;
    left: string;
    radius: string;
  };
}

export const FRAME_CATALOG: FrameItem[] = [
  {
    id: 'pixar_yarn',
    name: 'Вязаная сказка',
    description: 'Медовый дуб, косы из кремово-шалфейной пряжи, мягкие клубки и спицы вверху',
    cost: 0,
    tier: 'basic',
    rarity: 'common',
    borderClass: 'border-2 border-[#C8A87E] bg-[#FAF6EE] shadow-xs',
    canvasStroke: '#B8894C',
    isPixar: true,
    image: petImage('pixar_frame_yarn_1798540339177.jpg'),
    windowInset: { top: '26%', right: '25.5%', bottom: '25%', left: '25.5%', radius: '4px' },
  },
  {
    id: 'classic',
    name: 'Льняная классика',
    description: 'Выбеленный дуб, вставка из натурального льна, ручная строчка и деревянная пуговица',
    cost: 0,
    tier: 'basic',
    rarity: 'common',
    borderClass: 'border-2 border-[#D4C5AF] bg-[#F6F2EA] shadow-xs',
    canvasStroke: '#C8B89F',
    isPixar: true,
    image: petImage('pixar_frame_classic_1798540649353.jpg'),
    windowInset: { top: '27.2%', right: '26.8%', bottom: '27.3%', left: '26.9%', radius: '6px' },
  },
  {
    id: 'botanical',
    name: 'Шалфейный сад',
    description: 'Матовый хвойно-шалфейный багет, веточки эвкалипта, шишки и вязаный жёлудь',
    cost: 14,
    tier: 'collectible',
    rarity: 'rare',
    borderClass: 'border-2 border-sage bg-surface ring-1 ring-sage/20',
    canvasStroke: '#2D6A56',
    isPixar: true,
    image: petImage('pixar_frame_sage_garden_1798540648936.jpg'),
    windowInset: { top: '29.8%', right: '29.8%', bottom: '29.8%', left: '29.8%', radius: '2px' },
  },
  {
    id: 'pixar_botanical',
    name: 'Резной сад',
    description: 'Резной орех с вязаными листочками шалфея, ромашками, золотой лозой и катушкой ниток',
    cost: 16,
    tier: 'collectible',
    rarity: 'rare',
    borderClass: 'border-2 border-[#7EA18E] bg-[#FAF6EE] shadow-xs',
    canvasStroke: '#5C7C62',
    isPixar: true,
    image: petImage('pixar_frame_botanical_1798540339503.jpg'),
    windowInset: { top: '24%', right: '24%', bottom: '24%', left: '24%', radius: '12px' },
  },
  {
    id: 'amber',
    name: 'Янтарный мёд',
    description: 'Тёплый медово-янтарный лак с рельефом сот, охристым клубком и золотистой пчёлкой',
    cost: 18,
    tier: 'collectible',
    rarity: 'epic',
    borderClass: 'border-2 border-amber bg-surface ring-1 ring-amber/20',
    canvasStroke: '#B87A2D',
    isPixar: true,
    image: petImage('pixar_frame_amber_1798540651136.jpg'),
    windowInset: { top: '27%', right: '27%', bottom: '27%', left: '27%', radius: '4px' },
  },
  {
    id: 'linen',
    name: 'Альбом мастера',
    description: 'Прошитая кожа, латунные уголки, широкое паспарту и сургучная печать с клубком',
    cost: 22,
    tier: 'collectible',
    rarity: 'epic',
    borderClass: 'border-2 border-[#8B5A38] bg-[#F4EFE5] ring-1 ring-ink/10',
    canvasStroke: '#7A4E31',
    isPixar: true,
    image: petImage('pixar_frame_linen_album_1798540650858.jpg'),
    windowInset: { top: '28.5%', right: '28.5%', bottom: '28.5%', left: '28.5%', radius: '2px' },
  },
  {
    id: 'pixar_royal',
    name: 'Золотая мастерская',
    description: 'Позолоченный резной багет, изумрудный бархат и скрещённые золотые спицы',
    cost: 24,
    tier: 'collectible',
    rarity: 'legendary',
    borderClass: 'border-2 border-[#C9A243] bg-[#F7F3EA] shadow-xs',
    canvasStroke: '#B88B2E',
    isPixar: true,
    image: petImage('pixar_frame_royal_1798540340116.jpg'),
    windowInset: { top: '23%', right: '23%', bottom: '23%', left: '23%', radius: '4px' },
  },
];

export const PROJECT_TYPES: Record<ProjectType, { label: string; baseGrams: number; baseMeters: number }> = {
  sweater: { label: 'Свитер', baseGrams: 520, baseMeters: 1250 },
  cardigan: { label: 'Кардиган', baseGrams: 620, baseMeters: 1480 },
  scarf: { label: 'Шарф', baseGrams: 220, baseMeters: 520 },
  hat: { label: 'Шапка', baseGrams: 110, baseMeters: 240 },
  socks: { label: 'Носки', baseGrams: 100, baseMeters: 380 },
  blanket: { label: 'Плед', baseGrams: 950, baseMeters: 2100 },
  shawl: { label: 'Шаль', baseGrams: 260, baseMeters: 780 },
  gloves: { label: 'Перчатки', baseGrams: 95, baseMeters: 260 },
};

export interface YarnWeightInfo {
  label: string;
  cyc: string;
  metersPer100g: number;
  metersRange: string;
  needleRange: string;
  gaugeRange: string;
  factor: number;
}

/** Полный справочник толщины пряжи по стандарту Craft Yarn Council (0–7) и европейской классификации */
export const YARN_WEIGHTS: Record<YarnWeight, YarnWeightInfo> = {
  lace: {
    label: '0 · Тончайшая (Lace)',
    cyc: '0',
    metersPer100g: 700,
    metersRange: '600–900+ м / 100 г',
    needleRange: '1,5–2,25 мм',
    gaugeRange: '33–40 п. / 10 см',
    factor: 0.72,
  },
  fingering: {
    label: '1 · Очень тонкая (Fingering / Носочная)',
    cyc: '1',
    metersPer100g: 400,
    metersRange: '350–500 м / 100 г',
    needleRange: '2,25–3,25 мм',
    gaugeRange: '27–32 п. / 10 см',
    factor: 0.85,
  },
  sport: {
    label: '2 · Тонкая (Fine / Sport)',
    cyc: '2',
    metersPer100g: 300,
    metersRange: '250–350 м / 100 г',
    needleRange: '3,25–3,75 мм',
    gaugeRange: '23–26 п. / 10 см',
    factor: 0.93,
  },
  dk: {
    label: '3 · Средне-тонкая (Light / DK)',
    cyc: '3',
    metersPer100g: 230,
    metersRange: '200–250 м / 100 г',
    needleRange: '3,75–4,5 мм',
    gaugeRange: '21–24 п. / 10 см',
    factor: 1.0,
  },
  worsted: {
    label: '4 · Средняя (Medium / Worsted)',
    cyc: '4',
    metersPer100g: 185,
    metersRange: '170–200 м / 100 г',
    needleRange: '4,5–5,0 мм',
    gaugeRange: '18–20 п. / 10 см',
    factor: 1.15,
  },
  aran: {
    label: '4 · Плотная (Aran)',
    cyc: '4',
    metersPer100g: 155,
    metersRange: '140–170 м / 100 г',
    needleRange: '5,0–5,5 мм',
    gaugeRange: '16–18 п. / 10 см',
    factor: 1.26,
  },
  bulky: {
    label: '5 · Толстая (Bulky / Chunky)',
    cyc: '5',
    metersPer100g: 115,
    metersRange: '90–140 м / 100 г',
    needleRange: '5,5–8,0 мм',
    gaugeRange: '12–15 п. / 10 см',
    factor: 1.4,
  },
  super_bulky: {
    label: '6 · Супертолстая (Super Bulky)',
    cyc: '6',
    metersPer100g: 70,
    metersRange: '50–90 м / 100 г',
    needleRange: '8,0–12,75 мм',
    gaugeRange: '7–11 п. / 10 см',
    factor: 1.65,
  },
  jumbo: {
    label: '7 · Сверхтолстая (Jumbo)',
    cyc: '7',
    metersPer100g: 35,
    metersRange: '25–50 м / 100 г',
    needleRange: 'от 12,75 мм',
    gaugeRange: 'до 6 п. / 10 см',
    factor: 1.95,
  },
};

export const GARMENT_SIZES: Record<GarmentSize, { label: string; multiplier: number }> = {
  child: { label: 'Детский', multiplier: 0.62 },
  xs: { label: '42', multiplier: 0.82 },
  s: { label: '44', multiplier: 0.92 },
  m: { label: '46–48', multiplier: 1.0 },
  l: { label: '50', multiplier: 1.12 },
  xl: { label: '52–54', multiplier: 1.25 },
  xxl: { label: '56–58', multiplier: 1.38 },
};

/** Возрастная группа изделия в калькуляторе пряжи */
export type AgeGroup = 'adult' | 'child';

/** Пресет российского размера с эталонными замерами в сантиметрах */
export interface SizePreset {
  id: string;
  label: string;
  multiplier: number;
  primaryCm: number;
  secondaryCm: number;
  isDefault?: boolean;
}

/** Размерная сетка и подписи ручных замеров для конкретного типа изделия */
export interface ProjectSizingConfig {
  sizeFieldLabel: string;
  primaryLabel: string;
  primaryMin: number;
  primaryMax: number;
  secondaryLabel: string;
  secondaryMin: number;
  secondaryMax: number;
  presets: Record<AgeGroup, SizePreset[]>;
}

/** Индивидуальные российские размерные шкалы для всех 8 типов изделий */
export const PROJECT_SIZING: Record<ProjectType, ProjectSizingConfig> = {
  sweater: {
    sizeFieldLabel: 'Размер одежды (российский)',
    primaryLabel: 'Ширина (пол. обхвата), см',
    primaryMin: 24,
    primaryMax: 85,
    secondaryLabel: 'Длина изделия, см',
    secondaryMin: 28,
    secondaryMax: 100,
    presets: {
      adult: [
        { id: 'ru_42', label: '42', multiplier: 0.82, primaryCm: 44, secondaryCm: 60 },
        { id: 'ru_44', label: '44', multiplier: 0.92, primaryCm: 47, secondaryCm: 62 },
        { id: 'ru_46_48', label: '46–48', multiplier: 1.0, primaryCm: 51, secondaryCm: 64, isDefault: true },
        { id: 'ru_50', label: '50', multiplier: 1.12, primaryCm: 55, secondaryCm: 67 },
        { id: 'ru_52_54', label: '52–54', multiplier: 1.25, primaryCm: 59, secondaryCm: 69 },
        { id: 'ru_56_58', label: '56–58', multiplier: 1.38, primaryCm: 64, secondaryCm: 72 },
      ],
      child: [
        { id: 'ch_86_92', label: 'Рост 86–92 (1–2 года)', multiplier: 0.36, primaryCm: 29, secondaryCm: 35 },
        { id: 'ch_98_104', label: 'Рост 98–104 (3–4 года)', multiplier: 0.44, primaryCm: 31, secondaryCm: 39 },
        { id: 'ch_110_116', label: 'Рост 110–116 (5–6 лет)', multiplier: 0.52, primaryCm: 34, secondaryCm: 43, isDefault: true },
        { id: 'ch_122_128', label: 'Рост 122–128 (7–8 лет)', multiplier: 0.62, primaryCm: 37, secondaryCm: 47 },
        { id: 'ch_134_140', label: 'Рост 134–140 (9–10 лет)', multiplier: 0.72, primaryCm: 40, secondaryCm: 52 },
        { id: 'ch_146_152', label: 'Рост 146–152 (11–12 лет)', multiplier: 0.8, primaryCm: 42, secondaryCm: 56 },
      ],
    },
  },
  cardigan: {
    sizeFieldLabel: 'Размер одежды (российский)',
    primaryLabel: 'Ширина (пол. обхвата), см',
    primaryMin: 24,
    primaryMax: 90,
    secondaryLabel: 'Длина изделия, см',
    secondaryMin: 30,
    secondaryMax: 120,
    presets: {
      adult: [
        { id: 'ru_42', label: '42', multiplier: 0.82, primaryCm: 46, secondaryCm: 66 },
        { id: 'ru_44', label: '44', multiplier: 0.92, primaryCm: 49, secondaryCm: 68 },
        { id: 'ru_46_48', label: '46–48', multiplier: 1.0, primaryCm: 53, secondaryCm: 72, isDefault: true },
        { id: 'ru_50', label: '50', multiplier: 1.12, primaryCm: 57, secondaryCm: 75 },
        { id: 'ru_52_54', label: '52–54', multiplier: 1.25, primaryCm: 61, secondaryCm: 78 },
        { id: 'ru_56_58', label: '56–58', multiplier: 1.38, primaryCm: 66, secondaryCm: 80 },
      ],
      child: [
        { id: 'ch_86_92', label: 'Рост 86–92 (1–2 года)', multiplier: 0.36, primaryCm: 30, secondaryCm: 37 },
        { id: 'ch_98_104', label: 'Рост 98–104 (3–4 года)', multiplier: 0.44, primaryCm: 32, secondaryCm: 42 },
        { id: 'ch_110_116', label: 'Рост 110–116 (5–6 лет)', multiplier: 0.52, primaryCm: 35, secondaryCm: 47, isDefault: true },
        { id: 'ch_122_128', label: 'Рост 122–128 (7–8 лет)', multiplier: 0.62, primaryCm: 38, secondaryCm: 52 },
        { id: 'ch_134_140', label: 'Рост 134–140 (9–10 лет)', multiplier: 0.72, primaryCm: 41, secondaryCm: 57 },
        { id: 'ch_146_152', label: 'Рост 146–152 (11–12 лет)', multiplier: 0.8, primaryCm: 44, secondaryCm: 62 },
      ],
    },
  },
  hat: {
    sizeFieldLabel: 'Обхват головы',
    primaryLabel: 'Обхват головы, см',
    primaryMin: 36,
    primaryMax: 68,
    secondaryLabel: 'Высота шапки, см',
    secondaryMin: 12,
    secondaryMax: 36,
    presets: {
      adult: [
        { id: 'head_54_55', label: '54–55 см', multiplier: 0.92, primaryCm: 55, secondaryCm: 21 },
        { id: 'head_56_57', label: '56–57 см', multiplier: 1.0, primaryCm: 57, secondaryCm: 22, isDefault: true },
        { id: 'head_58_59', label: '58–59 см', multiplier: 1.08, primaryCm: 59, secondaryCm: 23 },
        { id: 'head_60_62', label: '60–62 см', multiplier: 1.18, primaryCm: 61, secondaryCm: 24 },
      ],
      child: [
        { id: 'ch_42_44', label: '42–44 см (6–12 мес.)', multiplier: 0.54, primaryCm: 43, secondaryCm: 16 },
        { id: 'ch_46_48', label: '46–48 см (1–2 года)', multiplier: 0.64, primaryCm: 47, secondaryCm: 17 },
        { id: 'ch_48_50', label: '48–50 см (2–4 года)', multiplier: 0.72, primaryCm: 49, secondaryCm: 18, isDefault: true },
        { id: 'ch_50_52', label: '50–52 см (4–7 лет)', multiplier: 0.8, primaryCm: 51, secondaryCm: 19 },
        { id: 'ch_52_54', label: '52–54 см (7–12 лет)', multiplier: 0.86, primaryCm: 53, secondaryCm: 20 },
      ],
    },
  },
  socks: {
    sizeFieldLabel: 'Российский размер обуви',
    primaryLabel: 'Длина стопы, см',
    primaryMin: 10,
    primaryMax: 34,
    secondaryLabel: 'Высота паголенка, см',
    secondaryMin: 5,
    secondaryMax: 45,
    presets: {
      adult: [
        { id: 'shoe_35_36', label: '35–36 (стопа 22–23 см)', multiplier: 0.86, primaryCm: 23, secondaryCm: 15 },
        { id: 'shoe_37_38', label: '37–38 (стопа 23,5–24,5 см)', multiplier: 0.93, primaryCm: 24, secondaryCm: 16 },
        { id: 'shoe_39_40', label: '39–40 (стопа 25–26 см)', multiplier: 1.0, primaryCm: 25, secondaryCm: 17, isDefault: true },
        { id: 'shoe_41_42', label: '41–42 (стопа 26,5–27 см)', multiplier: 1.08, primaryCm: 27, secondaryCm: 18 },
        { id: 'shoe_43_44', label: '43–44 (стопа 27,5–28,5 см)', multiplier: 1.16, primaryCm: 28, secondaryCm: 19 },
        { id: 'shoe_45_46', label: '45–46 (стопа 29–30 см)', multiplier: 1.24, primaryCm: 30, secondaryCm: 20 },
      ],
      child: [
        { id: 'ch_20_22', label: '20–22 (стопа 12–13,5 см)', multiplier: 0.42, primaryCm: 13, secondaryCm: 9 },
        { id: 'ch_23_25', label: '23–25 (стопа 14–15,5 см)', multiplier: 0.5, primaryCm: 15, secondaryCm: 10 },
        { id: 'ch_26_28', label: '26–28 (стопа 16–17,5 см)', multiplier: 0.58, primaryCm: 17, secondaryCm: 11, isDefault: true },
        { id: 'ch_29_31', label: '29–31 (стопа 18–19,5 см)', multiplier: 0.68, primaryCm: 19, secondaryCm: 12 },
        { id: 'ch_32_34', label: '32–34 (стопа 20–21,5 см)', multiplier: 0.78, primaryCm: 21, secondaryCm: 14 },
      ],
    },
  },
  gloves: {
    sizeFieldLabel: 'Обхват ладони',
    primaryLabel: 'Обхват ладони, см',
    primaryMin: 9,
    primaryMax: 28,
    secondaryLabel: 'Длина до запястья, см',
    secondaryMin: 10,
    secondaryMax: 35,
    presets: {
      adult: [
        { id: 'palm_17_18', label: '17–18 см (р. 6,5–7)', multiplier: 0.9, primaryCm: 18, secondaryCm: 22 },
        { id: 'palm_19_20', label: '19–20 см (р. 7,5–8)', multiplier: 1.0, primaryCm: 20, secondaryCm: 24, isDefault: true },
        { id: 'palm_21_22', label: '21–22 см (р. 8,5–9)', multiplier: 1.12, primaryCm: 22, secondaryCm: 25 },
        { id: 'palm_23_24', label: '23–24 см (р. 9,5–10)', multiplier: 1.24, primaryCm: 24, secondaryCm: 26 },
      ],
      child: [
        { id: 'ch_11_12', label: '11–12 см (2–3 года)', multiplier: 0.48, primaryCm: 12, secondaryCm: 14 },
        { id: 'ch_13_14', label: '13–14 см (4–6 лет)', multiplier: 0.58, primaryCm: 13, secondaryCm: 16 },
        { id: 'ch_14_15', label: '14–15 см (7–9 лет)', multiplier: 0.68, primaryCm: 15, secondaryCm: 18, isDefault: true },
        { id: 'ch_15_16', label: '15–16 см (10–12 лет)', multiplier: 0.78, primaryCm: 16, secondaryCm: 20 },
      ],
    },
  },
  scarf: {
    sizeFieldLabel: 'Размер шарфа (ширина × длина)',
    primaryLabel: 'Ширина шарфа, см',
    primaryMin: 8,
    primaryMax: 60,
    secondaryLabel: 'Длина шарфа, см',
    secondaryMin: 50,
    secondaryMax: 300,
    presets: {
      adult: [
        { id: 'sc_18_150', label: '18 × 150 см (короткий)', multiplier: 0.68, primaryCm: 18, secondaryCm: 150 },
        { id: 'sc_22_180', label: '22 × 180 см (классический)', multiplier: 1.0, primaryCm: 22, secondaryCm: 180, isDefault: true },
        { id: 'sc_28_210', label: '28 × 210 см (длинный)', multiplier: 1.48, primaryCm: 28, secondaryCm: 210 },
        { id: 'sc_35_220', label: '35 × 220 см (объёмный)', multiplier: 1.94, primaryCm: 35, secondaryCm: 220 },
      ],
      child: [
        { id: 'sc_12_90', label: '12 × 90 см (малышу)', multiplier: 0.28, primaryCm: 12, secondaryCm: 90 },
        { id: 'sc_15_115', label: '15 × 115 см (дошкольнику)', multiplier: 0.44, primaryCm: 15, secondaryCm: 115, isDefault: true },
        { id: 'sc_17_135', label: '17 × 135 см (школьнику)', multiplier: 0.58, primaryCm: 17, secondaryCm: 135 },
      ],
    },
  },
  shawl: {
    sizeFieldLabel: 'Размах крыла шали',
    primaryLabel: 'Размах крыла, см',
    primaryMin: 60,
    primaryMax: 280,
    secondaryLabel: 'Высота по центру, см',
    secondaryMin: 25,
    secondaryMax: 130,
    presets: {
      adult: [
        { id: 'sh_130', label: '130 × 55 см (бактус)', multiplier: 0.6, primaryCm: 130, secondaryCm: 55 },
        { id: 'sh_170', label: '170 × 75 см (средняя)', multiplier: 1.0, primaryCm: 170, secondaryCm: 75, isDefault: true },
        { id: 'sh_210', label: '210 × 95 см (большая)', multiplier: 1.56, primaryCm: 210, secondaryCm: 95 },
      ],
      child: [
        { id: 'ch_sh_95', label: '95 × 40 см (маленькая)', multiplier: 0.32, primaryCm: 95, secondaryCm: 40 },
        { id: 'ch_sh_115', label: '115 × 50 см (средняя)', multiplier: 0.46, primaryCm: 115, secondaryCm: 50, isDefault: true },
        { id: 'ch_sh_130', label: '130 × 55 см (подростковая)', multiplier: 0.6, primaryCm: 130, secondaryCm: 55 },
      ],
    },
  },
  blanket: {
    sizeFieldLabel: 'Размер пледа (ширина × длина)',
    primaryLabel: 'Ширина пледа, см',
    primaryMin: 40,
    primaryMax: 280,
    secondaryLabel: 'Длина пледа, см',
    secondaryMin: 50,
    secondaryMax: 300,
    presets: {
      adult: [
        { id: 'bl_130_170', label: '130 × 170 см (на кресло)', multiplier: 0.74, primaryCm: 130, secondaryCm: 170 },
        { id: 'bl_150_200', label: '150 × 200 см (полуторный)', multiplier: 1.0, primaryCm: 150, secondaryCm: 200, isDefault: true },
        { id: 'bl_180_200', label: '180 × 200 см (на диван)', multiplier: 1.2, primaryCm: 180, secondaryCm: 200 },
        { id: 'bl_200_220', label: '200 × 220 см (двуспальный)', multiplier: 1.46, primaryCm: 200, secondaryCm: 220 },
      ],
      child: [
        { id: 'ch_bl_75_100', label: '75 × 100 см (в коляску)', multiplier: 0.28, primaryCm: 75, secondaryCm: 100 },
        { id: 'ch_bl_90_120', label: '90 × 120 см (в кроватку)', multiplier: 0.38, primaryCm: 90, secondaryCm: 120, isDefault: true },
        { id: 'ch_bl_110_140', label: '110 × 140 см (подростковый)', multiplier: 0.52, primaryCm: 110, secondaryCm: 140 },
      ],
    },
  },
};

/** Возвращает средний (стандартный) размер для заданного изделия и возрастной группы */
export function getDefaultSizePreset(type: ProjectType, ageGroup: AgeGroup): SizePreset {
  const list = PROJECT_SIZING[type].presets[ageGroup];
  return list.find((p) => p.isDefault) ?? list[Math.floor(list.length / 2)] ?? list[0];
}

/** Расчёт расхода пряжи с учётом конкретного пресета размера и ручных замеров в см */
export interface CombinedYarnInfo {
  strands: number;
  effectiveMetersPer100g: number;
  matchedWeight: YarnWeight;
  matchedInfo: YarnWeightInfo;
  effectiveFactor: number;
}

/** Настройка второй пряжи при вязании в несколько разных нитей */
export interface SecondYarnConfig {
  weight: YarnWeight;
  metersPer100g: number;
  strands: number;
}

/** Разбивка расхода для одного вида пряжи */
export interface YarnBreakdown {
  strands: number;
  weight: YarnWeight;
  metersPer100g: number;
  grams: number;
  meters: number;
  skeins50g: number;
  skeins100g: number;
}

const SORTED_YARN_ENTRIES = (Object.entries(YARN_WEIGHTS) as Array<[YarnWeight, YarnWeightInfo]>).sort(
  (a, b) => b[1].metersPer100g - a[1].metersPer100g
);

/** Определяет ближайшую стандартную категорию толщины пряжи (CYC 0–7 + Aran) по метражу на 100 г */
export function detectYarnWeightByMeters(metersPer100g: number): YarnWeight {
  const safeMeters = Math.max(10, Math.min(2500, metersPer100g));
  let matchedEntry = SORTED_YARN_ENTRIES[0];
  let bestDist = Infinity;
  for (const entry of SORTED_YARN_ENTRIES) {
    const dist = Math.abs(Math.log(entry[1].metersPer100g / safeMeters));
    if (dist < bestDist) {
      bestDist = dist;
      matchedEntry = entry;
    }
  }
  return matchedEntry[0];
}

/** Подбирает ближайшую категорию толщины и плавный коэффициент расхода по эффективному метражу на 100 г */
function resolveCombinedYarnFromMeters(
  effectiveMetersPer100g: number,
  strands: number,
  fallbackFactor?: number
): CombinedYarnInfo {
  const safeMeters = Math.max(1, Math.round(effectiveMetersPer100g));
  const matchedWeight = detectYarnWeightByMeters(safeMeters);
  const matchedInfo = YARN_WEIGHTS[matchedWeight];

  let effectiveFactor = fallbackFactor ?? matchedInfo.factor;
  if (fallbackFactor === undefined) {
    const thinnest = SORTED_YARN_ENTRIES[0][1];
    const thickest = SORTED_YARN_ENTRIES[SORTED_YARN_ENTRIES.length - 1][1];
    if (safeMeters >= thinnest.metersPer100g) {
      effectiveFactor = thinnest.factor;
    } else if (safeMeters <= thickest.metersPer100g) {
      const extraSteps = Math.log(thickest.metersPer100g / safeMeters);
      effectiveFactor = Math.min(2.6, thickest.factor + extraSteps * 0.25);
    } else {
      for (let i = 0; i < SORTED_YARN_ENTRIES.length - 1; i++) {
        const upper = SORTED_YARN_ENTRIES[i][1];
        const lower = SORTED_YARN_ENTRIES[i + 1][1];
        if (safeMeters <= upper.metersPer100g && safeMeters >= lower.metersPer100g) {
          const t =
            Math.log(upper.metersPer100g / safeMeters) /
            Math.log(upper.metersPer100g / lower.metersPer100g);
          effectiveFactor = upper.factor + t * (lower.factor - upper.factor);
          break;
        }
      }
    }
  }

  return {
    strands,
    effectiveMetersPer100g: safeMeters,
    matchedWeight,
    matchedInfo,
    effectiveFactor,
  };
}

/** Рассчитывает эквивалентную толщину, коэффициент расхода и ближайшую категорию при вязании в N одинаковых нитей */
export function getCombinedYarnInfo(
  weight: YarnWeight,
  strands: number,
  metersPer100gOverride?: number
): CombinedYarnInfo {
  const safeStrands = Math.min(8, Math.max(1, Math.round(strands)));
  const single = YARN_WEIGHTS[weight];
  const baseMeters = Number.isFinite(metersPer100gOverride)
    ? Math.min(2500, Math.max(10, metersPer100gOverride as number))
    : single.metersPer100g;
  const hasCustomMeters =
    Number.isFinite(metersPer100gOverride) &&
    Math.abs((metersPer100gOverride as number) - single.metersPer100g) > 0.5;
  return resolveCombinedYarnFromMeters(
    baseMeters / safeStrands,
    safeStrands,
    safeStrands === 1 && !hasCustomMeters ? single.factor : undefined
  );
}

/** Расчёт расхода пряжи с учётом размера, ручных замеров, числа нитей (1–8), точного метража и второй пряжи */
export function estimateYarnDetailed(
  type: ProjectType,
  preset: SizePreset,
  needleSize: number,
  weight: YarnWeight,
  primaryCm?: number,
  secondaryCm?: number,
  strands = 1,
  secondYarn?: SecondYarnConfig,
  primaryMetersPer100g?: number
): {
  grams: number;
  meters: number;
  skeins50g: number;
  skeins100g: number;
  strands: number;
  workingMeters: number;
  gramsPerStrand: number;
  metersPerStrand: number;
  skeins50gPerStrand: number;
  skeins100gPerStrand: number;
  isMixed: boolean;
  primaryBreakdown: YarnBreakdown;
  secondaryBreakdown: YarnBreakdown | null;
  combinedYarn: CombinedYarnInfo;
} {
  const base = PROJECT_TYPES[type];
  const config = PROJECT_SIZING[type];
  const yarnInfo = YARN_WEIGHTS[weight];
  const meters1Per100g = Number.isFinite(primaryMetersPer100g)
    ? Math.min(2500, Math.max(10, primaryMetersPer100g as number))
    : yarnInfo.metersPer100g;
  const safeTotalStrands = Math.min(8, Math.max(1, Math.round(strands)));
  const isMixed = Boolean(secondYarn && safeTotalStrands >= 2);

  let strands1 = safeTotalStrands;
  let strands2 = 0;
  let meters2Per100g = meters1Per100g;
  let combinedYarn: CombinedYarnInfo;

  if (isMixed && secondYarn) {
    strands2 = Math.min(safeTotalStrands - 1, Math.max(1, Math.round(secondYarn.strands)));
    strands1 = safeTotalStrands - strands2;
    const fallbackM2 = YARN_WEIGHTS[secondYarn.weight].metersPer100g;
    meters2Per100g = Number.isFinite(secondYarn.metersPer100g)
      ? Math.min(2500, Math.max(10, secondYarn.metersPer100g))
      : fallbackM2;
    const gPer100mTotal = strands1 / meters1Per100g + strands2 / meters2Per100g;
    const effMeters = 1 / gPer100mTotal;
    combinedYarn = resolveCombinedYarnFromMeters(effMeters, safeTotalStrands);
  } else {
    combinedYarn = getCombinedYarnInfo(weight, safeTotalStrands, meters1Per100g);
  }

  const safePrimary = Math.min(
    config.primaryMax,
    Math.max(config.primaryMin, Number.isFinite(primaryCm) ? (primaryCm as number) : preset.primaryCm)
  );
  const safeSecondary = Math.min(
    config.secondaryMax,
    Math.max(config.secondaryMin, Number.isFinite(secondaryCm) ? (secondaryCm as number) : preset.secondaryCm)
  );

  const areaRatio =
    preset.primaryCm > 0 && preset.secondaryCm > 0
      ? (safePrimary * safeSecondary) / (preset.primaryCm * preset.secondaryCm)
      : 1;
  const clampedAreaRatio = Math.min(4, Math.max(0.25, areaRatio));

  const needleMul = 0.88 + Math.min(Math.max(needleSize, 1.5), 15) * 0.03;
  const rawGrams = base.baseGrams * preset.multiplier * clampedAreaRatio * combinedYarn.effectiveFactor * needleMul;
  const grams = Math.max(10, Math.round(rawGrams / 5) * 5);
  const workingMeters = Math.max(
    10,
    Math.round(((grams / 100) * combinedYarn.effectiveMetersPer100g) / 10) * 10
  );

  if (isMixed && secondYarn) {
    const rate1 = strands1 / meters1Per100g;
    const rate2 = strands2 / meters2Per100g;
    const share1 = rate1 / (rate1 + rate2);
    const grams1 = Math.max(5, Math.round((grams * share1) / 5) * 5);
    const grams2 = Math.max(5, grams - grams1);
    const meters1 = Math.max(10, Math.round((workingMeters * strands1) / 10) * 10);
    const meters2 = Math.max(10, Math.round((workingMeters * strands2) / 10) * 10);
    const totalMeters = meters1 + meters2;

    const primaryBreakdown: YarnBreakdown = {
      strands: strands1,
      weight,
      metersPer100g: Math.round(meters1Per100g),
      grams: grams1,
      meters: meters1,
      skeins50g: Math.max(1, Math.ceil(grams1 / 50)),
      skeins100g: Math.max(1, Math.ceil(grams1 / 100)),
    };
    const secondaryBreakdown: YarnBreakdown = {
      strands: strands2,
      weight: secondYarn.weight,
      metersPer100g: Math.round(meters2Per100g),
      grams: grams2,
      meters: meters2,
      skeins50g: Math.max(1, Math.ceil(grams2 / 50)),
      skeins100g: Math.max(1, Math.ceil(grams2 / 100)),
    };

    return {
      grams: grams1 + grams2,
      meters: totalMeters,
      skeins50g: primaryBreakdown.skeins50g + secondaryBreakdown.skeins50g,
      skeins100g: primaryBreakdown.skeins100g + secondaryBreakdown.skeins100g,
      strands: safeTotalStrands,
      workingMeters,
      gramsPerStrand: Math.max(5, Math.round((grams1 + grams2) / safeTotalStrands / 5) * 5),
      metersPerStrand: workingMeters,
      skeins50gPerStrand: Math.max(1, Math.ceil(grams1 / strands1 / 50)),
      skeins100gPerStrand: Math.max(1, Math.ceil(grams1 / strands1 / 100)),
      isMixed: true,
      primaryBreakdown,
      secondaryBreakdown,
      combinedYarn,
    };
  }

  const meters = Math.max(10, Math.round(((grams / 100) * meters1Per100g) / 10) * 10);
  const gramsPerStrand = Math.max(5, Math.round(grams / safeTotalStrands / 5) * 5);
  const metersPerStrand = Math.max(10, Math.round(meters / safeTotalStrands / 10) * 10);

  return {
    grams,
    meters,
    skeins50g: Math.max(1, Math.ceil(grams / 50)),
    skeins100g: Math.max(1, Math.ceil(grams / 100)),
    strands: safeTotalStrands,
    workingMeters,
    gramsPerStrand,
    metersPerStrand,
    skeins50gPerStrand: Math.max(1, Math.ceil(gramsPerStrand / 50)),
    skeins100gPerStrand: Math.max(1, Math.ceil(gramsPerStrand / 100)),
    isMixed: false,
    primaryBreakdown: {
      strands: safeTotalStrands,
      weight,
      metersPer100g: Math.round(meters1Per100g),
      grams,
      meters,
      skeins50g: Math.max(1, Math.ceil(grams / 50)),
      skeins100g: Math.max(1, Math.ceil(grams / 100)),
    },
    secondaryBreakdown: null,
    combinedYarn,
  };
}

export function estimateYarn(
  type: ProjectType,
  size: GarmentSize,
  needleSize: number,
  weight: YarnWeight
): { grams: number; meters: number; skeins50g: number; skeins100g: number } {
  const base = PROJECT_TYPES[type];
  const sizeMul = GARMENT_SIZES[size].multiplier;
  const yarnInfo = YARN_WEIGHTS[weight];
  // Adjust slightly for needle gauge looseness relative to 4mm reference
  const needleMul = 0.88 + Math.min(Math.max(needleSize, 1.5), 15) * 0.03;
  const isFixedSizeAccessory = type === 'socks' || type === 'hat' || type === 'gloves';
  const effectiveSizeMul = isFixedSizeAccessory ? 0.88 + sizeMul * 0.14 : sizeMul;

  const grams = Math.round((base.baseGrams * effectiveSizeMul * yarnInfo.factor * needleMul) / 5) * 5;
  const meters = Math.round((grams / 100) * yarnInfo.metersPer100g / 10) * 10;
  return {
    grams,
    meters,
    skeins50g: Math.max(1, Math.ceil(grams / 50)),
    skeins100g: Math.max(1, Math.ceil(grams / 100)),
  };
}

export interface QuestTemplate {
  id: string;
  title: string;
  description: string;
  target: number;
  rewardCoins: number;
  kind: QuestKind;
  difficulty: QuestDifficulty;
  period: QuestPeriod;
}

export const QUEST_DIFFICULTY_META: Record<
  QuestDifficulty,
  { label: string; periodLabel: string; rewardCoins: number; cadenceHint: string }
> = {
  easy: {
    label: 'Лёгкое',
    periodLabel: 'Ежедневное',
    rewardCoins: 3,
    cadenceHint: 'Обновляется каждый день',
  },
  medium: {
    label: 'Среднее',
    periodLabel: 'Ежедневное',
    rewardCoins: 5,
    cadenceHint: 'Обновляется каждый день',
  },
  weekly: {
    label: 'Недельное',
    periodLabel: 'Еженедельное',
    rewardCoins: 15,
    cadenceHint: 'С понедельника по воскресенье',
  },
};

export const EASY_DAILY_QUESTS: QuestTemplate[] = [
  {
    id: 'rows_12',
    title: 'Первые 12 рядов дня',
    description: 'Свяжите 12 рядов в любом проекте.',
    target: 12,
    rewardCoins: 3,
    kind: 'rows',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'rows_20',
    title: 'Спокойные 20 рядов',
    description: 'Свяжите 20 рядов в удобном ритме.',
    target: 20,
    rewardCoins: 3,
    kind: 'rows',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'timer_15',
    title: '15 минут с питомцем',
    description: 'Провяжите 15 минут с включённым таймером.',
    target: 15,
    rewardCoins: 3,
    kind: 'minutes',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'timer_10',
    title: 'Короткий привал: 10 минут',
    description: 'Проведите хотя бы 10 минут за спицами по таймеру.',
    target: 10,
    rewardCoins: 3,
    kind: 'minutes',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'take_break',
    title: 'Разминка для рук и плеч',
    description: 'Сделайте паузу-разминку во время сессии с питомцем.',
    target: 1,
    rewardCoins: 3,
    kind: 'break',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'section_step',
    title: 'Новая секция узора',
    description: 'Отметьте +1 секцию или шаг узора на счётчике.',
    target: 1,
    rewardCoins: 3,
    kind: 'section',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'add_note',
    title: 'Заметка о процессе',
    description: 'Добавьте или обновите заметку о проекте.',
    target: 1,
    rewardCoins: 3,
    kind: 'note',
    difficulty: 'easy',
    period: 'daily',
  },
  {
    id: 'add_reminder',
    title: 'Маяк на ряд',
    description: 'Поставьте напоминание на нужный ряд.',
    target: 1,
    rewardCoins: 3,
    kind: 'reminder',
    difficulty: 'easy',
    period: 'daily',
  },
];

export const MEDIUM_DAILY_QUESTS: QuestTemplate[] = [
  {
    id: 'med_rows_45',
    title: 'Уверенный темп: 45 рядов',
    description: 'Свяжите 45 рядов за сегодня.',
    target: 45,
    rewardCoins: 5,
    kind: 'rows',
    difficulty: 'medium',
    period: 'daily',
  },
  {
    id: 'med_rows_65',
    title: 'Большой рывок: 65 рядов',
    description: 'Свяжите 65 рядов в одном или нескольких проектах.',
    target: 65,
    rewardCoins: 5,
    kind: 'rows',
    difficulty: 'medium',
    period: 'daily',
  },
  {
    id: 'med_timer_30',
    title: 'Полчаса полного дзена',
    description: 'Проведите 30 минут с включённым таймером вязания.',
    target: 30,
    rewardCoins: 5,
    kind: 'minutes',
    difficulty: 'medium',
    period: 'daily',
  },
  {
    id: 'med_timer_45',
    title: 'Тёплый вечер: 45 минут',
    description: 'Накопите 45 минут вязания по таймеру за день.',
    target: 45,
    rewardCoins: 5,
    kind: 'minutes',
    difficulty: 'medium',
    period: 'daily',
  },
  {
    id: 'med_streak_2',
    title: 'Два дня подряд',
    description: 'Поддержите серию активности минимум 2 дня подряд.',
    target: 2,
    rewardCoins: 5,
    kind: 'streak_days',
    difficulty: 'medium',
    period: 'daily',
  },
  {
    id: 'med_sections_3',
    title: 'Три шага по схеме',
    description: 'Отметьте 3 секции или раппорта узора за день.',
    target: 3,
    rewardCoins: 5,
    kind: 'section',
    difficulty: 'medium',
    period: 'daily',
  },
];

export const WEEKLY_QUESTS: QuestTemplate[] = [
  {
    id: 'week_rows_200',
    title: 'Марафон недели: 200 рядов',
    description: 'Свяжите 200 рядов за текущую неделю.',
    target: 200,
    rewardCoins: 15,
    kind: 'rows',
    difficulty: 'weekly',
    period: 'weekly',
  },
  {
    id: 'week_rows_300',
    title: 'Большое полотно: 300 рядов',
    description: 'Продвиньтесь на 300 рядов в течение недели.',
    target: 300,
    rewardCoins: 15,
    kind: 'rows',
    difficulty: 'weekly',
    period: 'weekly',
  },
  {
    id: 'week_timer_180',
    title: 'Три часа уюта',
    description: 'Навяжите 180 минут с таймером за календарную неделю.',
    target: 180,
    rewardCoins: 15,
    kind: 'minutes',
    difficulty: 'weekly',
    period: 'weekly',
  },
  {
    id: 'week_days_5',
    title: 'Пять дней со спицами',
    description: 'Провяжите хотя бы немного в 5 разных дней этой недели.',
    target: 5,
    rewardCoins: 15,
    kind: 'weekly_active_days',
    difficulty: 'weekly',
    period: 'weekly',
  },
  {
    id: 'week_streak_4',
    title: 'Привычка недели: 4 дня подряд',
    description: 'Соберите серию из 4 активных дней подряд.',
    target: 4,
    rewardCoins: 15,
    kind: 'streak_days',
    difficulty: 'weekly',
    period: 'weekly',
  },
  {
    id: 'week_sections_10',
    title: 'Недельная коллекция секций',
    description: 'Продвиньтесь на 10 секций узора за неделю.',
    target: 10,
    rewardCoins: 15,
    kind: 'section',
    difficulty: 'weekly',
    period: 'weekly',
  },
];

export const ALL_QUEST_TEMPLATES: QuestTemplate[] = [
  ...EASY_DAILY_QUESTS,
  ...MEDIUM_DAILY_QUESTS,
  ...WEEKLY_QUESTS,
];

export const DAILY_CHALLENGE_POOL = EASY_DAILY_QUESTS;

export const BUILTIN_PATTERN_ID = 'builtin-cable-chart';
