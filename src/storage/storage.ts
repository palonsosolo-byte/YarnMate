import {
  EASY_DAILY_QUESTS,
  EGG_TAPS_REQUIRED,
  getPetLevelInfo,
  LEGENDARY_PET_REQUIRED_LEVEL,
  MEDIUM_DAILY_QUESTS,
  PET_CATALOG,
  QuestTemplate,
  STARTER_PET_SPECIES,
  WEEKLY_QUESTS,
} from '../data/catalog';
import {
  DEFAULT_ACCENT_THEME,
  DEFAULT_CUSTOM_ACCENT_HEX,
  normalizeHex,
} from '../data/themes';
import {
  AccentThemeId,
  AppState,
  ChartCell,
  CustomChart,
  DailyChallengeRecord,
  QuestRecord,
  QuestSlotsState,
  YarnStashItem,
} from '../types/knitpet';

const VALID_ACCENT_THEMES: Set<AccentThemeId> = new Set([
  'sage_classic',
  'mint_sweater',
  'cashmere_beige',
  'dark_chocolate',
  'lavender_blanket',
  'nordic_denim',
  'warm_terracotta',
  'custom',
]);

export const STORAGE_KEY = 'knitpet_state_v1';

export function getProfileStateKey(profileId: string): string {
  return `knitpet_state_profile_v1:${profileId}`;
}

export function loadProfileState(profileId: string): AppState {
  try {
    const raw = localStorage.getItem(getProfileStateKey(profileId));
    if (!raw) return createResetState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.projects)) return createResetState();
    return normalizeLoadedAppState(parsed, createResetState());
  } catch {
    return createResetState();
  }
}

export function saveProfileState(profileId: string, state: AppState): void {
  try {
    localStorage.setItem(getProfileStateKey(profileId), JSON.stringify(state));
  } catch {
    // Storage quota exceeded — ignore gracefully
  }
}

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysSince(epochMs: number): number {
  const diff = Date.now() - epochMs;
  return Math.max(0, diff / (1000 * 60 * 60 * 24));
}

export function isPetDrowsy(lastKnitAt: number): boolean {
  return getDaysSince(lastKnitAt) > 3;
}

export function createSampleYarnStash(): YarnStashItem[] {
  const now = Date.now();
  return [
    {
      id: 'yarn-1',
      brand: 'Drops Merino Extra Fine',
      colorName: 'Шалфейный (43)',
      colorHex: '#6F9986',
      composition: '100% мериносовая шерсть',
      weight: 'dk',
      dyeLot: '4821',
      skeinsTotal: 8,
      skeinsUsed: 2,
      gramsPerSkein: 50,
      metersPerSkein: 105,
      location: 'Верхняя полка комода',
      notes: 'Мягкая, хорошо держит косы и резинку.',
      createdAt: now - 86400000 * 10,
    },
    {
      id: 'yarn-2',
      brand: 'Alize Superwash Artisan',
      colorName: 'Тёплый янтарь (56)',
      colorHex: '#D3984B',
      composition: '75% шерсть, 25% полиамид',
      weight: 'fingering',
      dyeLot: '1093',
      skeinsTotal: 3,
      skeinsUsed: 1,
      gramsPerSkein: 100,
      metersPerSkein: 420,
      location: 'Корзина у кресла',
      notes: 'Идеально для уютных зимних носков.',
      createdAt: now - 86400000 * 5,
    },
    {
      id: 'yarn-3',
      brand: 'Lana Grossa Cool Wool',
      colorName: 'Пыльная роза (118)',
      colorHex: '#D48C9E',
      composition: '100% шерсть мерино',
      weight: 'dk',
      dyeLot: '774',
      skeinsTotal: 5,
      skeinsUsed: 0,
      gramsPerSkein: 50,
      metersPerSkein: 160,
      location: 'Коробка в шкафу',
      notes: 'Оставлена на шаль или весеннюю шапку.',
      createdAt: now - 86400000 * 2,
    },
  ];
}

export function calculateStreak(
  dailyRowsMap: Record<string, number>,
  dailyMinutesMap: Record<string, number>
): number {
  let streak = 0;
  const cursor = new Date();
  const todayKey = formatDateKey(cursor);
  const todayActive = (dailyRowsMap[todayKey] ?? 0) > 0 || (dailyMinutesMap[todayKey] ?? 0) > 0;
  if (!todayActive) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 366; i++) {
    const key = formatDateKey(cursor);
    const active = (dailyRowsMap[key] ?? 0) > 0 || (dailyMinutesMap[key] ?? 0) > 0;
    if (active) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getWeekStart(date: Date = new Date()): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayOffset = (copy.getDay() + 6) % 7; // Monday = 0, Sunday = 6
  copy.setDate(copy.getDate() - dayOffset);
  return copy;
}

