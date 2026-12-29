import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  Hash,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  ALL_QUEST_TEMPLATES,
  QUEST_DIFFICULTY_META,
} from '../data/catalog';
import {
  calculateStreak,
  countWeeklyActiveDays,
  formatDateKey,
  getWeekDateKeys,
  sumWeeklyMetric,
} from '../storage/storage';
import {
  AppState,
  QuestDifficulty,
  QuestKind,
  QuestRecord,
  QuestSlotsState,
  TabId,
} from '../types/knitpet';

interface QuestsViewProps {
  state: AppState;
  quests: QuestSlotsState;
  onClaimQuest: (slotKey: keyof QuestSlotsState) => void;
  onNavigate: (tab: TabId) => void;
}

const KIND_LABELS: Record<QuestKind, string> = {
  rows: 'Ряды',
  minutes: 'Таймер',
  streak_days: 'Серия дней',
  weekly_active_days: 'Дни недели',
  note: 'Заметки',
  reminder: 'Напоминания',
  break: 'Разминка',
  section: 'Секции',
  photo: 'Фото',
};

function getQuickActionForKind(kind: QuestKind): { label: string; tab: TabId } {
  switch (kind) {
    case 'rows':
    case 'section':
    case 'reminder':
    case 'minutes':
    case 'break':
      return { label: 'К счётчику', tab: 'counter' };
    case 'note':
    case 'photo':
      return { label: 'К проектам', tab: 'projects' };
    case 'streak_days':
    case 'weekly_active_days':
    default:
      return { label: 'К статистике', tab: 'stats' };
  }
}

function getResetCountdownLabel(period: 'daily' | 'weekly'): string {
  const now = new Date();
  if (period === 'daily') {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const hoursLeft = Math.max(1, Math.ceil((tomorrow.getTime() - now.getTime()) / (1000 * 60 * 60)));
    return `Смена через ~${hoursLeft} ч`;
  }
  const dayOffset = (now.getDay() + 6) % 7; // 0 = Mon .. 6 = Sun
  const daysLeft = 7 - dayOffset;
  return daysLeft === 1 ? 'Финал недели сегодня' : `До конца недели: ${daysLeft} дн.`;
}

