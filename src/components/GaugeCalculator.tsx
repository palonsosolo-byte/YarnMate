import { useEffect, useState } from 'react';
import { Ruler } from 'lucide-react';
import { Project } from '../types/knitpet';

interface GaugeCalculatorProps {
  activeProject: Project | null;
  onApplyGauge: (
    projectId: string,
    targetRows: number,
    gaugeStitches10cm: number,
    gaugeRows10cm: number
  ) => void;
  onNotify: (msg: string) => void;
}

export function GaugeCalculator({
  activeProject,
  onApplyGauge,
  onNotify,
}: GaugeCalculatorProps) {
  const [sampleWidthCm, setSampleWidthCm] = useState('10');
  const [sampleHeightCm, setSampleHeightCm] = useState('10');
  const [stitches, setStitches] = useState(
    String(activeProject?.gaugeStitches10cm ?? 22)
  );
  const [rows, setRows] = useState(
    String(activeProject?.gaugeRows10cm ?? 30)
  );
  const [targetWidthCm, setTargetWidthCm] = useState('52');
  const [targetHeightCm, setTargetHeightCm] = useState('60');
  const [repeatMultiple, setRepeatMultiple] = useState('0');
  const [addEdgeStitches, setAddEdgeStitches] = useState(true);

  useEffect(() => {
    if (!activeProject) return;
    if (activeProject.gaugeStitches10cm) {
      setStitches(String(activeProject.gaugeStitches10cm));
    }
    if (activeProject.gaugeRows10cm) {
      setRows(String(activeProject.gaugeRows10cm));
    }
  }, [activeProject?.id, activeProject?.gaugeStitches10cm, activeProject?.gaugeRows10cm]);

  const sw = Math.max(1, Number.parseFloat(sampleWidthCm) || 10);
  const sh = Math.max(1, Number.parseFloat(sampleHeightCm) || 10);
  const st = Math.max(1, Number.parseFloat(stitches) || 22);
  const rw = Math.max(1, Number.parseFloat(rows) || 30);
  const tw = Math.max(1, Number.parseFloat(targetWidthCm) || 52);
  const th = Math.max(1, Number.parseFloat(targetHeightCm) || 60);
  const mult = Math.max(0, Math.round(Number.parseFloat(repeatMultiple) || 0));

  const stsPerCm = st / sw;
  const rowsPerCm = rw / sh;
  const stsPer10cm = Math.round(stsPerCm * 100) / 10;
  const rowsPer10cm = Math.round(rowsPerCm * 100) / 10;

  const rawCastOn = Math.max(1, Math.round(stsPerCm * tw));
  const alignedBody =
    mult >= 2 ? Math.max(mult, Math.round(rawCastOn / mult) * mult) : rawCastOn;
  const totalCastOn = alignedBody + (addEdgeStitches ? 2 : 0);
  const totalRows = Math.max(1, Math.round(rowsPerCm * th));

  const isCustomSample = sw !== 10 || sh !== 10;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-2">
            <Ruler className="w-5 h-5 text-sage" />
            Плотность вязания 10×10 см
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Введите замеры своего образца после ВТО — пересчитаем набор петель и количество рядов.
          </p>
        </div>

        <div className="rounded-xl border border-hairline bg-surface-alt/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">Замеры образца</span>
            <button
              type="button"
              onClick={() => {
                setSampleWidthCm('10');
                setSampleHeightCm('10');
              }}
              className={`text-[11px] font-medium cursor-pointer ${
                isCustomSample ? 'text-sage hover:underline' : 'text-ink-muted'
              }`}
            >
              {isCustomSample ? 'Сбросить на 10×10 см' : 'Стандарт 10×10 см'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-ink-muted">Ширина образца, см</span>
              <input
                type="number"
                inputMode="decimal"
                step={0.5}
                min={1}
                max={50}
                value={sampleWidthCm}
                onChange={(e) => setSampleWidthCm(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
            </label>
            <label className="block">
              <span className="text-xs text-ink-muted">Высота образца, см</span>
              <input
                type="number"
                inputMode="decimal"
                step={0.5}
                min={1}
                max={50}
                value={sampleHeightCm}
                onChange={(e) => setSampleHeightCm(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
            </label>
            <label className="block">
              <span className="text-xs text-ink-muted">Петель в образце</span>
              <input
                type="number"
                inputMode="decimal"
                step={0.5}
                min={1}
                max={200}
                value={stitches}
                onChange={(e) => setStitches(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
            </label>
            <label className="block">
              <span className="text-xs text-ink-muted">Рядов в образце</span>
              <input
                type="number"
                inputMode="decimal"
                step={0.5}
                min={1}
                max={300}
                value={rows}
                onChange={(e) => setRows(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-medium text-ink-muted">Ширина детали / обхват, см</span>
            <input
              type="number"
              inputMode="decimal"
              step={0.5}
              min={1}
              max={400}
              value={targetWidthCm}
              onChange={(e) => setTargetWidthCm(e.target.value)}
              className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-ink-muted">Высота / длина детали, см</span>
            <input
              type="number"
              inputMode="decimal"
              step={0.5}
              min={1}
              max={400}
              value={targetHeightCm}
              onChange={(e) => setTargetHeightCm(e.target.value)}
              className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-ink-muted">Кратность раппорта (0 — без округления)</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={60}
              value={repeatMultiple}
              onChange={(e) => setRepeatMultiple(e.target.value)}
              className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
            />
          </label>
          <label className="flex items-center gap-3 min-h-[44px] px-3.5 mt-5 rounded-xl border border-hairline bg-surface-alt/70 cursor-pointer hover:border-sage/50">
            <input
              type="checkbox"
              checked={addEdgeStitches}
              onChange={(e) => setAddEdgeStitches(e.target.checked)}
              className="w-4 h-4 rounded accent-sage shrink-0"
            />
            <span className="text-sm text-ink">Добавить +2 кромочные</span>
          </label>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-sage/30 bg-surface p-6 space-y-5 lg:sticky lg:top-24">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-sage">
            Результат расчёта
          </span>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            1 см = {stsPerCm.toFixed(2)} п. × {rowsPerCm.toFixed(2)} р.
            {isCustomSample ? ` (в 10 см: ${stsPer10cm} п. × ${rowsPer10cm} р.)` : ''}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-sage-soft p-4">
            <span className="text-xs text-sage font-medium">Набрать петель</span>
            <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
              {totalCastOn} п.
            </p>
          </div>
          <div className="rounded-xl bg-amber-soft p-4">
            <span className="text-xs text-amber-ink font-medium">Связать рядов</span>
            <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
              {totalRows} р.
            </p>
          </div>
        </div>

        <div className="space-y-1.5 text-sm text-ink-muted tabular-nums border-t border-hairline pt-4">
          <p>
            Без округления и кромочных:{' '}
            <strong className="text-ink">{rawCastOn} п.</strong>
          </p>
          {mult >= 2 && (
            <p>
              С учётом раппорта ×{mult}:{' '}
              <strong className="text-ink">
                {alignedBody} п. ({Math.round(alignedBody / mult)} рап.)
              </strong>
            </p>
          )}
          <p>
            Размер детали:{' '}
            <strong className="text-ink">
              {tw} × {th} см
            </strong>
          </p>
        </div>

        {activeProject && (
          <button
            type="button"
            onClick={() => {
              onApplyGauge(activeProject.id, totalRows, stsPer10cm, rowsPer10cm);
              onNotify(
                `Цель ${totalRows} р. и плотность записаны в «${activeProject.name}»`
              );
            }}
            className="w-full min-h-[46px] rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover transition-colors cursor-pointer"
          >
            Записать цель ({totalRows} р.) в «{activeProject.name}»
          </button>
        )}
      </div>
    </section>
  );
}