export function getWeekKey(date: Date = new Date()): string {
  return formatDateKey(getWeekStart(date));
}

export function getWeekDateKeys(date: Date = new Date()): string[] {
  const start = getWeekStart(date);
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    keys.push(formatDateKey(d));
  }
  return keys;
}

export function countWeeklyActiveDays(
  dailyRowsMap: Record<string, number>,
  dailyMinutesMap: Record<string, number>,
  date: Date = new Date()
): number {
  return getWeekDateKeys(date).filter(
    (k) => (dailyRowsMap[k] ?? 0) > 0 || (dailyMinutesMap[k] ?? 0) > 0
  ).length;
}

export function sumWeeklyMetric(
  map: Record<string, number>,
  date: Date = new Date()
): number {
  return getWeekDateKeys(date).reduce((sum, k) => sum + (map[k] ?? 0), 0);
}

function hashString(input: string): number {
  let acc = 0;
  for (let i = 0; i < input.length; i++) {
    acc = (acc * 31 + input.charCodeAt(i)) >>> 0;
  }
  return acc;
}

export function pickQuestFromPool(
  pool: QuestTemplate[],
  periodKey: string,
  salt: string
): QuestRecord {
  const idx = hashString(`${periodKey}:${salt}`) % pool.length;
  const item = pool[idx];
  return {
    periodKey,
    period: item.period,
    difficulty: item.difficulty,
    challengeId: item.id,
    title: item.title,
    description: item.description,
    target: item.target,
    progress: 0,
    rewardCoins: item.rewardCoins,
    completed: false,
    claimed: false,
    kind: item.kind,
  };
}

export function questToLegacyDailyChallenge(quest: QuestRecord): DailyChallengeRecord {
  return {
    date: quest.periodKey,
    challengeId: quest.challengeId,
    title: quest.title,
    description: quest.description,
    target: quest.target,
    progress: quest.progress,
    rewardCoins: quest.rewardCoins,
    completed: quest.completed,
    claimed: quest.claimed,
    kind: quest.kind,
  };
}

export function pickDailyChallenge(dateKey: string): DailyChallengeRecord {
  return questToLegacyDailyChallenge(pickQuestFromPool(EASY_DAILY_QUESTS, dateKey, 'easy'));
}

export function pickQuestSlots(date: Date = new Date()): QuestSlotsState {
  const todayKey = formatDateKey(date);
  const weekKey = getWeekKey(date);
  return {
    easyDaily: pickQuestFromPool(EASY_DAILY_QUESTS, todayKey, 'easy'),
    mediumDaily: pickQuestFromPool(MEDIUM_DAILY_QUESTS, todayKey, 'medium'),
    weekly: pickQuestFromPool(WEEKLY_QUESTS, weekKey, 'weekly'),
  };
}

export function syncQuestRecordWithActivity(
  quest: QuestRecord,
  dailyRowsMap: Record<string, number>,
  dailyMinutesMap: Record<string, number>,
  now: Date = new Date()
): QuestRecord {
  const todayKey = formatDateKey(now);
  let computed = quest.progress;

  if (quest.kind === 'streak_days') {
    computed = Math.max(computed, calculateStreak(dailyRowsMap, dailyMinutesMap));
  } else if (quest.kind === 'weekly_active_days') {
    computed = Math.max(computed, countWeeklyActiveDays(dailyRowsMap, dailyMinutesMap, now));
  } else if (quest.period === 'daily') {
    if (quest.kind === 'rows') {
      computed = Math.max(computed, dailyRowsMap[todayKey] ?? 0);
    } else if (quest.kind === 'minutes') {
      computed = Math.max(computed, dailyMinutesMap[todayKey] ?? 0);
    }
  } else if (quest.period === 'weekly') {
    if (quest.kind === 'rows') {
      computed = Math.max(computed, sumWeeklyMetric(dailyRowsMap, now));
    } else if (quest.kind === 'minutes') {
      computed = Math.max(computed, sumWeeklyMetric(dailyMinutesMap, now));
    }
  }

  const completed = quest.completed || computed >= quest.target;
  if (computed === quest.progress && completed === quest.completed) {
    return quest;
  }
  return {
    ...quest,
    progress: computed,
    completed,
  };
}

