import { detectYarnWeightByMeters, YARN_WEIGHTS } from '../data/catalog';
import { YarnWeight } from '../types/knitpet';

export type MeterageInputMode = 'per100g' | 'perSkein';

export interface YarnMeterageValue {
  mode: MeterageInputMode;
  weight: YarnWeight;
  weightManual: boolean;
  /** Метраж на 100 г (используется в режиме 'per100g') */
  metersPer100g: string;
  /** Вес одного мотка в граммах (используется в режиме 'perSkein') */
  gramsPerSkein: string;
  /** Метраж одного мотка в метрах (используется в режиме 'perSkein') */
  metersPerSkein: string;
}

/** Вычисляет фактический метраж на 100 г из текущего значения поля ввода */
export function resolveMetersPer100g(val: YarnMeterageValue): number {
  const fallback = YARN_WEIGHTS[val.weight].metersPer100g;
  if (val.mode === 'per100g') {
    const m = Number.parseFloat(val.metersPer100g);
    return Number.isFinite(m) && m > 0 ? Math.min(2500, Math.max(10, m)) : fallback;
  }
  const g = Number.parseFloat(val.gramsPerSkein);
  const m = Number.parseFloat(val.metersPerSkein);
  if (Number.isFinite(g) && g > 0 && Number.isFinite(m) && m > 0) {
    return Math.min(2500, Math.max(10, (m / g) * 100));
  }
  return fallback;
}

/** Создаёт начальное значение блока ввода метража и толщины */
export function createYarnMeterageValue(
  weight: YarnWeight,
  mode: MeterageInputMode = 'per100g',
  gramsPerSkein = 50,
  metersPerSkein?: number
): YarnMeterageValue {
  const defaultM100 = YARN_WEIGHTS[weight].metersPer100g;
  const resolvedSkeinMeters =
    metersPerSkein ?? Math.max(5, Math.round((defaultM100 * gramsPerSkein) / 100));
  const m100 =
    gramsPerSkein > 0 && metersPerSkein
      ? Math.round((metersPerSkein / gramsPerSkein) * 100)
      : defaultM100;

  return {
    mode,
    weight,
    weightManual: false,
    metersPer100g: String(m100),
    gramsPerSkein: String(gramsPerSkein),
    metersPerSkein: String(resolvedSkeinMeters),
  };
}

interface YarnMeterageInputProps {
  title: string;
  value: YarnMeterageValue;
  onChange: (next: YarnMeterageValue) => void;
  /** Если true — ручной выбор толщины подставляет типовой метраж этой категории */
  syncMetersOnManualWeight?: boolean;
  /** Показывать краткую справку по спицам и плотности под списком толщины */
  showWeightMeta?: boolean;
  /** Поверхность карточки ('default' для калькулятора, 'plain' внутри модального окна) */
  variant?: 'card' | 'plain';
}

