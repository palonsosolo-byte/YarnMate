import { useState } from 'react';
import { Coffee, Frame, Gamepad2, Lock, PawPrint, RotateCcw, Sparkles } from 'lucide-react';
import {
  EGG_TAPS_REQUIRED,
  getPetLevelInfo,
  PET_CATALOG,
  PET_LEVELS,
  PET_STAGE_META,
  PET_STAGE_ORDER,
  RARITY_META,
} from '../data/catalog';
import { isPetDrowsy } from '../storage/storage';
import {
  AppState,
  PetSpecies,
  WallFrame,
} from '../types/knitpet';
import { CompanionsView } from './CompanionsView';
import { FramesView } from './FramesView';
import { PetPortrait } from './PetPortrait';
import { YarnMiniGame } from './YarnMiniGame';

interface PetViewProps {
  state: AppState;
  justHatchedSpecies?: PetSpecies | null;
  onTapEgg: () => void;
  onDismissHatchBanner?: () => void;
  onSelectSpecies: (species: PetSpecies) => void;
  onRenamePet: (name: string) => void;
  onBuyOrSelectFrame: (id: WallFrame) => void;
  onBuySpecies: (id: PetSpecies) => void;
  onTakeBreak: () => void;
  onFinishYarnGame: (score: number, coinsEarned: number) => void;
}