export function syncQuestSlotsWithActivity(
  quests: QuestSlotsState | undefined,
  legacyDaily: DailyChallengeRecord | undefined,
  dailyRowsMap: Record<string, number>,
  dailyMinutesMap: Record<string, number>,
  now: Date = new Date()
): QuestSlotsState {
  const todayKey = formatDateKey(now);
  const weekKey = getWeekKey(now);
  const fresh = pickQuestSlots(now);

  let easyDaily =
    quests?.easyDaily && quests.easyDaily.periodKey === todayKey
      ? quests.easyDaily
      : legacyDaily && legacyDaily.date === todayKey
        ? {
            periodKey: todayKey,
            period: 'daily' as const,
            difficulty: 'easy' as const,
            challengeId: legacyDaily.challengeId,
            title: legacyDaily.title,
            description: legacyDaily.description,
            target: legacyDaily.target,
            progress: legacyDaily.progress,
            rewardCoins: legacyDaily.rewardCoins,
            completed: legacyDaily.completed,
            claimed: legacyDaily.claimed,
            kind: legacyDaily.kind,
          }
        : fresh.easyDaily;

  let mediumDaily =
    quests?.mediumDaily && quests.mediumDaily.periodKey === todayKey
      ? quests.mediumDaily
      : fresh.mediumDaily;

  let weekly =
    quests?.weekly && quests.weekly.periodKey === weekKey
      ? quests.weekly
      : fresh.weekly;

  easyDaily = syncQuestRecordWithActivity(easyDaily, dailyRowsMap, dailyMinutesMap, now);
  mediumDaily = syncQuestRecordWithActivity(mediumDaily, dailyRowsMap, dailyMinutesMap, now);
  weekly = syncQuestRecordWithActivity(weekly, dailyRowsMap, dailyMinutesMap, now);

  return { easyDaily, mediumDaily, weekly };
}

export function createSampleCustomChart(projectId: string | null): CustomChart {
  const width = 12;
  const height = 12;
  const bg = '#F7F6F3';
  const sage = '#2D6A56';
  const amber = '#B87A2D';
  const cells: ChartCell[] = [];

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const cx = Math.abs(c - 5.5);
      const cy = Math.abs(r - 5.5);
      const dist = cx + cy;
      let color = bg;
      let symbol: ChartCell['symbol'] = 'none';
      if (Math.abs(dist - 4.5) < 0.7 || Math.abs(dist - 1.5) < 0.7) {
        color = sage;
        symbol = 'knit';
      } else if (dist < 0.8 || (r === 0 && (c === 0 || c === 11)) || (r === 11 && (c === 0 || c === 11))) {
        color = amber;
        symbol = 'purl';
      }
      cells.push({ color, symbol });
    }
  }

  return {
    id: 'chart-sample-diamond',
    projectId,
    name: 'Жаккардовый ромб',
    width,
    height,
    cells,
    updatedAt: Date.now(),
  };
}

