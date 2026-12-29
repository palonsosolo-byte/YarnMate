import { useEffect, useRef, useState } from 'react';
import { getPetStageVisual, PetStage } from '../data/catalog';
import { PetSpecies } from '../types/knitpet';

interface PetPortraitProps {
  species: PetSpecies;
  /** Текущий уровень питомца (1–10) для отображения нужной стадии эволюции */
  level?: number;
  /** Явно заданная стадия (например, для карточек выбора вида или галереи) */
  stageOverride?: PetStage;
  isKnitting?: boolean;
  isDrowsy?: boolean;
  isTurtle?: boolean;
  interactive?: boolean;
  /** Без рамки и фона карточки — для комнаты, главной и мини-игры */
  bare?: boolean;
  /** Счётчик для запуска радостного прыжка и искр при +1 ряде */
  reactKey?: number;
  /** Число нажатий на яйцо (0..10) для отображения трещинок */
  eggTaps?: number;
  /** Обработчик нажатия на яйцо (если яйцо ещё не вылупилось) */
  onEggTap?: () => void;
  /** Показывает анимацию торжественного появления сразу после вылупления */
  justHatched?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PetPortraitProps['size']>, string> = {
  sm: 'w-20 h-20',
  md: 'w-32 h-32',
  lg: 'w-48 h-48',
  xl: 'w-64 h-64 sm:w-72 sm:h-72',
};

const IDLE_CLASSES: Record<PetSpecies, string> = {
  kitten: 'animate-pet-idle-kitten',
  owl: 'animate-pet-idle-owl',
  dragon: 'animate-pet-idle-dragon',
  bunny: 'animate-pet-idle-bunny',
  hippo: 'animate-pet-idle-hippo',
  mouse: 'animate-pet-idle-mouse',
  ninja_cat: 'animate-pet-idle-ninja',
};

export function PetPortrait({
  species,
  level = 1,
  stageOverride,
  isKnitting = false,
  isDrowsy = false,
  isTurtle = false,
  interactive = false,
  bare = false,
  reactKey,
  eggTaps = 0,
  onEggTap,
  justHatched = false,
  size = 'md',
  className = '',
}: PetPortraitProps) {
  const [imgError, setImgError] = useState(false);
  const [joyBurst, setJoyBurst] = useState(0);
  const [eggWobbleKey, setEggWobbleKey] = useState(0);
  const prevReactKeyRef = useRef<number | undefined>(reactKey);
  const burstTimeoutRef = useRef<number | null>(null);

  const visual = getPetStageVisual(species, level, stageOverride);
  const { pet, stage, stageMeta } = visual;

  const usePixarFullFrame = visual.isPixarFullFrame;
  const displayImage = visual.image;
  const isEggStage = stage === 'egg';
  const isEggTappable = isEggStage && typeof onEggTap === 'function';
  const isClickable = interactive || isEggTappable;

  // Сбрасываем ошибку загрузки при смене картинки
  useEffect(() => {
    setImgError(false);
  }, [displayImage]);

  const triggerJoy = () => {
    setJoyBurst((k) => k + 1);
    if (burstTimeoutRef.current !== null) {
      window.clearTimeout(burstTimeoutRef.current);
    }
    burstTimeoutRef.current = window.setTimeout(() => {
      setJoyBurst(0);
    }, 1150);
  };

  const handleInteraction = () => {
    if (isEggTappable && onEggTap) {
      setEggWobbleKey((k) => k + 1);
      triggerJoy();
      onEggTap();
      return;
    }
    if (interactive) {
      triggerJoy();
    }
  };

  useEffect(() => {
    return () => {
      if (burstTimeoutRef.current !== null) {
        window.clearTimeout(burstTimeoutRef.current);
      }
    };
  }, []);

  // Реагируем радостным прыжком на увеличение счётчика рядов
  useEffect(() => {
    if (reactKey === undefined) return;
    if (prevReactKeyRef.current !== undefined && reactKey > prevReactKeyRef.current) {
      triggerJoy();
    }
    prevReactKeyRef.current = reactKey;
  }, [reactKey]);

  const baseAnimClass = isTurtle
    ? 'animate-pet-turtle'
    : isDrowsy
      ? 'animate-knit-drowse'
      : isEggStage
        ? 'animate-pet-idle-hippo'
        : isKnitting
          ? 'animate-knit-bob'
          : IDLE_CLASSES[species];

  const shadowAnimClass = isDrowsy
    ? 'animate-pet-shadow-idle'
    : isKnitting
      ? 'animate-pet-shadow-knit'
      : 'animate-pet-shadow-idle';

  const isCompact = size === 'sm';
  const showStageOverlays = !usePixarFullFrame && !isEggStage;

  // Оформление рамки и мягкой ауры стадии
  const frameClass = bare
    ? usePixarFullFrame
      ? 'rounded-[28%] overflow-hidden shadow-md ring-2 ring-[#FAF6EE]/90 dark:ring-white/25 bg-[#F4F2EC]'
      : ''
    : usePixarFullFrame
      ? `overflow-hidden rounded-[24px] bg-[#EFE9DC] shadow-sm ring-2 ${stageMeta.ringClass}`
      : `overflow-hidden rounded-2xl bg-[#F4F2EC] dark:bg-[#EAE6DC] ring-1 ${
          visual.isLegend ? 'ring-[#E8B838]/80' : visual.isTier2 ? 'ring-amber/55' : 'ring-transparent dark:ring-white/15'
        }`;

  return (
    <div
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={
        isEggTappable
          ? `Нажать на яйцо для вылупления (${eggTaps} из 10)`
          : interactive
            ? `Погладить питомца: ${pet.name}`
            : undefined
      }
      onClick={isClickable ? handleInteraction : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleInteraction();
              }
            }
          : undefined
      }
      className={`group relative flex items-center justify-center select-none transition-transform duration-200 ${frameClass} ${
        isClickable
          ? 'cursor-pointer hover:scale-[1.018] active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/60'
          : ''
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Мягкая тень под лапками для классических стикеров */}
      {!isCompact && !bare && !usePixarFullFrame && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[58%] h-3 rounded-full bg-[#3A362E]/25 blur-[2px] ${shadowAnimClass}`}
        />
      )}

      {/* Мягкая аура стадии позади классического стикера */}
      {!bare && !usePixarFullFrame && (visual.isLegend || visual.isTier2 || stage === 'master') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full blur-xl opacity-45"
          style={{
            background: `radial-gradient(circle, ${stageMeta.auraHex} 0%, transparent 72%)`,
          }}
        />
      )}

      {/* Обёртка для радостного подпрыгивания / покачивания яйца */}
      <div
        key={
          isEggStage && eggWobbleKey > 0
            ? `wobble-${eggWobbleKey}`
            : justHatched
              ? 'hatched-pop'
              : joyBurst > 0
                ? `joy-${joyBurst}`
                : 'steady'
        }
        className={`relative w-full h-full flex items-center justify-center ${
          isEggStage && eggWobbleKey > 0
            ? 'animate-egg-wobble'
            : justHatched
              ? 'animate-egg-hatch-pop'
              : joyBurst > 0
                ? 'animate-pet-joy'
                : ''
        }`}
      >
        {isTurtle ? (
          /* Шуточный образ черепашки после 3 пропущенных разминок */
          <div className={`relative w-full h-full flex items-center justify-center p-4 bg-[#F4F2EC] ${baseAnimClass}`}>
            <svg viewBox="0 0 180 180" className="w-full h-full" aria-label="Питомец в образе черепашки">
              <ellipse cx="90" cy="138" rx="58" ry="12" fill="#E1DDD2" />
              <ellipse cx="52" cy="122" rx="14" ry="9" fill="#6F947E" />
              <ellipse cx="122" cy="122" rx="14" ry="9" fill="#6F947E" />
              <path d="M36 108 L22 114 L38 118 Z" fill="#6F947E" />
              <circle cx="142" cy="96" r="18" fill="#7DA28B" />
              <circle cx="147" cy="91" r="2.8" fill="#1E2522" />
              <path d="M144 102 Q150 105 154 101" stroke="#1E2522" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M36 116 C36 62 132 62 132 116 Z" fill="#2D6A56" />
              <path d="M52 112 C56 78 112 78 116 112" stroke="#DCE7E1" strokeWidth="3" fill="none" strokeDasharray="6 4" />
              <path d="M84 68 L84 114" stroke="#B87A2D" strokeWidth="3" />
              <path d="M44 96 L124 96" stroke="#B87A2D" strokeWidth="2.5" opacity="0.85" />
              <path d="M34 116 L134 116" stroke="#1E4D3E" strokeWidth="6" strokeLinecap="round" />
              <circle cx="152" cy="128" r="12" fill="#B87A2D" />
              <path d="M144 123 Q154 128 160 124" stroke="#F7F6F3" strokeWidth="1.8" fill="none" />
            </svg>
          </div>
        ) : imgError ? (
          <div className={`flex flex-col items-center justify-center p-4 text-center ${baseAnimClass}`}>
            <svg viewBox="0 0 80 80" className="w-16 h-16 text-[#2D6A56]" fill="none">
              <circle cx="40" cy="42" r="24" fill="#E8F1ED" stroke="currentColor" strokeWidth="2.5" />
              <path d="M22 36 Q40 24 58 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M20 46 Q40 36 60 46" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M14 66 L66 16" stroke="#B87A2D" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="mt-1 text-xs font-medium text-[#5B6460]">{pet.name}</span>
          </div>
        ) : usePixarFullFrame ? (
          /* Полнокадровый рендер стадии эволюции в стиле Pixar 3D CGI */
          <div className={`relative w-full h-full overflow-hidden ${isEggStage && !isDrowsy ? 'animate-pet-idle-hippo' : ''}`}>
            <img
              src={displayImage}
              alt={`${pet.name} — ${stageMeta.title}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover object-center transition-all duration-500 ${
                isDrowsy
                  ? 'saturate-[0.68] brightness-[0.94]'
                  : !visual.hasFullStageArt && !isEggStage
                    ? stage === 'baby'
                      ? 'scale-[1.12] brightness-[1.06] saturate-[0.92]'
                      : stage === 'apprentice'
                        ? 'scale-[1.05] brightness-[1.02]'
                        : stage === 'master'
                          ? 'scale-[1.02] contrast-[1.04] saturate-[1.08]'
                          : stage === 'legend'
                            ? 'scale-[1.03] contrast-[1.06] saturate-[1.12] brightness-[1.04]'
                            : 'scale-100'
                    : ''
              } ${
                !bare && interactive ? 'group-hover:scale-[1.04]' : ''
              }`}
            />

            {/* Деликатный цветовой отблеск вида для стадии «Яйцо» */}
            {visual.isSpeciesEggTint && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-soft-light opacity-50"
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${pet.accentHex} 0%, transparent 72%)`,
                }}
              />
            )}

            {/* Нарастающее тёплое свечение и трещинки при нажатии на яйцо (0..10 тапов) */}
            {isEggStage && eggTaps > 0 && (
              <>
                {eggTaps >= 8 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(252, 211, 77, 0.36) 0%, rgba(251, 191, 36, 0.14) 44%, transparent 72%)',
                    }}
                  />
                )}
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_1px_2px_rgba(35,24,14,0.45)]"
                >
                  {eggTaps >= 2 && (
                    <path
                      d="M42 29 L46 36 L41 41 L45 46"
                      fill="none"
                      stroke="#3D2B1F"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {eggTaps >= 4 && (
                    <path
                      d="M57 34 L51 42 L56 48 L48 55 L52 60"
                      fill="none"
                      stroke="#3D2B1F"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {eggTaps >= 6 && (
                    <path
                      d="M36 47 L43 51 L41 58 L48 63"
                      fill="none"
                      stroke="#3D2B1F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {eggTaps >= 8 && (
                    <>
                      <path
                        d="M45 46 L51 42 M48 55 L59 57 L64 52"
                        fill="none"
                        stroke="#FDE68A"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M48 25 L50 32 L46 36"
                        fill="none"
                        stroke="#FEF08A"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </>
                  )}
                </svg>
              </>
            )}

            {/* Кинематографичный свет стадий для Pixar-портретов без отдельных 6 сцен */}
            {!visual.hasFullStageArt && !isEggStage && !isDrowsy && (
              <>
                {stage === 'baby' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 25%, rgba(255, 240, 224, 0.28) 0%, transparent 62%)',
                      boxShadow: 'inset 0 0 24px rgba(242, 198, 174, 0.35)',
                    }}
                  />
                )}
                {stage === 'apprentice' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      boxShadow: 'inset 0 0 20px rgba(92, 145, 114, 0.26)',
                    }}
                  />
                )}
                {stage === 'master' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 10%, rgba(242, 201, 76, 0.22) 0%, transparent 58%)',
                      boxShadow: 'inset 0 0 26px rgba(184, 122, 45, 0.34)',
                    }}
                  />
                )}
                {stage === 'legend' && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 12%, rgba(252, 211, 77, 0.32) 0%, transparent 56%)',
                        boxShadow:
                          'inset 0 0 34px rgba(242, 201, 76, 0.42), inset 0 -22px 26px rgba(31, 89, 71, 0.32)',
                      }}
                    />
                    {/* Парящий золотой звёздный венец сверху, не перекрывая мордочку */}
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_2px_6px_rgba(242,201,76,0.75)]"
                    >
                      <ellipse
                        cx="50"
                        cy="11"
                        rx="22"
                        ry="4.2"
                        fill="none"
                        stroke="#FDE68A"
                        strokeWidth="1.4"
                        opacity="0.92"
                      />
                      {[32, 41, 50, 59, 68].map((cx, i) => (
                        <path
                          key={cx}
                          transform={`translate(${cx} ${i === 2 ? 7.2 : i % 2 === 1 ? 8.8 : 11}) scale(${i === 2 ? 0.92 : 0.62})`}
                          d="M0 -4 L1.1 -1.2 L4 -0.9 L1.8 1 L2.4 3.8 L0 2.3 L-2.4 3.8 L-1.8 1 L-4 -0.9 L-1.1 -1.2 Z"
                          fill="#FEF08A"
                          stroke="#B45309"
                          strokeWidth="0.45"
                        />
                      ))}
                    </svg>
                  </>
                )}
              </>
            )}

            {/* Лёгкое тёплое сияние по краю для легендарной стадии и II-тира */}
            {(visual.isLegend || visual.isTier2) && visual.hasFullStageArt && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  boxShadow: visual.isLegend
                    ? 'inset 0 0 28px rgba(242, 201, 76, 0.34)'
                    : 'inset 0 0 18px rgba(217, 160, 72, 0.22)',
                }}
              />
            )}

            {/* Мягкая виньетка снизу для объёмной глубины на крупных карточках */}
            {!isCompact && !bare && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/22 via-black/5 to-transparent"
              />
            )}

            {/* Аккуратная метка II-уровня внутри стадии (для 3, 5, 7, 9 уровней) */}
            {visual.isTier2 && !isCompact && !bare && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 px-2 py-0.5 rounded-full bg-white/88 text-[#8C591A] text-[10px] font-bold tracking-wider shadow-xs border border-[#E8C078]/60"
              >
                II
              </span>
            )}
          </div>
        ) : (
          /* Классический стикер со стилизованными эволюционными атрибутами стадий 2–6 */
          <div className={`relative w-full h-full flex items-center justify-center ${baseAnimClass}`}>
            <img
              src={displayImage}
              alt={`${pet.name} — ${stageMeta.title}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-contain p-1 pet-art-blend transition-all duration-300 ${
                isDrowsy ? 'saturate-[0.72]' : ''
              }`}
            />

            {/* Стилизованные эволюционные детали для остальных видов (стадии 2–6) */}
            {showStageOverlays && stage === 'baby' && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
                {/* Мягкое вязаное гнездо-скорлупка снизу */}
                <path
                  d="M22 76 Q50 86 78 76 L80 86 Q50 96 20 86 Z"
                  fill="#F3ECE0"
                  stroke="#C9B99F"
                  strokeWidth="1.4"
                />
                <path d="M26 81 L32 76 L37 83 L43 77 L49 84 L55 77 L61 83 L67 76 L73 82" fill="none" stroke="#DFCEB4" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            )}

            {showStageOverlays && stage === 'apprentice' && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
                {/* Деревянные спицы ученика и шарфик */}
                <line x1="18" y1="68" x2="36" y2="48" stroke="#9C6B3B" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="17.5" cy="68.5" r="2.1" fill="#2D6A56" />
                <path d="M32 58 Q50 64 68 58 L70 64 Q50 70 30 64 Z" fill="#C97F52" stroke="#8C512B" strokeWidth="1.1" />
                <path d="M58 62 L63 62 L66 76 L60 77 Z" fill="#C97F52" stroke="#8C512B" strokeWidth="1.1" />
                <path d="M59 68 L64 68 M60 73 L65 73" stroke="#FAF6EE" strokeWidth="1.4" />
              </svg>
            )}

            {showStageOverlays && stage === 'experienced' && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
                <circle cx="40" cy="46" r="7" fill="none" stroke="#8C672A" strokeWidth="1.5" />
                <circle cx="60" cy="46" r="7" fill="none" stroke="#8C672A" strokeWidth="1.5" />
                <path d="M47 46 L53 46" stroke="#8C672A" strokeWidth="1.5" />
                <path d="M29 59 Q50 65 71 59 L73 71 Q50 77 27 71 Z" fill="#7EA18E" stroke="#3E6350" strokeWidth="1.3" opacity="0.92" />
              </svg>
            )}

            {showStageOverlays && stage === 'master' && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
                <g>
                  <ellipse cx="50" cy="21" rx="20" ry="6.5" fill="#2D6A56" stroke="#1B4437" strokeWidth="1.2" transform="rotate(-7 50 21)" />
                  <path d="M49 14 L50 10" stroke="#B87A2D" strokeWidth="1.8" strokeLinecap="round" />
                </g>
                <circle cx="17" cy="54" r="5" fill="#D49A48" stroke="#8C591A" strokeWidth="0.9" />
                <circle cx="83" cy="50" r="4.5" fill="#5C9172" stroke="#2B523D" strokeWidth="0.9" />
              </svg>
            )}

            {showStageOverlays && stage === 'legend' && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
                <ellipse cx="50" cy="14" rx="20" ry="4.8" fill="none" stroke="#F2C94C" strokeWidth="1.8" opacity="0.92" />
                {[36, 44, 50, 56, 64].map((cx, i) => (
                  <path
                    key={cx}
                    transform={`translate(${cx} ${i === 2 ? 9.5 : i % 2 === 1 ? 11.5 : 14}) scale(${i === 2 ? 0.9 : 0.65})`}
                    d="M0 -4 L1.1 -1.2 L4 -0.9 L1.8 1 L2.4 3.8 L0 2.3 L-2.4 3.8 L-1.8 1 L-4 -0.9 L-1.1 -1.2 Z"
                    fill="#F9DF74"
                    stroke="#B5851E"
                    strokeWidth="0.5"
                  />
                ))}
                <path d="M23 58 Q50 66 77 58 L81 76 Q50 85 19 76 Z" fill="#1F5947" stroke="#E5B94C" strokeWidth="1.4" opacity="0.94" />
                <circle cx="50" cy="66" r="3" fill="#F2C94C" stroke="#8C591A" strokeWidth="0.9" />
              </svg>
            )}
          </div>
        )}
      </div>

      {/* Плавающие искры для легендарной стадии и II-тира */}
      {(visual.isLegend || visual.isTier2) && !isDrowsy && !isTurtle && !isCompact && !bare && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-5 w-2 h-2 rounded-full bg-[#F9DF74] shadow-[0_0_8px_#F2C94C] animate-pet-knit-sparkle-1"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 left-4 w-1.5 h-1.5 rounded-full bg-[#FFE999] shadow-[0_0_6px_#F2C94C] animate-pet-knit-sparkle-2"
          />
        </>
      )}

      {/* Сонные буквы zZ */}
      {isDrowsy && !isTurtle && (
        <div
          className="pointer-events-none absolute top-4 right-4 flex items-end select-none"
          aria-hidden="true"
        >
          <span className="font-display italic font-semibold text-xs text-[#5B6460]/80 drop-shadow-xs animate-pet-zzz zzz-1">
            z
          </span>
          <span className="font-display italic font-semibold text-base text-[#5B6460]/90 drop-shadow-xs -ml-0.5 animate-pet-zzz zzz-2">
            Z
          </span>
          {!isCompact && (
            <span className="font-display italic font-semibold text-xs text-[#5B6460]/75 drop-shadow-xs -ml-0.5 animate-pet-zzz zzz-3">
              z
            </span>
          )}
        </div>
      )}

      {/* Значок анимированных спиц во время вязания */}
      {isKnitting && !isDrowsy && !isTurtle && !isCompact && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-7 left-5 w-2 h-2 rounded-full bg-amber/80 animate-pet-knit-sparkle-1"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-9 right-5 w-1.5 h-1.5 rounded-full bg-sage/80 animate-pet-knit-sparkle-2"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-[#FFFFFF]/92 border border-[#E3E0D8] shadow-xs flex items-center justify-center"
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
              <g className="animate-pet-needle-left">
                <line x1="7" y1="24" x2="22" y2="7" stroke="#B87A2D" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="22.5" cy="6.5" r="2" fill="#2D6A56" />
              </g>
              <g className="animate-pet-needle-right">
                <line x1="25" y1="24" x2="10" y2="7" stroke="#B87A2D" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="9.5" cy="6.5" r="2" fill="#2D6A56" />
              </g>
              <circle cx="16" cy="22" r="4.2" fill="#2D6A56" />
              <path d="M13 21 Q16 23 19 21" stroke="#E8F1ED" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
        </>
      )}

      {/* Всплеск сердечек и звёздочек при нажатии или +1 ряде */}
      {joyBurst > 0 && (
        <div
          key={`burst-${joyBurst}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 flex items-center justify-center"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#B87A2D] animate-pet-mote-left -mr-1" fill="currentColor">
            <path d="M12 21s-6.7-4.3-9.2-8.2C1.2 10.2 2.4 6.5 6 5.6c2-.5 4 .4 5.2 2 .3.4.5.4.8 0 1.2-1.6 3.2-2.5 5.2-2 3.6.9 4.8 4.6 3.2 7.2C18.7 16.7 12 21 12 21z" />
          </svg>
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#2D6A56] animate-pet-mote-center" fill="currentColor">
            <path d="M12 2l2.4 6.2L21 10.5l-5.2 4.2 1.6 6.5L12 17.6 6.6 21.2l1.6-6.5L3 10.5l6.6-2.3L12 2z" />
          </svg>
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#B87A2D] animate-pet-mote-right -ml-1" fill="currentColor">
            <path d="M12 21s-6.7-4.3-9.2-8.2C1.2 10.2 2.4 6.5 6 5.6c2-.5 4 .4 5.2 2 .3.4.5.4.8 0 1.2-1.6 3.2-2.5 5.2-2 3.6.9 4.8 4.6 3.2 7.2C18.7 16.7 12 21 12 21z" />
          </svg>
        </div>
      )}
    </div>
  );
}
