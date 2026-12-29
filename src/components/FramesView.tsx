import { useState } from 'react';
import { Lock } from 'lucide-react';
import {
  FRAME_CATALOG,
  FrameItem,
  Rarity,
  RARITY_META,
  RARITY_ORDER,
} from '../data/catalog';
import { AppState, WallFrame } from '../types/knitpet';
import { FrameArtImage } from './FrameArtImage';

interface FramesViewProps {
  state: AppState;
  onBuyOrSelectFrame: (id: WallFrame) => void;
}

/** Отдельная подстраница галереи рамок в стиле Pixar 3D с редкостью и фильтром */
export function FramesView({ state, onBuyOrSelectFrame }: FramesViewProps) {
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');

  const activeFrame =
    FRAME_CATALOG.find((f) => f.id === state.pet.activeFrame) ?? FRAME_CATALOG[0];
  const activeRarity = RARITY_META[activeFrame.rarity];
  const unlockedCount = FRAME_CATALOG.filter((f) =>
    state.pet.unlockedFrames.includes(f.id)
  ).length;

  const filterList = (items: FrameItem[]) =>
    rarityFilter === 'all' ? items : items.filter((f) => f.rarity === rarityFilter);

  const groups = [
    {
      key: 'basic' as const,
      title: 'Базовые рамки',
      subtitle: 'Открыты сразу для всех готовых работ',
      gridClass: 'grid-cols-1 sm:grid-cols-2',
      items: filterList(FRAME_CATALOG.filter((f) => f.tier === 'basic')),
    },
    {
      key: 'collectible' as const,
      title: 'Коллекционные рамки',
      subtitle: 'Открываются за заработанные клубки',
      gridClass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      items: filterList(FRAME_CATALOG.filter((f) => f.tier === 'collectible')),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="space-y-6">
      {/* Шапка подстраницы с активной рамкой */}
      <section className="rounded-[28px] border border-hairline bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F4F0E8] shrink-0 border border-hairline">
            <FrameArtImage
              frame={activeFrame}
              alt={activeFrame.name}
              showFallbackTitle={false}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Рамки для стены работ
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
              Сейчас выбрана: <strong className="text-ink">{activeFrame.name}</strong>
              <span aria-hidden="true"> · </span>
              <span className={`font-semibold ${activeRarity.textClass}`}>
                {activeRarity.labelFrame}
              </span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                Открыто {unlockedCount} из {FRAME_CATALOG.length}
              </span>
            </p>
          </div>
        </div>

        <div className="text-xs text-ink-muted sm:text-right shrink-0 tabular-nums">
          Доступно клубков
          <div className="mt-0.5 font-mono text-2xl font-semibold text-amber">
            {state.yarnCoins}
          </div>
        </div>
      </section>

      {/* Фильтр по редкости */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-muted border border-hairline w-fit max-w-full">
        <button
          type="button"
          onClick={() => setRarityFilter('all')}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
            rarityFilter === 'all'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Все · {FRAME_CATALOG.length}
        </button>
        {RARITY_ORDER.map((r) => {
          const meta = RARITY_META[r];
          const count = FRAME_CATALOG.filter((f) => f.rarity === r).length;
          const isActive = rarityFilter === r;
          return (
            <button
              key={r}
              type="button"
              onClick={() => setRarityFilter(r)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                isActive ? meta.activeFilterClass : 'text-ink-muted hover:text-ink'
              }`}
            >
              {meta.filterLabel} · {count}
            </button>
          );
        })}
      </div>

      {/* Разделы рамок: базовые и коллекционные */}
      {groups.map((group) => (
        <section
          key={group.key}
          className="rounded-[28px] border border-hairline bg-surface p-6 space-y-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-3">
            <h3 className="font-display text-xl font-semibold text-ink">
              {group.title}
            </h3>
            <span className="text-xs text-ink-muted tabular-nums">
              {group.subtitle} · {group.items.length}
            </span>
          </div>

          <div className={`grid ${group.gridClass} gap-4`}>
            {group.items.map((frame: FrameItem) => {
              const unlocked = state.pet.unlockedFrames.includes(frame.id);
              const active = state.pet.activeFrame === frame.id;
              const canAfford = state.yarnCoins >= frame.cost;
              const rarityMeta = RARITY_META[frame.rarity];

              return (
                <article
                  key={frame.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition-colors bg-surface-alt ${
                    active ? 'border-sage ring-2 ring-sage/25' : rarityMeta.borderClass
                  }`}
                >
                  <div>
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F0E8]">
                      <FrameArtImage
                        frame={frame}
                        alt={frame.name}
                        className="w-full h-full object-cover"
                      />
                      {!unlocked && (
                        <span
                          aria-hidden="true"
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center backdrop-blur-[2px]"
                        >
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <div className={`mt-3 text-xs font-semibold ${rarityMeta.textClass}`}>
                      {rarityMeta.labelFrame}
                    </div>
                    <h4 className="mt-0.5 font-display text-base font-semibold text-ink">
                      {frame.name}
                    </h4>
                    <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                      {frame.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-muted tabular-nums">
                      {frame.cost === 0
                        ? 'В подарок'
                        : unlocked
                          ? 'В коллекции'
                          : `${frame.cost} кл.`}
                      <span aria-hidden="true"> · </span>
                      <span>Pixar 3D</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onBuyOrSelectFrame(frame.id)}
                      disabled={!unlocked && !canAfford}
                      aria-pressed={active}
                      className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-sage-soft text-sage'
                          : unlocked
                            ? 'bg-ink text-canvas hover:opacity-90'
                            : 'bg-amber text-white hover:opacity-90'
                      }`}
                    >
                      {active ? 'Выбрана' : unlocked ? 'Выбрать' : `Открыть (${frame.cost})`}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