export function createInitialState(): AppState {
  const today = new Date();
  const todayKey = formatDateKey(today);
  const d1 = new Date(today);
  d1.setDate(today.getDate() - 1);
  const d2 = new Date(today);
  d2.setDate(today.getDate() - 2);
  const d3 = new Date(today);
  d3.setDate(today.getDate() - 4);
  const d5 = new Date(today);
  d5.setDate(today.getDate() - 6);
  const d8 = new Date(today);
  d8.setDate(today.getDate() - 10);

  const starterRows = 92;
  const starterProjectId = 'proj-starter-sweater';
  const finishedProjectId = 'proj-starter-scarf';

  const dailyRowsMap: Record<string, number> = {
    [formatDateKey(d8)]: 18,
    [formatDateKey(d5)]: 26,
    [formatDateKey(d3)]: 14,
    [formatDateKey(d2)]: 16,
    [formatDateKey(d1)]: 18,
  };
  const dailyMinutesMap: Record<string, number> = {
    [formatDateKey(d8)]: 32,
    [formatDateKey(d5)]: 48,
    [formatDateKey(d3)]: 25,
    [formatDateKey(d2)]: 30,
    [formatDateKey(d1)]: 35,
  };

  const levelInfo = getPetLevelInfo(starterRows);

  return {
    version: 2,
    activeProjectId: starterProjectId,
    projects: [
      {
        id: starterProjectId,
        name: 'Свитер с косами «Северный лес»',
        type: 'sweater',
        status: 'active',
        startDate: formatDateKey(d8),
        targetRows: 120,
        needleSize: 4.0,
        yarnBrand: 'Drops Merino Extra Fine',
        yarnColor: 'Шалфейный (43)',
        stashItemId: 'yarn-1',
        plannedSkeins: 6,
        estimatedGrams: 550,
        estimatedMeters: 1150,
        actualGrams: 180,
        actualMeters: 378,
        notes:
          '**Плотность:** 21 п. × 28 р. = 10 см\n- Резинка 2×2: 14 рядов\n- На 48-м ряду проверить длину до пройм\n- *Нить мягкая, не затягивать перекрещения*',
        rows: 34,
        sections: 3,
        repeats: 5,
        sectionLabel: 'Секция косы',
        repeatLabel: 'Повтор раппорта',
        cycleRule: {
          enabled: true,
          rowsPerRepeat: 8,
          repeatsPerSection: 0,
        },
        story: {
          recipient: 'Для себя',
          occasion: 'Зимние прогулки',
          soundtrack: 'Скандинавский фолк',
          memory: '',
        },
        reminders: [
          {
            id: 'rem-40',
            targetRow: 40,
            message: 'Ряд 40 — подготовить маркеры для проймы',
            triggered: false,
          },
          {
            id: 'rem-47',
            targetRow: 47,
            message: 'Ряд 47 — начать убавки на горловину',
            triggered: false,
          },
        ],
        photoIds: [],
        startPetLevel: 2,
        wallFrameId: 'classic',
        pdfIds: [],
        createdAt: d8.getTime(),
      },
      {
        id: finishedProjectId,
        name: 'Шарф платочной вязкой',
        type: 'scarf',
        status: 'done',
        startDate: formatDateKey(d8),
        finishedDate: formatDateKey(d2),
        targetRows: 58,
        needleSize: 4.5,
        yarnBrand: 'Alize Lana Gold',
        yarnColor: 'Овсянка (152)',
        estimatedGrams: 220,
        estimatedMeters: 520,
        actualGrams: 200,
        actualMeters: 480,
        notes: 'Лёгкий базовый шарф в подарок. Кромку вязала аккуратным шнуром.',
        rows: 58,
        sections: 2,
        repeats: 8,
        sectionLabel: 'Полоса',
        repeatLabel: 'Повтор',
        story: {
          recipient: 'Для мамы',
          occasion: 'К первому снегу',
          soundtrack: 'Уютный джаз и шум дождя',
          memory: 'Связался на одном дыхании с горячим травяным чаем.',
        },
        reminders: [],
        photoIds: [],
        startPetLevel: 1,
        endPetLevel: levelInfo.level,
        wallFrameId: 'botanical',
        pdfIds: [],
        createdAt: d8.getTime() - 86400000 * 4,
      },
    ],
    sessions: [
      {
        id: 'sess-1',
        projectId: starterProjectId,
        projectName: 'Свитер с косами «Северный лес»',
        startedAt: d1.getTime() - 35 * 60 * 1000,
        endedAt: d1.getTime(),
        durationMs: 35 * 60 * 1000,
        rowsAdded: 18,
        yarnCoinsEarned: 3,
        note: 'Связала центральную косу',
      },
      {
        id: 'sess-2',
        projectId: finishedProjectId,
        projectName: 'Шарф платочной вязкой',
        startedAt: d2.getTime() - 30 * 60 * 1000,
        endedAt: d2.getTime(),
        durationMs: 30 * 60 * 1000,
        rowsAdded: 16,
        yarnCoinsEarned: 3,
        note: 'Закрыла петли и заправила кончики',
      },
      {
        id: 'sess-3',
        projectId: finishedProjectId,
        projectName: 'Шарф платочной вязкой',
        startedAt: d5.getTime() - 48 * 60 * 1000,
        endedAt: d5.getTime(),
        durationMs: 48 * 60 * 1000,
        rowsAdded: 24,
        yarnCoinsEarned: 4,
        note: 'Спокойный вечер под фильм',
      },
    ],
    pet: {
      species: 'kitten',
      name: 'Тёплая Лапка',
      hasChosenStarter: false,
      eggTaps: 0,
      legendaryUnlocked: false,
      unlockedSpecies: [],
      unlockedFrames: ['classic', 'botanical', 'pixar_yarn'],
      activeFrame: 'pixar_yarn',
      lastKnitAt: d1.getTime(),
    },
    yarnGame: {
      date: todayKey,
      bonusCoinsToday: 0,
      bestScore: 0,
    },
    yarnCoins: 18,
    totalRowsAllTime: starterRows,
    totalSecondsAllTime: 170 * 60,
    dailyRowsMap,
    dailyMinutesMap,
    rowsAwardedCoinRemainder: 92,
    secondsAwardedCoinRemainder: 0,
    timer: {
      isRunning: false,
      startedAt: null,
      accumulatedMs: 0,
      projectId: starterProjectId,
      sessionRowsStart: 34,
      breakIntervalMin: 45,
      nextBreakAtMs: 45 * 60 * 1000,
      skippedBreaksStreak: 0,
      turtleMode: false,
    },
    dailyChallenge: questToLegacyDailyChallenge(
      syncQuestSlotsWithActivity(undefined, undefined, dailyRowsMap, dailyMinutesMap, today).easyDaily
    ),
    quests: syncQuestSlotsWithActivity(undefined, undefined, dailyRowsMap, dailyMinutesMap, today),
    pdfMetas: [],
    customCharts: [createSampleCustomChart(starterProjectId)],
    yarnStash: createSampleYarnStash(),
    activePatternId: null,
    hapticsEnabled: true,
    notificationsEnabled: false,
    theme: 'light',
    accentTheme: DEFAULT_ACCENT_THEME,
    customAccentHex: DEFAULT_CUSTOM_ACCENT_HEX,
  };
}