/** Единый компонент ввода метража (На 100 г / За моток) с автоподбором толщины пряжи */
export function YarnMeterageInput({
  title,
  value,
  onChange,
  syncMetersOnManualWeight = false,
  showWeightMeta = true,
  variant = 'card',
}: YarnMeterageInputProps) {
  const effectiveMetersPer100g = Math.round(resolveMetersPer100g(value));
  const weightInfo = YARN_WEIGHTS[value.weight];

  const handleModeChange = (nextMode: MeterageInputMode) => {
    if (nextMode === value.mode) return;
    if (nextMode === 'perSkein') {
      const gRaw = Number.parseFloat(value.gramsPerSkein);
      const grams = Number.isFinite(gRaw) && gRaw > 0 ? gRaw : 50;
      const m100 = resolveMetersPer100g(value);
      const skeinMeters = Math.max(5, Math.round((m100 * grams) / 100));
      onChange({
        ...value,
        mode: 'perSkein',
        gramsPerSkein: String(Math.round(grams)),
        metersPerSkein: String(skeinMeters),
      });
    } else {
      const m100 = Math.round(resolveMetersPer100g(value));
      onChange({
        ...value,
        mode: 'per100g',
        metersPer100g: String(m100),
      });
    }
  };

  const handleMeters100Change = (raw: string) => {
    const parsed = Number.parseFloat(raw);
    const nextWeight =
      Number.isFinite(parsed) && parsed > 0
        ? detectYarnWeightByMeters(parsed)
        : value.weight;
    onChange({
      ...value,
      metersPer100g: raw,
      weight: nextWeight,
      weightManual: false,
    });
  };

  const handleSkeinChange = (nextGrams: string, nextMeters: string) => {
    const g = Number.parseFloat(nextGrams);
    const m = Number.parseFloat(nextMeters);
    const nextWeight =
      Number.isFinite(g) && g > 0 && Number.isFinite(m) && m > 0
        ? detectYarnWeightByMeters((m / g) * 100)
        : value.weight;
    onChange({
      ...value,
      gramsPerSkein: nextGrams,
      metersPerSkein: nextMeters,
      weight: nextWeight,
      weightManual: false,
    });
  };

  const handleManualWeightChange = (nextWeight: YarnWeight) => {
    if (syncMetersOnManualWeight) {
      const defaultM100 = YARN_WEIGHTS[nextWeight].metersPer100g;
      const gRaw = Number.parseFloat(value.gramsPerSkein);
      const grams = Number.isFinite(gRaw) && gRaw > 0 ? gRaw : 50;
      onChange({
        ...value,
        weight: nextWeight,
        weightManual: true,
        metersPer100g: String(defaultM100),
        metersPerSkein: String(Math.max(5, Math.round((defaultM100 * grams) / 100))),
      });
    } else {
      onChange({
        ...value,
        weight: nextWeight,
        weightManual: true,
      });
    }
  };

  const wrapperClass =
    variant === 'card'
      ? 'rounded-xl border border-hairline bg-surface-alt/60 p-4 space-y-3'
      : 'space-y-3';

  return (
    <div className={wrapperClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink">{title}</span>
        <div
          className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-surface-muted border border-hairline"
          role="group"
          aria-label="Формат ввода метража"
        >
          {(
            [
              ['per100g', 'На 100 г'],
              ['perSkein', 'За моток'],
            ] as const
          ).map(([key, label]) => {
            const active = value.mode === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => handleModeChange(key)}
                className={`min-h-[32px] px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {value.mode === 'per100g' ? (
        <label className="block">
          <span className="text-xs text-ink-muted">Метраж, м / 100 г</span>
          <input
            type="number"
            inputMode="numeric"
            min={10}
            max={2500}
            value={value.metersPer100g}
            onChange={(e) => handleMeters100Change(e.target.value)}
            className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
          />
        </label>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs text-ink-muted">Вес мотка, г</span>
            <input
              type="number"
              inputMode="numeric"
              min={5}
              max={1000}
              value={value.gramsPerSkein}
              onChange={(e) => handleSkeinChange(e.target.value, value.metersPerSkein)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </label>
          <label className="block">
            <span className="text-xs text-ink-muted">Метраж мотка, м</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={5000}
              value={value.metersPerSkein}
              onChange={(e) => handleSkeinChange(value.gramsPerSkein, e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </label>
        </div>
      )}

      <label className="block">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs text-ink-muted">Толщина пряжи</span>
          <span className="text-[11px] text-sage tabular-nums">
            = {effectiveMetersPer100g} м / 100 г ·{' '}
            {value.weightManual ? 'выбрано вручную' : 'подобрана автоматически'}
          </span>
        </div>
        <select
          value={value.weight}
          onChange={(e) => handleManualWeightChange(e.target.value as YarnWeight)}
          className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink cursor-pointer"
        >
          {(Object.keys(YARN_WEIGHTS) as YarnWeight[]).map((k) => (
            <option key={k} value={k}>
              {YARN_WEIGHTS[k].label}
            </option>
          ))}
        </select>
        {showWeightMeta && (
          <span className="mt-1.5 block text-[11px] text-ink-muted tabular-nums">
            {weightInfo.metersRange} · спицы {weightInfo.needleRange} · {weightInfo.gaugeRange}
          </span>
        )}
      </label>
    </div>
  );
}