export function QuestsView({
  state,
  quests,
  onClaimQuest,
  onNavigate,
}: QuestsViewProps) {
  const [filter, setFilter] = useState<'all' | QuestDifficulty>('all');

  const todayKey = formatDateKey();
  const todayRows = state.dailyRowsMap[todayKey] ?? 0;
  const todayMinutes = state.dailyMinutesMap[todayKey] ?? 0;
  const streak = useMemo(
    () => calculateStreak(state.dailyRowsMap, state.dailyMinutesMap),
    [state.dailyRowsMap, state.dailyMinutesMap]
  );
  const weeklyDays = useMemo(
    () => countWeeklyActiveDays(state.dailyRowsMap, state.dailyMinutesMap),
    [state.dailyRowsMap, state.dailyMinutesMap]
  );
  const weeklyRows = useMemo(
    () => sumWeeklyMetric(state.dailyRowsMap),
    [state.dailyRowsMap]
  );
  const weeklyMinutes = useMemo(
    () => sumWeeklyMetric(state.dailyMinutesMap),
    [state.dailyMinutesMap]
  );
  const weekKeys = useMemo(() => getWeekDateKeys(), []);

  const slots: { key: keyof QuestSlotsState; quest: QuestRecord }[] = [
    { key: 'easyDaily', quest: quests.easyDaily },
    { key: 'mediumDaily', quest: quests.mediumDaily },
    { key: 'weekly', quest: quests.weekly },
  ];

  const activeTemplateIds = new Set(slots.map((s) => s.quest.challengeId));
  const completedCount = slots.filter((s) => s.quest.completed).length;
  const claimableCount = slots.filter((s) => s.quest.completed && !s.quest.claimed).length;
  const totalPossibleCoins = slots.reduce((sum, s) => sum + s.quest.rewardCoins, 0);

  const filteredTemplates = useMemo(() => {
    if (filter === 'all') return ALL_QUEST_TEMPLATES;
    return ALL_QUEST_TEMPLATES.filter((t) => t.difficulty === filter);
  }, [filter]);

  const filterButtons: { id: 'all' | QuestDifficulty; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: ALL_QUEST_TEMPLATES.length },
    {
      id: 'easy',
      label: 'Лёгкие · +3 кл.',
      count: ALL_QUEST_TEMPLATES.filter((t) => t.difficulty === 'easy').length,
    },
    {
      id: 'medium',
      label: 'Средние · +5 кл.',
      count: ALL_QUEST_TEMPLATES.filter((t) => t.difficulty === 'medium').length,
    },
    {
      id: 'weekly',
      label: 'Недельные · +15 кл.',
      count: ALL_QUEST_TEMPLATES.filter((t) => t.difficulty === 'weekly').length,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Заголовок раздела */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-sage">
            Задания и награды · YarnMate
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink text-balance">
            Цели дня и недели
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl">
            Три активных слота без штрафов за пропуски: лёгкое и среднее задание обновляются ежедневно, а недельное копит ваш прогресс с понедельника по воскресенье.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-ink-muted tabular-nums shrink-0">
          <span>
            Выполнено: <strong className="text-ink">{completedCount} / 3</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            В пуле сейчас: <strong className="text-amber">+{totalPossibleCoins} кл.</strong>
          </span>
          {claimableCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-amber">
                Готово к сбору: {claimableCount}
              </span>
            </>
          )}
        </div>
      </section>

      {/* 3 активных слота заданий */}
      <section aria-label="Активные задания" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {slots.map(({ key, quest }) => {
          const meta = QUEST_DIFFICULTY_META[quest.difficulty];
          const pct = Math.min(
            100,
            Math.round((quest.progress / Math.max(1, quest.target)) * 100)
          );
          const action = getQuickActionForKind(quest.kind);
          const isWeekly = quest.difficulty === 'weekly';
          const isMedium = quest.difficulty === 'medium';

          const cardTone = quest.claimed
            ? 'bg-md-container-low border-md-outline-variant/60'
            : quest.completed
              ? 'bg-amber-soft/75 border-amber/35'
              : isWeekly
                ? 'bg-sage-soft/55 border-sage/25'
                : 'bg-md-container-low border-md-outline-variant/60';

          const barTone = quest.claimed
            ? 'bg-sage'
            : isWeekly
              ? 'bg-sage'
              : isMedium
                ? 'bg-amber'
                : 'bg-amber';

          return (
            <article
              key={key}
              className={`rounded-[24px] border p-5 sm:p-6 flex flex-col justify-between gap-5 ${cardTone}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
                  <span className="font-semibold text-ink">
                    {meta.label} · {meta.periodLabel}
                  </span>
                  <span className="font-mono font-semibold text-amber tabular-nums whitespace-nowrap shrink-0">
                    +{quest.rewardCoins} клубков
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-semibold text-ink leading-snug">
                    {quest.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                    {quest.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-ink-muted">
                    {KIND_LABELS[quest.kind]} · {getResetCountdownLabel(quest.period)}
                  </span>
                  <span className="font-mono font-semibold text-ink">
                    {Math.min(quest.progress, quest.target)} / {quest.target}
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-surface overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barTone}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="pt-1 flex items-center justify-between gap-2">
                  {quest.claimed ? (
                    <span className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-sage">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Награда получена
                    </span>
                  ) : quest.completed ? (
                    <button
                      type="button"
                      onClick={() => onClaimQuest(key)}
                      className="w-full min-h-[44px] px-4 py-2 rounded-full bg-amber text-white text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                    >
                      Забрать +{quest.rewardCoins} клубков
                    </button>
                  ) : (
                    <>
                      <span className="text-xs font-medium text-ink-muted tabular-nums">
                        {pct}% выполнено
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(action.tab)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-md-container-high text-ink text-xs font-semibold hover:bg-md-container-highest transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {action.label}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Живая сводка показателей за сегодня и текущую неделю */}
      <section className="rounded-[24px] border border-md-outline-variant/60 bg-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-ink">
            Активность для заданий
          </h2>
          <span className="text-xs text-ink-muted">
            Обновляется автоматически из счётчика, таймера и дневника дней
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-1">
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Hash className="w-3.5 h-3.5 text-sage" />
              Рядов сегодня
            </span>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {todayRows}
            </p>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Clock className="w-3.5 h-3.5 text-amber" />
              Минут сегодня
            </span>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {todayMinutes}
            </p>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Flame className="w-3.5 h-3.5 text-amber" />
              Серия дней
            </span>
            <p className="font-mono text-2xl font-semibold text-sage tabular-nums">
              {streak}
            </p>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <CalendarDays className="w-3.5 h-3.5 text-sage" />
              Дней на неделе
            </span>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {weeklyDays} / 7
            </p>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Trophy className="w-3.5 h-3.5 text-sage" />
              Рядов за неделю
            </span>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {weeklyRows}
            </p>
          </div>
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Sparkles className="w-3.5 h-3.5 text-amber" />
              Минут за неделю
            </span>
            <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
              {weeklyMinutes}
            </p>
          </div>
        </div>

        {/* Мини-полоса календарной недели Пн–Вс */}
        <div className="pt-2 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-muted">Ритм текущей недели (Пн–Вс)</span>
          <div className="flex items-center gap-1.5">
            {weekKeys.map((key, idx) => {
              const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
              const isActive =
                (state.dailyRowsMap[key] ?? 0) > 0 ||
                (state.dailyMinutesMap[key] ?? 0) > 0;
              const isToday = key === todayKey;
              return (
                <div
                  key={key}
                  className={`min-w-[36px] px-2 py-1.5 rounded-xl text-center text-xs font-medium tabular-nums border ${
                    isActive
                      ? 'bg-sage-soft border-sage/35 text-sage font-semibold'
                      : isToday
                        ? 'bg-md-container-high border-md-outline-variant text-ink'
                        : 'bg-surface-muted border-transparent text-ink-muted'
                  }`}
                >
                  {dayNames[idx]}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Полный каталог всех 20 заданий с фильтром по сложности */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Все задания каталога ({ALL_QUEST_TEMPLATES.length})
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Полный список испытаний от ежедневных до недельных — слоты подбираются из них автоматически.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Фильтр сложности заданий"
            className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-md-container-low border border-md-outline-variant/60"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-surface text-ink font-semibold shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {btn.label} ({btn.count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredTemplates.map((tpl) => {
            const meta = QUEST_DIFFICULTY_META[tpl.difficulty];
            const isCurrent = activeTemplateIds.has(tpl.id);
            return (
              <div
                key={tpl.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'bg-amber-soft/50 border-amber/35'
                    : 'bg-surface border-hairline'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      {meta.label} · {meta.periodLabel}
                    </span>
                    <span className="font-mono font-semibold text-amber tabular-nums">
                      +{tpl.rewardCoins} кл.
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-ink">
                    {tpl.title}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-hairline flex items-center justify-between text-xs text-ink-muted tabular-nums">
                  <span>
                    {KIND_LABELS[tpl.kind]} · Цель: {tpl.target}
                  </span>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 font-semibold text-sage">
                      <Award className="w-3.5 h-3.5" />
                      Активно сейчас
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