export function createResetState(): AppState {
  const today = formatDateKey();
  return {
    version: 2,
    activeProjectId: null,
    projects: [],
    sessions: [],
    pet: {
      species: 'kitten',
      name: 'Тёплая Лапка',
      hasChosenStarter: false,
      eggTaps: 0,
      legendaryUnlocked: false,
      unlockedSpecies: [],
      unlockedFrames: ['classic', 'pixar_yarn'],
      activeFrame: 'pixar_yarn',
      lastKnitAt: 0,
    },
    yarnGame: {
      date: today,
      bonusCoinsToday: 0,
      bestScore: 0,
    },
    yarnCoins: 0,
    totalRowsAllTime: 0,
    totalSecondsAllTime: 0,
    dailyRowsMap: {},
    dailyMinutesMap: {},
    rowsAwardedCoinRemainder: 0,
    secondsAwardedCoinRemainder: 0,
    timer: {
      isRunning: false,
      startedAt: null,
      accumulatedMs: 0,
      projectId: null,
      sessionRowsStart: 0,
      breakIntervalMin: 45,
      nextBreakAtMs: 45 * 60 * 1000,
      skippedBreaksStreak: 0,
      turtleMode: false,
    },
    dailyChallenge: pickDailyChallenge(today),
    quests: pickQuestSlots(new Date()),
    pdfMetas: [],
    customCharts: [],
    yarnStash: [],
    activePatternId: null,
    hapticsEnabled: true,
    notificationsEnabled: false,
    theme: 'light',
    accentTheme: DEFAULT_ACCENT_THEME,
    customAccentHex: DEFAULT_CUSTOM_ACCENT_HEX,
  };
}

