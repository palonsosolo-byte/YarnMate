import { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import {
  getPetLevelInfo,
  meetsPetLevelRequirement,
  PET_CATALOG,
  PetCatalogItem,
  Rarity,
  RARITY_META,
  RARITY_ORDER,
} from '../data/catalog';
import { AppState, PetSpecies } from '../types/knitpet';
import { PetPortrait } from './PetPortrait';

interface CompanionsViewProps {
  state: AppState;
  onSelectSpecies: (species: PetSpecies) => void;
  onBuySpecies: (id: PetSpecies) => void;
}

/** Отдельная подстраница галереи всех спутников для вязания с редкостью и фильтром */
export function CompanionsView({
  state,
  onSelectSpecies,
  onBuySpecies,
}: CompanionsViewProps) {
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');

  const isHatched = state.pet.hasChosenStarter;
  const levelInfo = getPetLevelInfo(
    state.totalRowsAllTime,
    isHatched,
    state.pet.hatchedAtTotalRows
  );
  const currentPet =
    PET_CATALOG.find((p) => p.id === state.pet.species) ?? PET_CATALOG[0];
  const currentRarity = RARITY_META[currentPet.rarity];
  const unlockedCount = PET_CATALOG.filter((p) => {
    const isLeg = p.rarity === 'legendary';
    return isHatched
      ? state.pet.unlockedSpecies.includes(p.id) && (!isLeg || Boolean(state.pet.legendaryUnlocked))
      : !p.starter && !isLeg && state.pet.unlockedSpecies.includes(p.id);
  }).length;

  const filterList = (items: PetCatalogItem[]) =>
    rarityFilter === 'all' ? items : items.filter((p) => p.rarity === rarityFilter);

  const groups = [
    {
      key: 'starter' as const,
      title: 'Стартовые спутники',
      subtitle: 'Один выпадает случайно из яйца (по 33%), двух других можно открыть за клубки',
      gridClass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      items: filterList(PET_CATALOG.filter((p) => p.starter)),
    },
    {
      key: 'collectible' as const,
      title: 'Коллекционные спутники',
      subtitle: 'Можно пригласить за заработанные клубки (легендарный — с 10-го уровня)',
      gridClass: 'grid-cols-1 sm:grid-cols-2',
      items: filterList(PET_CATALOG.filter((p) => !p.starter)),
    },
  ].filter((g) => g.items.length > 0);

  const renderStatusLabel = (pet: PetCatalogItem, unlocked: boolean) => {
    if (unlocked) return 'В коллекции';
    if (pet.cost === 0) return 'Особый';
    return `${pet.cost} кл.`;
  };

  return (
    <div className="space-y-6">
      {/* Шапка подстраницы с текущим спутником */}
      <section className="rounded-[28px] border border-hairline bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <PetPortrait
            species={state.pet.species}
            level={levelInfo.level}
            interactive={isHatched}
            size="sm"
            className="shrink-0"
          />
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Спутники для вязания
            </h2>
            {!isHatched ? (
              <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                Яйцо ещё не вылупилось — нажмите на него 10 раз во вкладке «Питомец и стадии» или на «Главной».
              </p>
            ) : (
              <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                Сейчас с вами: <strong className="text-ink">{currentPet.name}</strong>
                <span aria-hidden="true"> · </span>
                <span className={`font-semibold ${currentRarity.textClass}`}>
                  {currentRarity.labelPet}
                </span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">
                  Открыто {unlockedCount} из {PET_CATALOG.length}
                </span>
              </p>
            )}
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
          Все · {PET_CATALOG.length}
        </button>
        {RARITY_ORDER.map((r) => {
          const meta = RARITY_META[r];
          const count = PET_CATALOG.filter((p) => p.rarity === r).length;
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

      {/* Группы спутников: стартовые и коллекционные */}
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
            {group.items.map((pet) => {
              const isLegendary = pet.rarity === 'legendary';
              const unlocked = isHatched
                ? state.pet.unlockedSpecies.includes(pet.id) &&
                  (!isLegendary || Boolean(state.pet.legendaryUnlocked))
                : !pet.starter && !isLegendary && state.pet.unlockedSpecies.includes(pet.id);
              const active = unlocked && state.pet.species === pet.id;
              const meetsLevelReq = meetsPetLevelRequirement(pet, levelInfo.level);
              const hasCoins = state.yarnCoins >= pet.cost;
              const canPurchase = isHatched && meetsLevelReq && hasCoins;
              const rarityMeta = RARITY_META[pet.rarity];

              const buyButtonLabel = pet.requiredLevel
                ? !meetsLevelReq && !hasCoins
                  ? `Ур. ${pet.requiredLevel} и ${pet.cost} кл.`
                  : !meetsLevelReq
                    ? `Нужен ур. ${pet.requiredLevel}`
                    : !hasCoins
                      ? `Нужно ${pet.cost} кл.`
                      : `Пригласить (${pet.cost})`
                : pet.cost > 0
                  ? `Пригласить (${pet.cost})`
                  : 'Пригласить';

              return (
                <article
                  key={pet.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors bg-surface-alt ${
                    active ? 'border-sage ring-2 ring-sage/25' : rarityMeta.borderClass
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="relative shrink-0">
                      <PetPortrait
                        species={pet.id}
                        stageOverride="experienced"
                        interactive={unlocked}
                        size="sm"
                        className={!unlocked ? 'opacity-65 grayscale-[0.25]' : ''}
                      />
                      {!unlocked && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-[2px]"
                        >
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className={`text-xs font-semibold ${rarityMeta.textClass}`}>
                        {rarityMeta.labelPet}
                      </div>
                      <h4 className="mt-0.5 font-display text-lg font-semibold text-ink">
                        {pet.name}
                      </h4>
                      <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                        {pet.description}
                      </p>
                      {!unlocked && pet.requiredLevel && (
                        <div className="mt-2.5 pt-2 border-t border-hairline space-y-1 text-xs tabular-nums">
                          <div className={isHatched && meetsLevelReq ? 'text-sage font-medium' : 'text-ink-muted'}>
                            <span>Условие: Ур. {pet.requiredLevel} питомца</span>
                            <span aria-hidden="true"> · </span>
                            <span>
                              {!isHatched
                                ? 'сначала вылупите яйцо'
                                : meetsLevelReq
                                  ? 'выполнено'
                                  : `сейчас ур. ${levelInfo.level}`}
                            </span>
                          </div>
                          <div className={hasCoins ? 'text-sage font-medium' : 'text-ink-muted'}>
                            <span>Стоимость: {pet.cost} клубков</span>
                            <span aria-hidden="true"> · </span>
                            <span>{hasCoins ? 'достаточно' : `сейчас ${state.yarnCoins} кл.`}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-muted tabular-nums">
                      {renderStatusLabel(pet, unlocked)}
                      <span aria-hidden="true"> · </span>
                      <span>
                        {!unlocked && pet.requiredLevel
                          ? `Ур. ${pet.requiredLevel}`
                          : pet.hasFullStageArt
                            ? 'Pixar · 6 стадий'
                            : 'Pixar 3D'}
                      </span>
                    </span>

                    {active ? (
                      <span className="inline-flex items-center gap-1 min-h-[44px] px-3 text-xs font-semibold text-sage whitespace-nowrap shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Выбран
                      </span>
                    ) : !isHatched ? (
                      <span className="text-xs text-ink-muted whitespace-nowrap shrink-0">
                        {pet.requiredLevel ? `Ждёт вылупления · Ур. ${pet.requiredLevel}` : 'Ждёт вылупления'}
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectSpecies(pet.id)}
                        className="min-h-[44px] px-4 py-2 rounded-lg bg-ink text-canvas text-xs font-medium whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        Выбрать
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onBuySpecies(pet.id)}
                        disabled={!canPurchase}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-amber text-white text-xs font-medium whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed transition-opacity cursor-pointer tabular-nums"
                      >
                        <Lock className="w-3 h-3" />
                        {buyButtonLabel}
                      </button>
                    )}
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