export function PetView({
  state,
  justHatchedSpecies = null,
  onTapEgg,
  onDismissHatchBanner,
  onSelectSpecies,
  onRenamePet,
  onBuyOrSelectFrame,
  onBuySpecies,
  onTakeBreak,
  onFinishYarnGame,
}: PetViewProps) {
  const [subTab, setSubTab] = useState<'profile' | 'companions' | 'frames' | 'game'>('profile');
  const [nameDraft, setNameDraft] = useState(state.pet.name);
  const [editingName, setEditingName] = useState(false);
  /** Уровень, выбранный пользователем для предпросмотра (null = текущий реальный уровень) */
  const [previewLevel, setPreviewLevel] = useState<number | null>(null);

  const isHatched = state.pet.hasChosenStarter;
  const eggTaps = Math.max(0, Math.min(EGG_TAPS_REQUIRED, state.pet.eggTaps ?? 0));
  const levelInfo = getPetLevelInfo(
    state.totalRowsAllTime,
    isHatched,
    state.pet.hatchedAtTotalRows
  );
  const activeDisplayLevel = isHatched ? (previewLevel ?? levelInfo.level) : 0;
  const isPreviewing = isHatched && previewLevel !== null && previewLevel !== levelInfo.level;
  const displayLevelMeta =
    activeDisplayLevel === 0
      ? null
      : PET_LEVELS.find((lvl) => lvl.level === activeDisplayLevel) ?? PET_LEVELS[0];
  const displayStageMeta =
    activeDisplayLevel === 0
      ? PET_STAGE_META.egg
      : PET_STAGE_META[(displayLevelMeta ?? PET_LEVELS[0]).stage];
  const drowsy = isPetDrowsy(state.pet.lastKnitAt);
  const currentPet = PET_CATALOG.find((p) => p.id === state.pet.species) ?? PET_CATALOG[0];

  return (
    <div className="space-y-6">
      {/* Подменю: Питомец / Спутники / Рамки / Мини-игра */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-muted border border-hairline">
          <button
            type="button"
            onClick={() => setSubTab('profile')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              subTab === 'profile'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Питомец и стадии
          </button>
          <button
            type="button"
            onClick={() => setSubTab('companions')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              subTab === 'companions'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <PawPrint className="w-4 h-4" />
            Спутники
          </button>
          <button
            type="button"
            onClick={() => setSubTab('frames')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              subTab === 'frames'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Frame className="w-4 h-4" />
            Рамки
          </button>
          <button
            type="button"
            onClick={() => setSubTab('game')}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              subTab === 'game'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            Мини-игра
          </button>
        </div>

        <span className="text-xs text-ink-muted">
          Клубки: <strong className="font-mono text-amber tabular-nums">{state.yarnCoins}</strong>
        </span>
      </div>

      {subTab === 'game' ? (
        <YarnMiniGame
          state={state}
          isDrowsy={drowsy}
          onFinishRound={onFinishYarnGame}
        />
      ) : subTab === 'companions' ? (
        <CompanionsView
          state={state}
          onSelectSpecies={(species) => {
            setPreviewLevel(null);
            onSelectSpecies(species);
          }}
          onBuySpecies={onBuySpecies}
        />
      ) : subTab === 'frames' ? (
        <FramesView state={state} onBuyOrSelectFrame={onBuyOrSelectFrame} />
      ) : (
        <div className="space-y-8">
      {!isHatched ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-[28px] border border-amber/40 bg-surface p-6 sm:p-8">
          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
            <PetPortrait
              species={state.pet.species}
              level={0}
              eggTaps={eggTaps}
              onEggTap={onTapEgg}
              size="xl"
            />
            <span className="text-xs font-medium text-ink-muted">
              Нажмите прямо на яйцо, чтобы помочь ему вылупиться
            </span>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
                  Таинственное яйцо
                </h2>
                <div className="text-right">
                  <span className="block text-xs text-ink-muted">Клубки в корзине</span>
                  <span className="font-mono text-2xl font-semibold text-amber tabular-nums">
                    {state.yarnCoins}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${PET_STAGE_META.egg.badgeClass}`}>
                  <Sparkles className="w-3 h-3" />
                  Стадия «Яйцо»
                </span>
                <span>
                  Шанс вылупления по 33% · Котёнок, Сова или Дракончик
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink/85 max-w-xl">
                Внутри спит ваш случайный первый питомец. Нажмите на яйцо {EGG_TAPS_REQUIRED} раз: скорлупа покроется трещинками, и спутник вылупится сразу с получением <strong className="text-ink">1-го уровня («Детёныш»)</strong>. Двух остальных из стартовой тройки можно будет пригласить позже за клубки.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-ink">
                    Прогресс вылупления
                  </span>
                  <span className="font-mono font-semibold text-amber tabular-nums">
                    {eggTaps} / {EGG_TAPS_REQUIRED} нажатий
                  </span>
                </div>
                <div className="h-3 rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber transition-all duration-200"
                    style={{ width: `${(eggTaps / EGG_TAPS_REQUIRED) * 100}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={onTapEgg}
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-hover active:scale-[0.98] transition-all cursor-pointer"
              >
                Постучать по яйцу (осталось {EGG_TAPS_REQUIRED - eggTaps})
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch rounded-[28px] border border-hairline bg-surface p-6 sm:p-8">
          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
            <PetPortrait
              species={state.pet.species}
              level={activeDisplayLevel}
              isKnitting={state.timer.isRunning && !isPreviewing}
              isDrowsy={drowsy && !isPreviewing}
              isTurtle={state.timer.turtleMode && !isPreviewing}
              justHatched={justHatchedSpecies === state.pet.species && !isPreviewing}
              interactive
              reactKey={state.totalRowsAllTime}
              size="xl"
            />

            {isPreviewing && displayLevelMeta && (
              <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-md-secondary-container px-3.5 py-1.5 text-xs text-md-on-secondary-container">
                <span>
                  Предпросмотр: <strong>Ур. {displayLevelMeta.level} ({displayLevelMeta.title})</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewLevel(null)}
                  className="inline-flex items-center gap-1 font-semibold text-sage hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  К моему уровню
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              {justHatchedSpecies === state.pet.species && !isPreviewing && (
                <div className="mb-4 rounded-2xl bg-sage-soft border border-sage/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-sage">
                      Из яйца вылупился {currentPet.name}! Получен Уровень 1 («Детёныш»).
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Можете дать питомцу своё имя или пригласить остальных спутников во вкладке «Спутники».
                    </p>
                  </div>
                  {onDismissHatchBanner && (
                    <button
                      type="button"
                      onClick={onDismissHatchBanner}
                      className="text-xs font-semibold text-sage hover:underline cursor-pointer"
                    >
                      Скрыть
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!editingName ? (
                  <div className="flex items-baseline gap-3">
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
                      {state.pet.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(state.pet.name);
                        setEditingName(true);
                      }}
                      className="text-xs font-medium text-ink-muted underline decoration-hairline underline-offset-4 hover:text-ink cursor-pointer"
                    >
                      Имя
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (nameDraft.trim()) onRenamePet(nameDraft.trim());
                      setEditingName(false);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      maxLength={24}
                      className="px-3 py-1.5 rounded-lg border border-hairline bg-surface-alt text-base font-medium text-ink focus:outline-none focus:ring-2 focus:ring-sage/30"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-lg bg-sage text-white text-xs font-medium cursor-pointer"
                    >
                      Сохранить
                    </button>
                  </form>
                )}

                <div className="text-right">
                  <span className="block text-xs text-ink-muted">Клубки в корзине</span>
                  <span className="font-mono text-2xl font-semibold text-amber tabular-nums">
                    {state.yarnCoins}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${displayStageMeta.badgeClass}`}>
                  <Sparkles className="w-3 h-3" />
                  {displayStageMeta.title}
                </span>
                <span>
                  {currentPet.name}
                  <span aria-hidden="true"> · </span>
                  <span className={`font-semibold ${RARITY_META[currentPet.rarity].textClass}`}>
                    {RARITY_META[currentPet.rarity].labelPet}
                  </span>
                  <span aria-hidden="true"> · </span>
                  Уровень {(displayLevelMeta ?? PET_LEVELS[0]).level} из 10 ({(displayLevelMeta ?? PET_LEVELS[0]).title}) ·{' '}
                  <span className="tabular-nums">{state.totalRowsAllTime}</span> всего рядов
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink/85 max-w-xl">
                {isPreviewing && displayLevelMeta
                  ? displayLevelMeta.description
                  : state.timer.turtleMode
                    ? 'Вы пропустили три напоминания о перерыве подряд — питомец в шутку притворился черепашкой. Сделайте короткую разминку, и он сразу вернётся к спицам.'
                    : drowsy
                      ? 'Вы не вязали больше трёх дней, поэтому питомец тихо дремлет. Никаких штрафов и потерь: свяжите всего один ряд, и он проснётся на том же уровне.'
                      : (displayLevelMeta ?? PET_LEVELS[0]).description}
              </p>

              {state.timer.turtleMode && !isPreviewing && (
                <button
                  type="button"
                  onClick={onTakeBreak}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-soft text-amber-ink text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Coffee className="w-4 h-4" />
                  Размяться 5 минут и вернуть питомца
                </button>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-ink">
                  {levelInfo.isMax
                    ? 'Легендарный уровень достигнут'
                    : `Прогресс до «${levelInfo.nextTitle}»`}
                </span>
                <span className="font-mono text-ink-muted tabular-nums">
                  {Math.round(levelInfo.progress)}%
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-surface-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-sage transition-all duration-500"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-ink-muted">
                {isPreviewing && displayLevelMeta
                  ? `Чтобы открыть уровень «${displayLevelMeta.title}», нужно ${displayLevelMeta.minRows} р.`
                  : 'Рост только за реальные ряды. Нажмите на любую стадию ниже, чтобы посмотреть весь путь эволюции.'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Галерея 6 стадий эволюции в стиле Pixar */}
      {isHatched && (
      <section className="rounded-[28px] border border-hairline bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Стадии эволюции: от яйца до легенды
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              {currentPet.hasFullStageArt
                ? `У ${currentPet.name} каждая из 6 стадий выполнена как отдельная сцена в стиле Pixar.`
                : `${currentPet.name} и стартовое яйцо выполнены в стиле Pixar; каждый уровень добавляет новое освещение, ауру и золотой венец Легенды.`}
            </p>
          </div>
          {isPreviewing && (
            <button
              type="button"
              onClick={() => setPreviewLevel(null)}
              className="text-xs font-semibold text-sage hover:underline cursor-pointer"
            >
              Вернуться к Ур. {levelInfo.level}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PET_STAGE_ORDER.map((stageKey) => {
            const meta = PET_STAGE_META[stageKey];
            const isEggCard = stageKey === 'egg';
            const reached = isEggCard || levelInfo.effectiveRows >= meta.minRows;
            const isActiveStage = isEggCard ? false : displayLevelMeta?.stage === stageKey;
            const isCurrentRealStage = !isEggCard && levelInfo.stage === stageKey;

            return (
              <button
                key={stageKey}
                type="button"
                disabled={isEggCard}
                onClick={() => !isEggCard && setPreviewLevel(meta.previewLevel)}
                className={`group rounded-2xl border p-2.5 text-center transition-all ${
                  isEggCard
                    ? 'border-hairline bg-surface-alt/70 cursor-default'
                    : isActiveStage
                      ? 'border-sage bg-sage-soft/75 ring-2 ring-sage/30 cursor-pointer'
                      : reached
                        ? 'border-hairline bg-surface-alt hover:border-sage/60 cursor-pointer'
                        : 'border-dashed border-hairline bg-surface hover:border-sage/50 opacity-85 cursor-pointer'
                }`}
              >
                <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-xl">
                  <PetPortrait
                    species={state.pet.species}
                    stageOverride={stageKey}
                    size="md"
                    className="!w-full !h-full !rounded-xl"
                  />
                  {!reached && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center"
                    >
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  )}
                  {isCurrentRealStage && (
                    <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-sage text-white text-[9px] font-bold tracking-wide shadow-xs whitespace-nowrap">
                      СЕЙЧАС
                    </span>
                  )}
                </div>
                <span className="mt-2 block text-xs font-semibold text-ink">
                  {meta.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-ink-muted tabular-nums">
                  {isEggCard ? 'Вылупился' : `${meta.levelsLabel} · ${meta.minRows} р.`}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {isHatched && (
      <section className="rounded-[28px] border border-hairline bg-surface p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-xl font-semibold text-ink">Путь роста (10 уровней)</h3>
          <span className="text-xs text-ink-muted">
            Нажмите на уровень для предпросмотра
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
          {PET_LEVELS.map((lvl) => {
            const reached = levelInfo.effectiveRows >= lvl.minRows;
            const isCurrent = levelInfo.level === lvl.level;
            const isSelectedPreview = activeDisplayLevel === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setPreviewLevel(lvl.level === levelInfo.level ? null : lvl.level)}
                className={`rounded-xl p-3 text-center border transition-all cursor-pointer ${
                  isSelectedPreview
                    ? 'border-sage bg-sage-soft ring-2 ring-sage/30'
                    : isCurrent
                      ? 'border-sage/70 bg-sage-soft/50'
                      : reached
                        ? 'border-hairline bg-surface-alt hover:border-sage/50'
                        : 'border-dashed border-hairline bg-surface hover:border-sage/40 opacity-75'
                }`}
              >
                <span className="flex items-center justify-center gap-1 font-mono text-xs text-ink-muted tabular-nums">
                  Ур. {lvl.level}
                  {lvl.isTier2 && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber" title="Усиленная стадия II" />
                  )}
                </span>
                <span className="mt-1 block text-xs font-semibold text-ink leading-snug">
                  {lvl.title}
                </span>
                <span className="mt-1 block text-[11px] text-ink-muted tabular-nums">
                  {lvl.minRows} р.
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}

        </div>
      )}
    </div>
  );
}