export function normalizeLoadedAppState(
  parsed: Partial<AppState>,
  fallback: AppState
): AppState {
  const now = new Date();
  const todayKey = formatDateKey(now);
  const mergedPet = { ...fallback.pet, ...(parsed.pet ?? {}) };
  const isHatched = Boolean(mergedPet.hasChosenStarter);
  const rawEggTaps = Number(mergedPet.eggTaps ?? 0);
  const safeEggTaps = isHatched
    ? EGG_TAPS_REQUIRED
    : Math.max(0, Math.min(EGG_TAPS_REQUIRED - 1, Number.isFinite(rawEggTaps) ? Math.round(rawEggTaps) : 0));
  const rawHatchedAt = mergedPet.hatchedAtTotalRows;
  const safeHatchedAtTotalRows =
    isHatched && typeof rawHatchedAt === 'number' && Number.isFinite(rawHatchedAt)
      ? Math.max(0, Math.round(rawHatchedAt))
      : undefined;
  const safeTotalRows = Math.max(
    0,
    Number(parsed.totalRowsAllTime ?? fallback.totalRowsAllTime) || 0
  );
  const currentPetLevel = getPetLevelInfo(
    safeTotalRows,
    isHatched,
    safeHatchedAtTotalRows
  ).level;
  const hasPaidLegendary =
    Boolean(mergedPet.legendaryUnlocked) &&
    isHatched &&
    currentPetLevel >= LEGENDARY_PET_REQUIRED_LEVEL;

  const legendaryIds = PET_CATALOG.filter((p) => p.rarity === 'legendary').map((p) => p.id);
  const unlockedSet = new Set(mergedPet.unlockedSpecies ?? []);
  if (!isHatched) {
    STARTER_PET_SPECIES.forEach((s) => unlockedSet.delete(s));
  }
  if (!hasPaidLegendary) {
    legendaryIds.forEach((id) => unlockedSet.delete(id));
  }

  let safeSpecies = mergedPet.species;
  if (isHatched) {
    if (!unlockedSet.has(safeSpecies)) {
      const nextAvailable = Array.from(unlockedSet).find(
        (id) => hasPaidLegendary || !legendaryIds.includes(id)
      );
      if (nextAvailable) {
        safeSpecies = nextAvailable;
      } else {
        safeSpecies = 'kitten';
        unlockedSet.add('kitten');
      }
    }
  } else if (legendaryIds.includes(safeSpecies)) {
    safeSpecies = 'kitten';
  }

  const unlockedFramesSet = new Set(mergedPet.unlockedFrames ?? []);
  unlockedFramesSet.add('classic');
  unlockedFramesSet.add('pixar_yarn');

  const yarnGame =
    parsed.yarnGame && typeof parsed.yarnGame.bestScore === 'number'
      ? {
          date: todayKey,
          bonusCoinsToday:
            parsed.yarnGame.date === todayKey
              ? Math.max(0, parsed.yarnGame.bonusCoinsToday || 0)
              : 0,
          bestScore: Math.max(0, parsed.yarnGame.bestScore || 0),
        }
      : { date: todayKey, bonusCoinsToday: 0, bestScore: 0 };

  const dailyRowsMap = parsed.dailyRowsMap ?? fallback.dailyRowsMap;
  const dailyMinutesMap = parsed.dailyMinutesMap ?? fallback.dailyMinutesMap;
  const quests = syncQuestSlotsWithActivity(
    parsed.quests,
    parsed.dailyChallenge,
    dailyRowsMap,
    dailyMinutesMap,
    now
  );

  return {
    ...fallback,
    ...parsed,
    pet: {
      ...mergedPet,
      species: safeSpecies,
      hasChosenStarter: isHatched,
      eggTaps: safeEggTaps,
      hatchedAtTotalRows: safeHatchedAtTotalRows,
      legendaryUnlocked: hasPaidLegendary,
      unlockedSpecies: Array.from(unlockedSet),
      unlockedFrames: Array.from(unlockedFramesSet),
    },
    yarnGame,
    timer: { ...fallback.timer, ...(parsed.timer ?? {}) },
    customCharts:
      Array.isArray(parsed.customCharts) && parsed.customCharts.length > 0
        ? parsed.customCharts
        : fallback.customCharts,
    yarnStash: Array.isArray(parsed.yarnStash)
      ? parsed.yarnStash
      : fallback.yarnStash,
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    accentTheme:
      parsed.accentTheme && VALID_ACCENT_THEMES.has(parsed.accentTheme)
        ? parsed.accentTheme
        : DEFAULT_ACCENT_THEME,
    customAccentHex: normalizeHex(parsed.customAccentHex),
    quests,
    dailyChallenge: questToLegacyDailyChallenge(quests.easyDaily),
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.projects)) {
      return createInitialState();
    }
    return normalizeLoadedAppState(parsed, createInitialState());
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded — ignore gracefully; media lives in IndexedDB
  }
}

export function exportStateAsJson(state: AppState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yarnmate-backup-${formatDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedJson(text: string): AppState | null {
  try {
    const parsed = JSON.parse(text) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.projects) || !parsed.pet) {
      return null;
    }
    const normalized = normalizeLoadedAppState(parsed, createInitialState());
    return {
      ...normalized,
      timer: { ...normalized.timer, isRunning: false, startedAt: null },
    };
  } catch {
    return null;
  }
}
