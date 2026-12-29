import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Camera,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Minus,
  Plus,
  Ruler,
  Trash2,
  X,
} from 'lucide-react';
import {
  AgeGroup,
  detectYarnWeightByMeters,
  estimateYarnDetailed,
  FRAME_CATALOG,
  getDefaultSizePreset,
  getPetLevelInfo,
  getPetStageVisual,
  PET_CATALOG,
  PROJECT_SIZING,
  PROJECT_TYPES,
  RARITY_META,
  YARN_WEIGHTS,
} from '../data/catalog';
import { compressImageFile, getPhoto, savePhoto } from '../storage/idb';
import { formatDateKey } from '../storage/storage';
import {
  AppState,
  Project,
  ProjectStatus,
  ProjectType,
  ProjectYarnSlot,
  WallFrame,
  YarnStashItem,
} from '../types/knitpet';
import { FrameArtImage } from './FrameArtImage';
import { GaugeCalculator } from './GaugeCalculator';
import { MiniMarkdown } from './MiniMarkdown';
import {
  createYarnMeterageValue,
  resolveMetersPer100g,
  YarnMeterageInput,
  YarnMeterageValue,
} from './YarnMeterageInput';
import { YarnStashView } from './YarnStashView';
import {
  exportProjectPng,
  getProjectSessionStats,
  pluralEvenings,
} from '../utils/exportCards';

export interface YarnEstimatePayload {
  grams: number;
  meters: number;
  plannedSkeins?: number;
  primaryYarn?: ProjectYarnSlot;
  secondaryYarn?: ProjectYarnSlot | null;
  yarnBlendSummary?: string;
}

interface ProjectsViewProps {
  state: AppState;
  activeProject: Project | null;
  openCreateModalSignal: number;
  onSaveProject: (project: Project, isNew: boolean) => void;
  onDeleteProject: (id: string) => void;
  onSelectProjectAndCount: (id: string) => void;
  onSetProjectStatus: (
    id: string,
    status: ProjectStatus,
    deduction?: { stashItemId?: string; skeins?: number; returnToStash?: boolean }
  ) => void;
  onApplyYarnEstimate: (projectId: string, payload: YarnEstimatePayload) => void;
  onApplyGauge: (
    projectId: string,
    targetRows: number,
    gaugeStitches10cm: number,
    gaugeRows10cm: number
  ) => void;
  onSaveYarn: (item: YarnStashItem, isNew: boolean) => void;
  onDeleteYarn: (id: string) => void;
  onAdjustYarnUsed: (id: string, deltaUsed: number) => void;
  onApplyYarnToProject: (item: YarnStashItem) => void;
  onPrintProject: (project: Project) => void;
  onPrintStash: () => void;
  onNotify: (msg: string) => void;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'В работе',
  paused: 'На паузе',
  done: 'Готово',
};

function ProjectPhotoThumb({
  photoId,
  alt,
  className = '',
}: {
  photoId?: string;
  alt: string;
  className?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!photoId) {
      setSrc(null);
      return;
    }
    getPhoto(photoId)
      .then((res) => {
        if (mounted) setSrc(res);
      })
      .catch(() => {
        if (mounted) setSrc(null);
      });
    return () => {
      mounted = false;
    };
  }, [photoId]);

  if (!src) {
    return (
      <div className={`knit-pattern-swatch flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 64 64" className="w-10 h-10 text-sage/60" fill="none">
          <circle cx="32" cy="34" r="18" stroke="currentColor" strokeWidth="2.5" />
          <path d="M18 30 Q32 20 46 30 M16 38 Q32 28 48 38" stroke="currentColor" strokeWidth="2" />
          <path d="M12 52 L52 12" stroke="#B87A2D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <img src={src} alt={alt} referrerPolicy="no-referrer" className={`object-cover ${className}`} />
  );
}

export function ProjectsView({
  state,
  activeProject,
  openCreateModalSignal,
  onSaveProject,
  onDeleteProject,
  onSelectProjectAndCount,
  onSetProjectStatus,
  onApplyYarnEstimate,
  onApplyGauge,
  onSaveYarn,
  onDeleteYarn,
  onAdjustYarnUsed,
  onApplyYarnToProject,
  onPrintProject,
  onPrintStash,
  onNotify,
}: ProjectsViewProps) {
  const [subTab, setSubTab] = useState<'list' | 'stash' | 'calc' | 'wall'>('list');
  const [calcMode, setCalcMode] = useState<'yarn' | 'gauge'>('yarn');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [editing, setEditing] = useState<Project | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [finishingProject, setFinishingProject] = useState<Project | null>(null);
  const [reopeningProject, setReopeningProject] = useState<Project | null>(null);
  const [finishDeductEnabled, setFinishDeductEnabled] = useState(true);
  const [finishYarnId, setFinishYarnId] = useState('');
  const [finishSkeins, setFinishSkeins] = useState('1');

  const initialCalcType: ProjectType = activeProject?.type ?? 'sweater';
  const initialCalcPreset = getDefaultSizePreset(initialCalcType, 'adult');
  const [calcType, setCalcType] = useState<ProjectType>(initialCalcType);
  const [calcAgeGroup, setCalcAgeGroup] = useState<AgeGroup>('adult');
  const [calcPresetId, setCalcPresetId] = useState<string>(initialCalcPreset.id);
  const [calcPrimaryCm, setCalcPrimaryCm] = useState<string>(String(initialCalcPreset.primaryCm));
  const [calcSecondaryCm, setCalcSecondaryCm] = useState<string>(String(initialCalcPreset.secondaryCm));
  const [calcNeedle, setCalcNeedle] = useState<number>(activeProject?.needleSize ?? 4.0);
  const [calcFirstStashId, setCalcFirstStashId] = useState<string>('');
  const [calcFirstYarn, setCalcFirstYarn] = useState<YarnMeterageValue>(() =>
    createYarnMeterageValue('dk', 'per100g', 50)
  );
  const [calcStrands, setCalcStrands] = useState<number>(1);
  const [calcSameYarn, setCalcSameYarn] = useState<boolean>(true);
  const [calcSecondStashId, setCalcSecondStashId] = useState<string>('');
  const [calcSecondYarn, setCalcSecondYarn] = useState<YarnMeterageValue>(() =>
    createYarnMeterageValue('lace', 'per100g', 50)
  );
  const [calcSecondStrands, setCalcSecondStrands] = useState<number>(1);

  const stashList = state.yarnStash ?? [];
  const firstStashItem = calcFirstStashId
    ? stashList.find((y) => y.id === calcFirstStashId) ?? null
    : null;
  const secondStashItem = calcSecondStashId
    ? stashList.find((y) => y.id === calcSecondStashId) ?? null
    : null;

  const handleSelectStashForCalc = (slot: 1 | 2, stashId: string) => {
    if (slot === 1) {
      setCalcFirstStashId(stashId);
    } else {
      setCalcSecondStashId(stashId);
    }
    const found = stashList.find((y) => y.id === stashId);
    if (!found) return;
    const detected =
      found.gramsPerSkein > 0 && found.metersPerSkein > 0
        ? detectYarnWeightByMeters((found.metersPerSkein / found.gramsPerSkein) * 100)
        : found.weight;
    const nextVal: YarnMeterageValue = {
      ...createYarnMeterageValue(found.weight, 'perSkein', found.gramsPerSkein, found.metersPerSkein),
      weightManual: found.weight !== detected,
    };
    if (slot === 1) {
      setCalcFirstYarn(nextVal);
    } else {
      setCalcSecondYarn(nextVal);
    }
  };

  const maxSecondStrands = Math.max(1, calcStrands - 1);
  const effectiveSecondStrands = Math.min(maxSecondStrands, Math.max(1, calcSecondStrands));
  const effectiveFirstStrands = Math.max(1, calcStrands - effectiveSecondStrands);
  const effectiveFirstMeters = resolveMetersPer100g(calcFirstYarn);
  const effectiveSecondMeters = resolveMetersPer100g(calcSecondYarn);

  const isMixedMode = calcStrands >= 2 && !calcSameYarn;

  const sizingConfig = PROJECT_SIZING[calcType];
  const agePresets = sizingConfig.presets[calcAgeGroup];
  const activePreset =
    agePresets.find((p) => p.id === calcPresetId) ?? getDefaultSizePreset(calcType, calcAgeGroup);

  const parsedPrimary = Number.parseFloat(calcPrimaryCm);
  const parsedSecondary = Number.parseFloat(calcSecondaryCm);
  const effectivePrimaryCm = Number.isFinite(parsedPrimary)
    ? Math.min(sizingConfig.primaryMax, Math.max(sizingConfig.primaryMin, parsedPrimary))
    : activePreset.primaryCm;
  const effectiveSecondaryCm = Number.isFinite(parsedSecondary)
    ? Math.min(sizingConfig.secondaryMax, Math.max(sizingConfig.secondaryMin, parsedSecondary))
    : activePreset.secondaryCm;
  const isCustomDimensions =
    effectivePrimaryCm !== activePreset.primaryCm ||
    effectiveSecondaryCm !== activePreset.secondaryCm;

  const calcResult = estimateYarnDetailed(
    calcType,
    activePreset,
    calcNeedle,
    calcFirstYarn.weight,
    effectivePrimaryCm,
    effectiveSecondaryCm,
    calcStrands,
    isMixedMode
      ? {
          weight: calcSecondYarn.weight,
          metersPer100g: effectiveSecondMeters,
          strands: effectiveSecondStrands,
        }
      : undefined,
    effectiveFirstMeters
  );

  const firstLabelGrams = Math.max(
    1,
    Math.round(Number.parseFloat(calcFirstYarn.gramsPerSkein) || firstStashItem?.gramsPerSkein || 50)
  );
  const secondLabelGrams = Math.max(
    1,
    Math.round(Number.parseFloat(calcSecondYarn.gramsPerSkein) || secondStashItem?.gramsPerSkein || 50)
  );
  const firstNeededGrams = isMixedMode ? calcResult.primaryBreakdown.grams : calcResult.grams;
  const firstNeededSkeins = Math.max(1, Math.ceil(firstNeededGrams / firstLabelGrams));
  const firstNeededSkeinsPerStrand = Math.max(
    1,
    Math.ceil(calcResult.gramsPerStrand / firstLabelGrams)
  );
  const secondNeededGrams = isMixedMode && calcResult.secondaryBreakdown
    ? calcResult.secondaryBreakdown.grams
    : 0;
  const secondNeededSkeins = isMixedMode && calcResult.secondaryBreakdown
    ? Math.max(1, Math.ceil(secondNeededGrams / secondLabelGrams))
    : 0;

  const formatSkeins = (n: number) =>
    Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');

  const stockChecks = (() => {
    const map = new Map<
      string,
      { item: YarnStashItem; neededSkeins: number; label: string }
    >();
    if (firstStashItem) {
      map.set(firstStashItem.id, {
        item: firstStashItem,
        neededSkeins: firstNeededSkeins,
        label: isMixedMode ? 'Пряжа 1' : firstStashItem.brand,
      });
    }
    if (isMixedMode && secondStashItem) {
      const existing = map.get(secondStashItem.id);
      if (existing) {
        map.set(secondStashItem.id, {
          item: secondStashItem,
          neededSkeins: existing.neededSkeins + secondNeededSkeins,
          label: `${secondStashItem.brand} (обе нити)`,
        });
      } else {
        map.set(secondStashItem.id, {
          item: secondStashItem,
          neededSkeins: secondNeededSkeins,
          label: 'Пряжа 2',
        });
      }
    }
    return Array.from(map.values()).map(({ item, neededSkeins, label }) => {
      const available = Math.max(0, Math.round((item.skeinsTotal - item.skeinsUsed) * 10) / 10);
      const diff = Math.round((available - neededSkeins) * 10) / 10;
      const status: 'ok' | 'tight' | 'short' =
        diff < 0 ? 'short' : diff < 1 ? 'tight' : 'ok';
      return { item, neededSkeins, available, diff, status, label };
    });
  })();

  const pluralStrands = (n: number) => {
    if (n === 1) return 'нить';
    if (n >= 2 && n <= 4) return 'нити';
    return 'нитей';
  };

  const applyPresetSelection = (type: ProjectType, age: AgeGroup, presetId?: string) => {
    const list = PROJECT_SIZING[type].presets[age];
    const preset =
      (presetId ? list.find((p) => p.id === presetId) : undefined) ??
      getDefaultSizePreset(type, age);
    setCalcPresetId(preset.id);
    setCalcPrimaryCm(String(preset.primaryCm));
    setCalcSecondaryCm(String(preset.secondaryCm));
  };

  const handleCalcTypeChange = (nextType: ProjectType) => {
    setCalcType(nextType);
    applyPresetSelection(nextType, calcAgeGroup);
  };

  const handleCalcAgeChange = (nextAge: AgeGroup) => {
    setCalcAgeGroup(nextAge);
    applyPresetSelection(calcType, nextAge);
  };

  const handleCalcPresetChange = (nextPresetId: string) => {
    applyPresetSelection(calcType, calcAgeGroup, nextPresetId);
  };

  const handleResetDimensions = () => {
    setCalcPrimaryCm(String(activePreset.primaryCm));
    setCalcSecondaryCm(String(activePreset.secondaryCm));
  };

  useEffect(() => {
    if (openCreateModalSignal > 0) {
      openNewProjectModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateModalSignal]);

  // Prevent background page scrolling while project modal is open and close on Escape
  useEffect(() => {
    if (!editing) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditing(null);
        setSubmitAttempted(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [editing]);

  const openNewProjectModal = () => {
    const startLvl = Math.max(
      1,
      Math.min(10, state.projects.length > 0 ? state.projects[0].endPetLevel ?? 1 : 1)
    );
    setIsNewModal(true);
    setSubmitAttempted(false);
    setEditing({
      id: `proj-${Date.now()}`,
      name: '',
      type: 'sweater',
      status: 'active',
      startDate: formatDateKey(),
      targetRows: 100,
      needleSize: 4.0,
      yarnBrand: '',
      yarnColor: '',
      notes: '',
      rows: 0,
      sections: 1,
      repeats: 1,
      sectionLabel: 'Секция',
      repeatLabel: 'Повтор',
      story: { recipient: '', occasion: '', soundtrack: '', memory: '' },
      reminders: [],
      photoIds: [],
      startPetLevel: startLvl,
      wallFrameId: state.pet.activeFrame,
      pdfIds: [],
      createdAt: Date.now(),
    });
  };

  const handlePhotoUpload = async (project: Project, file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      const photoId = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await savePhoto(photoId, dataUrl);
      const updated: Project = {
        ...project,
        photoIds: [...project.photoIds, photoId],
        coverPhotoId: photoId,
      };
      onSaveProject(updated, false);
      if (editing && editing.id === project.id) {
        setEditing(updated);
      }
      onNotify('Фото добавлено к проекту');
    } catch {
      onNotify('Не удалось сохранить фотографию');
    }
  };

  const handleShareWallCard = async (project: Project) => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1180;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frameId: WallFrame = state.pet.activeFrame;
    const frame = FRAME_CATALOG.find((f) => f.id === frameId) ?? FRAME_CATALOG[0];
    const { evenings } = getProjectSessionStats(project, state);

    ctx.fillStyle = '#F7F6F3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(42, 42, canvas.width - 84, canvas.height - 84);
    ctx.strokeStyle = frame.canvasStroke;
    ctx.lineWidth = frame.id === 'botanical' || frame.id === 'amber' ? 10 : 4;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    const photoData = project.coverPhotoId ? await getPhoto(project.coverPhotoId) : null;
    ctx.save();
    ctx.beginPath();
    ctx.rect(86, 86, 728, 540);
    ctx.clip();
    if (photoData) {
      const img = new Image();
      await new Promise<void>((res) => {
        img.onload = () => res();
        img.onerror = () => res();
        img.src = photoData;
      });
      const ratio = Math.max(728 / img.width, 540 / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      ctx.drawImage(img, 86 + (728 - w) / 2, 86 + (540 - h) / 2, w, h);
    } else {
      ctx.fillStyle = '#EAE6DC';
      ctx.fillRect(86, 86, 728, 540);
      ctx.strokeStyle = 'rgba(45,106,86,0.22)';
      ctx.lineWidth = 3;
      for (let x = 100; x < 820; x += 48) {
        for (let y = 100; y < 620; y += 48) {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#2D6A56';
      ctx.font = '600 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(PROJECT_TYPES[project.type].label, 450, 366);
    }
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E2522';
    ctx.font = '700 42px Georgia, serif';
    ctx.fillText(project.name.slice(0, 34), 86, 700);

    ctx.fillStyle = '#5B6460';
    ctx.font = '500 22px system-ui, sans-serif';
    const storyLine = [
      project.story?.recipient ? `Для: ${project.story.recipient}` : '',
      evenings > 0 ? pluralEvenings(evenings) : '',
      `Спицы ${project.needleSize} мм`,
    ]
      .filter(Boolean)
      .join(' · ');
    ctx.fillText(storyLine, 86, 744);

    if (project.story?.memory) {
      ctx.fillStyle = '#1E2522';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText(`«${project.story.memory.slice(0, 48)}»`, 86, 796);
    }

    const growth = Math.max(0, (project.endPetLevel ?? project.startPetLevel) - project.startPetLevel);
    ctx.fillStyle = '#2D6A56';
    ctx.font = '700 52px system-ui, sans-serif';
    ctx.fillText(`${project.rows} рядов`, 86, 900);

    ctx.fillStyle = '#B87A2D';
    ctx.font = '700 38px system-ui, sans-serif';
    ctx.fillText(`+${growth} ур. питомца`, 86, 962);

    ctx.fillStyle = '#5B6460';
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillText(`Связано вместе с ${state.pet.name} · YarnMate`, 86, 1068);

    const petLevel = getPetLevelInfo(
      state.totalRowsAllTime,
      state.pet.hasChosenStarter,
      state.pet.hatchedAtTotalRows
    ).level;
    const petVisual = getPetStageVisual(
      state.pet.species,
      project.endPetLevel ?? petLevel
    );
    const petImg = new Image();
    petImg.crossOrigin = 'anonymous';
    await new Promise<void>((res) => {
      petImg.onload = () => res();
      petImg.onerror = () => res();
      petImg.src = petVisual.image;
    });
    if (petImg.complete && petImg.naturalWidth > 0) {
      ctx.save();
      ctx.fillStyle = '#F7F6F3';
      ctx.beginPath();
      ctx.arc(715, 960, 104, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();
      ctx.drawImage(petImg, 611, 856, 208, 208);
      ctx.restore();
    }

    const link = document.createElement('a');
    link.download = `yarnmate-${project.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onNotify('Открытка со стены работ скачана');
  };

  const filteredProjects = state.projects.filter((p) =>
    statusFilter === 'all' ? true : p.status === statusFilter
  );

  const finishedProjects = state.projects.filter((p) => p.status === 'done');
  const activeFrame = FRAME_CATALOG.find((f) => f.id === state.pet.activeFrame) ?? FRAME_CATALOG[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-muted self-start">
          {([
            ['list', 'Мои проекты'],
            ['stash', `Склад пряжи (${(state.yarnStash ?? []).length})`],
            ['calc', 'Калькулятор'],
            ['wall', `Стена работ (${finishedProjects.length})`],
          ] as const).map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                subTab === key
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {subTab === 'list' && (
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
              aria-label="Фильтр по статусу"
              className="px-3 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink focus:outline-none cursor-pointer"
            >
              <option value="all">Все статусы</option>
              <option value="active">В работе</option>
              <option value="paused">На паузе</option>
              <option value="done">Готово</option>
            </select>

            <button
              type="button"
              onClick={openNewProjectModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage text-white text-xs sm:text-sm font-medium hover:bg-sage-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Новый проект
            </button>
          </div>
        )}
      </div>

      {/* PROJECTS LIST */}
      {subTab === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project) => {
            const pct =
              project.targetRows > 0
                ? Math.min(100, Math.round((project.rows / project.targetRows) * 100))
                : 0;
            const isCurrent = state.activeProjectId === project.id;

            return (
              <article
                key={project.id}
                className={`rounded-2xl border bg-surface overflow-hidden flex flex-col justify-between transition-colors ${
                  isCurrent ? 'border-sage/60' : 'border-hairline'
                }`}
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden">
                    <ProjectPhotoThumb
                      photoId={project.coverPhotoId}
                      alt={project.name}
                      className="w-full h-full"
                    />
                    <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface/92 backdrop-blur-xs text-xs font-medium text-ink shadow-xs hover:bg-surface cursor-pointer">
                      <Camera className="w-3.5 h-3.5" />
                      Фото
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handlePhotoUpload(project, f);
                        }}
                      />
                    </label>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                          {project.name}
                        </h3>
                        <p className="mt-1 text-xs text-ink-muted">
                          {PROJECT_TYPES[project.type].label}
                          <span aria-hidden="true"> · </span>
                          {STATUS_LABELS[project.status]}
                          <span aria-hidden="true"> · </span>
                          Спицы {project.needleSize} мм
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewModal(false);
                          setEditing({ ...project, story: { ...(project.story ?? {}) } });
                        }}
                        aria-label="Редактировать проект"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer shrink-0"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 text-xs text-ink-muted space-y-0.5">
                      {(project.yarnBrand || project.yarnColor) && (
                        <p>
                          Пряжа: <span className="text-ink">{project.yarnBrand}</span>
                          {project.yarnColor ? ` (${project.yarnColor})` : ''}
                          {project.yarnDeducted && project.deductedSkeins
                            ? ` · списано ${project.deductedSkeins} мот.`
                            : project.plannedSkeins
                              ? ` · план ${project.plannedSkeins} мот.`
                              : ''}
                        </p>
                      )}
                      {project.secondaryYarn && (
                        <p>
                          Пряжа 2: <span className="text-ink">{project.secondaryYarn.brand}</span>
                          {project.secondaryYarn.colorName ? ` (${project.secondaryYarn.colorName})` : ''}
                          {project.secondaryYarn.plannedSkeins
                            ? ` · план ${project.secondaryYarn.plannedSkeins} мот.`
                            : ''}
                          {` · ${project.secondaryYarn.strands} ${pluralStrands(project.secondaryYarn.strands)}`}
                        </p>
                      )}
                      {project.yarnBlendSummary && (
                        <p className="text-[11px] text-sage">{project.yarnBlendSummary}</p>
                      )}
                      {project.gaugeStitches10cm && project.gaugeRows10cm && (
                        <p className="tabular-nums">
                          Плотность: <span className="text-ink">{project.gaugeStitches10cm} п. × {project.gaugeRows10cm} р.</span> / 10 см
                        </p>
                      )}
                      {project.story?.recipient && (
                        <p>
                          Для кого: <span className="text-ink">{project.story.recipient}</span>
                          {project.story.occasion ? ` · ${project.story.occasion}` : ''}
                        </p>
                      )}
                      {(project.estimatedGrams || project.actualGrams !== undefined) && (
                        <p className="tabular-nums">
                          Расход по рядам: <span className="text-ink">{project.actualGrams ?? 0} г</span> ({pct}%) / {project.estimatedGrams ?? '—'} г расчёт
                          {project.actualMeters ? ` (${project.actualMeters} м)` : ''}
                        </p>
                      )}
                      <p className="tabular-nums">Старт: {project.startDate}</p>
                    </div>

                    {project.targetRows > 0 && (
                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-ink-muted">Прогресс</span>
                          <span className="font-mono font-medium text-ink tabular-nums">
                            {project.rows} / {project.targetRows} р. ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                          <div className="h-full bg-sage" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}

                    {project.notes && (
                      <div className="mt-4 pt-3 border-t border-hairline">
                        <MiniMarkdown text={project.notes} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-hairline bg-surface-alt flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProjectAndCount(project.id)}
                      className="px-3.5 py-2 rounded-lg bg-sage text-white text-xs font-medium hover:bg-sage-hover transition-colors cursor-pointer"
                    >
                      {isCurrent ? 'Открыть счётчик' : 'Считать здесь'}
                    </button>
                    {project.status !== 'done' ? (
                      <button
                        type="button"
                        onClick={() => {
                          const stash = state.yarnStash ?? [];
                          if (stash.length > 0 && !project.yarnDeducted) {
                            const linked = project.stashItemId
                              ? stash.find((y) => y.id === project.stashItemId)
                              : undefined;
                            const fallback = linked ?? stash.find((y) => y.skeinsTotal - y.skeinsUsed > 0) ?? stash[0];
                            setFinishDeductEnabled(Boolean(linked));
                            setFinishYarnId(fallback?.id ?? '');
                            setFinishSkeins(String(project.plannedSkeins ?? 1));
                            setFinishingProject(project);
                          } else {
                            onSetProjectStatus(project.id, 'done');
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-sage" />
                        Завершить
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (project.yarnDeducted && (project.deductedSkeins ?? 0) > 0) {
                            setReopeningProject(project);
                          } else {
                            onSetProjectStatus(project.id, 'active');
                          }
                        }}
                        className="px-3 py-2 rounded-lg border border-hairline bg-surface text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
                      >
                        В работу
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        exportProjectPng(project, state).then(() =>
                          onNotify('Карточка проекта сохранена в PNG')
                        );
                      }}
                      title="Скачать карточку PNG"
                      aria-label="Скачать карточку PNG"
                      className="inline-flex items-center gap-1 px-2 h-8 rounded-lg border border-hairline bg-surface text-[11px] font-medium text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrintProject(project)}
                      title="Сохранить паспорт в PDF"
                      aria-label="Сохранить паспорт в PDF"
                      className="inline-flex items-center gap-1 px-2 h-8 rounded-lg border border-hairline bg-surface text-[11px] font-medium text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDF
                    </button>
                    {state.projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        aria-label="Удалить проект"
                        className="p-2 rounded-lg text-ink-muted hover:text-rust hover:bg-surface-muted cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* YARN CALCULATOR */}
      {subTab === 'stash' && (
        <YarnStashView
          stash={state.yarnStash ?? []}
          projects={state.projects}
          activeProject={activeProject}
          onSaveYarn={onSaveYarn}
          onDeleteYarn={onDeleteYarn}
          onAdjustUsed={onAdjustYarnUsed}
          onApplyToProject={onApplyYarnToProject}
          onPrintStash={onPrintStash}
        />
      )}

      {subTab === 'calc' && (
        <div className="space-y-5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-muted border border-hairline">
            <button
              type="button"
              onClick={() => setCalcMode('yarn')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                calcMode === 'yarn' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Calculator className="w-4 h-4" />
              Расход пряжи
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('gauge')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                calcMode === 'gauge' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Ruler className="w-4 h-4" />
              Плотность 10×10 см
            </button>
          </div>

          {calcMode === 'gauge' ? (
            <GaugeCalculator
              activeProject={activeProject}
              onApplyGauge={onApplyGauge}
              onNotify={onNotify}
            />
          ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink flex items-center gap-2">
                <Calculator className="w-5 h-5 text-sage" />
                Калькулятор пряжи
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Быстрая оценка расхода в граммах и метрах с запасом 5–10% на образец и швы.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Тип изделия</span>
                <select
                  value={calcType}
                  onChange={(e) => handleCalcTypeChange(e.target.value as ProjectType)}
                  className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                >
                  {Object.entries(PROJECT_TYPES).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="block text-xs font-medium text-ink-muted">Возрастная группа</span>
                <div className="mt-1.5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-muted border border-hairline">
                  {(
                    [
                      ['adult', 'Взрослый'],
                      ['child', 'Детский'],
                    ] as const
                  ).map(([key, label]) => {
                    const active = calcAgeGroup === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleCalcAgeChange(key)}
                        aria-pressed={active}
                        className={`min-h-[36px] rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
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

              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-ink-muted">
                  {sizingConfig.sizeFieldLabel}
                </span>
                <select
                  value={activePreset.id}
                  onChange={(e) => handleCalcPresetChange(e.target.value)}
                  className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                >
                  {agePresets.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="sm:col-span-2 rounded-xl border border-hairline bg-surface-alt/60 p-4 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-ink">
                    Уточнить размеры в см (необязательно)
                  </span>
                  {isCustomDimensions && (
                    <button
                      type="button"
                      onClick={handleResetDimensions}
                      className="text-xs font-medium text-sage hover:underline cursor-pointer"
                    >
                      Сбросить к стандарту
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-ink-muted">
                      {sizingConfig.primaryLabel}
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={sizingConfig.primaryMin}
                      max={sizingConfig.primaryMax}
                      value={calcPrimaryCm}
                      onChange={(e) => setCalcPrimaryCm(e.target.value)}
                      className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs text-ink-muted">
                      {sizingConfig.secondaryLabel}
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={sizingConfig.secondaryMin}
                      max={sizingConfig.secondaryMax}
                      value={calcSecondaryCm}
                      onChange={(e) => setCalcSecondaryCm(e.target.value)}
                      className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-sage/30"
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2 space-y-2.5">
                {stashList.length > 0 && (
                  <label className="block">
                    <span className="text-xs font-medium text-ink-muted">
                      Подставить основную пряжу со склада
                    </span>
                    <select
                      value={calcFirstStashId}
                      onChange={(e) => handleSelectStashForCalc(1, e.target.value)}
                      className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                    >
                      <option value="">Свои параметры (без привязки к складу)</option>
                      {stashList.map((y) => {
                        const left = Math.max(0, Math.round((y.skeinsTotal - y.skeinsUsed) * 10) / 10);
                        return (
                          <option key={y.id} value={y.id}>
                            {y.brand}{y.colorName ? ` (${y.colorName})` : ''} · {y.metersPerSkein} м/{y.gramsPerSkein} г · ост. {formatSkeins(left)} мот.
                          </option>
                        );
                      })}
                    </select>
                  </label>
                )}
                <YarnMeterageInput
                  title="Основная пряжа"
                  value={calcFirstYarn}
                  onChange={setCalcFirstYarn}
                  syncMetersOnManualWeight
                />
              </div>

              <div className="sm:col-span-2">
                <span className="block text-xs font-medium text-ink-muted">
                  Количество нитей
                </span>
                <div className="mt-1.5 flex items-center justify-between gap-2 p-1 rounded-xl border border-hairline bg-surface-alt">
                  <button
                    type="button"
                    aria-label="Уменьшить количество нитей"
                    disabled={calcStrands <= 1}
                    onClick={() => setCalcStrands((prev) => Math.max(1, prev - 1))}
                    className="w-10 h-10 rounded-lg border border-hairline bg-surface text-ink flex items-center justify-center hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-semibold text-ink tabular-nums whitespace-nowrap">
                    {calcStrands} {pluralStrands(calcStrands)}
                  </span>
                  <button
                    type="button"
                    aria-label="Увеличить количество нитей"
                    disabled={calcStrands >= 8}
                    onClick={() => setCalcStrands((prev) => Math.min(8, prev + 1))}
                    className="w-10 h-10 rounded-lg border border-hairline bg-surface text-ink flex items-center justify-center hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {calcStrands > 1 && (
                  <span className="mt-1.5 block text-[11px] text-sage tabular-nums">
                    В {calcStrands} {pluralStrands(calcStrands)}: ~{calcResult.combinedYarn.effectiveMetersPer100g} м / 100 г · ближе к «{calcResult.combinedYarn.matchedInfo.label}» · спицы {calcResult.combinedYarn.matchedInfo.needleRange}
                  </span>
                )}
              </div>

              <div className="sm:col-span-2 space-y-3">
                <label
                  className={`flex items-center gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-hairline bg-surface-alt/70 transition-opacity ${
                    calcStrands < 2 ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:border-sage/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={calcSameYarn}
                    disabled={calcStrands < 2}
                    onChange={(e) => setCalcSameYarn(e.target.checked)}
                    className="w-4 h-4 rounded accent-sage cursor-pointer disabled:cursor-not-allowed shrink-0"
                  />
                  <span className="text-sm text-ink">
                    Используется одинаковая пряжа
                  </span>
                  {calcStrands < 2 && (
                    <span className="ml-auto text-[11px] text-ink-muted whitespace-nowrap">
                      Доступно от 2 нитей
                    </span>
                  )}
                </label>

                {isMixedMode && (
                  <div className="rounded-xl border border-hairline bg-surface-alt/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-ink">
                        Параметры второй пряжи
                      </span>
                      <span className="text-[11px] text-ink-muted tabular-nums">
                        Пряжа 1: {effectiveFirstStrands} · Пряжа 2: {effectiveSecondStrands} (всего {calcStrands})
                      </span>
                    </div>

                    {stashList.length > 0 && (
                      <label className="block">
                        <span className="text-xs text-ink-muted">
                          Подставить вторую пряжу со склада
                        </span>
                        <select
                          value={calcSecondStashId}
                          onChange={(e) => handleSelectStashForCalc(2, e.target.value)}
                          className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface text-sm text-ink cursor-pointer"
                        >
                          <option value="">Свои параметры (без привязки к складу)</option>
                          {stashList.map((y) => {
                            const left = Math.max(0, Math.round((y.skeinsTotal - y.skeinsUsed) * 10) / 10);
                            return (
                              <option key={y.id} value={y.id}>
                                {y.brand}{y.colorName ? ` (${y.colorName})` : ''} · {y.metersPerSkein} м/{y.gramsPerSkein} г · ост. {formatSkeins(left)} мот.
                              </option>
                            );
                          })}
                        </select>
                      </label>
                    )}

                    <YarnMeterageInput
                      title="Метраж и толщина"
                      value={calcSecondYarn}
                      onChange={setCalcSecondYarn}
                      syncMetersOnManualWeight
                      variant="plain"
                      showWeightMeta={false}
                    />

                    <div>
                      <span className="block text-xs text-ink-muted">Нитей второй пряжи</span>
                      <div className="mt-1 flex items-center justify-between gap-2 p-1 rounded-xl border border-hairline bg-surface">
                        <button
                          type="button"
                          aria-label="Уменьшить число нитей второй пряжи"
                          disabled={effectiveSecondStrands <= 1}
                          onClick={() =>
                            setCalcSecondStrands((prev) => Math.max(1, prev - 1))
                          }
                          className="w-10 h-10 rounded-lg border border-hairline bg-surface-alt text-ink flex items-center justify-center hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-semibold text-ink tabular-nums whitespace-nowrap">
                          {effectiveSecondStrands} {pluralStrands(effectiveSecondStrands)}
                        </span>
                        <button
                          type="button"
                          aria-label="Увеличить число нитей второй пряжи"
                          disabled={effectiveSecondStrands >= maxSecondStrands}
                          onClick={() =>
                            setCalcSecondStrands((prev) =>
                              Math.min(maxSecondStrands, prev + 1)
                            )
                          }
                          className="w-10 h-10 rounded-lg border border-hairline bg-surface-alt text-ink flex items-center justify-center hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  Номер спиц: {calcNeedle.toFixed(1)} мм
                </span>
                <input
                  type="range"
                  min={1.5}
                  max={15}
                  step={0.5}
                  value={calcNeedle}
                  onChange={(e) => setCalcNeedle(parseFloat(e.target.value))}
                  className="mt-3 w-full accent-sage"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-hairline bg-surface p-6 space-y-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">
                {calcResult.isMixed
                  ? 'Общий итог (две пряжи)'
                  : calcStrands > 1
                    ? 'Расход на каждую нить'
                    : 'Ориентировочный расход'}
              </h3>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {PROJECT_TYPES[calcType].label} · {calcAgeGroup === 'adult' ? 'Взрослый' : 'Детский'} · {activePreset.label}
                <span aria-hidden="true"> · </span>
                {effectivePrimaryCm} × {effectiveSecondaryCm} см
                {isCustomDimensions ? ' (вручную)' : ''}
                {calcStrands > 1 && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {calcResult.isMixed
                        ? `${effectiveFirstStrands} + ${effectiveSecondStrands} (всего ${calcStrands} ${pluralStrands(calcStrands)})`
                        : `в ${calcStrands} ${pluralStrands(calcStrands)}`}
                    </span>
                  </>
                )}
              </p>
            </div>

            {calcResult.isMixed && calcResult.secondaryBreakdown ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-sage-soft p-4">
                    <span className="text-xs text-sage font-medium">Общий вес</span>
                    <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
                      {calcResult.grams} г
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-soft p-4">
                    <span className="text-xs text-amber-ink font-medium">Рабочая длина</span>
                    <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
                      {calcResult.workingMeters} м
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm text-ink-muted tabular-nums border-t border-hairline pt-4">
                  <p className="leading-relaxed">
                    <strong className="text-ink">
                      Пряжа 1 ({calcResult.primaryBreakdown.strands} {pluralStrands(calcResult.primaryBreakdown.strands)}):
                    </strong>{' '}
                    {calcResult.primaryBreakdown.grams} г · {calcResult.primaryBreakdown.meters} м ·{' '}
                    <strong className="text-ink">
                      {firstNeededSkeins} шт. ({firstLabelGrams} г)
                    </strong>
                    {firstLabelGrams !== 50 && firstLabelGrams !== 100
                      ? ` · экв. ${calcResult.primaryBreakdown.skeins50g}×50г / ${calcResult.primaryBreakdown.skeins100g}×100г`
                      : ''}
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-ink">
                      Пряжа 2 ({calcResult.secondaryBreakdown.strands} {pluralStrands(calcResult.secondaryBreakdown.strands)}, {calcResult.secondaryBreakdown.metersPer100g} м/100 г):
                    </strong>{' '}
                    {calcResult.secondaryBreakdown.grams} г · {calcResult.secondaryBreakdown.meters} м ·{' '}
                    <strong className="text-ink">
                      {secondNeededSkeins} шт. ({secondLabelGrams} г)
                    </strong>
                    {secondLabelGrams !== 50 && secondLabelGrams !== 100
                      ? ` · экв. ${calcResult.secondaryBreakdown.skeins50g}×50г / ${calcResult.secondaryBreakdown.skeins100g}×100г`
                      : ''}
                  </p>
                  <p className="pt-2 text-xs text-ink-muted border-t border-hairline/70">
                    Суммарный метраж всех нитей:{' '}
                    <strong className="text-ink">{calcResult.meters} м</strong>
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-sage-soft p-4">
                    <span className="text-xs text-sage font-medium">
                      {calcStrands > 1 ? 'Вес (1 нить)' : 'Вес'}
                    </span>
                    <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
                      {calcStrands > 1 ? calcResult.gramsPerStrand : calcResult.grams} г
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-soft p-4">
                    <span className="text-xs text-amber-ink font-medium">
                      {calcStrands > 1 ? 'Метраж (1 нить)' : 'Метраж'}
                    </span>
                    <p className="mt-1 font-mono text-3xl font-semibold text-ink tabular-nums">
                      {calcStrands > 1 ? calcResult.metersPerStrand : calcResult.meters} м
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-ink-muted tabular-nums border-t border-hairline pt-4">
                  {(firstStashItem || firstLabelGrams !== 50) && (
                    <p>
                      Мотки по {firstLabelGrams} г{calcStrands > 1 ? ' (на 1 нить)' : ''}:{' '}
                      <strong className="text-ink">
                        {calcStrands > 1 ? firstNeededSkeinsPerStrand : firstNeededSkeins} шт.
                      </strong>
                      {calcStrands > 1 ? ` (всего ${firstNeededSkeins} шт.)` : ''}
                    </p>
                  )}
                  <p>
                    {calcStrands > 1 ? 'Мотки по 50 г (на 1 нить):' : 'Стандартные мотки по 50 г:'}{' '}
                    <strong className="text-ink">
                      {calcStrands > 1 ? calcResult.skeins50gPerStrand : calcResult.skeins50g} шт.
                    </strong>
                  </p>
                  <p>
                    {calcStrands > 1 ? 'Мотки по 100 г (на 1 нить):' : 'Пасмы / мотки по 100 г:'}{' '}
                    <strong className="text-ink">
                      {calcStrands > 1 ? calcResult.skeins100gPerStrand : calcResult.skeins100g} шт.
                    </strong>
                  </p>
                  {calcStrands > 1 && (
                    <p className="pt-2 text-xs text-ink-muted border-t border-hairline/70">
                      Всего на {calcStrands} {pluralStrands(calcStrands)}:{' '}
                      <strong className="text-ink">{calcResult.grams} г</strong> ·{' '}
                      <strong className="text-ink">{calcResult.meters} м</strong>
                    </p>
                  )}
                </div>
              </>
            )}

            {stockChecks.length > 0 && (
              <div className="space-y-2 border-t border-hairline pt-4">
                <span className="block text-xs font-semibold text-ink-muted">
                  Проверка остатка на складе
                </span>
                {stockChecks.map((check) => (
                  <div
                    key={check.item.id}
                    className={`rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2.5 border ${
                      check.status === 'ok'
                        ? 'bg-sage-soft/70 border-sage/25 text-ink'
                        : check.status === 'tight'
                          ? 'bg-amber-soft/70 border-amber/30 text-ink'
                          : 'bg-rust/10 border-rust/30 text-ink'
                    }`}
                  >
                    {check.status === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          check.status === 'tight' ? 'text-amber-ink' : 'text-rust'
                        }`}
                      />
                    )}
                    <div className="min-w-0 tabular-nums leading-relaxed">
                      <span className="font-semibold">{check.label}: </span>
                      {check.status === 'ok' && (
                        <>
                          хватает (в наличии {formatSkeins(check.available)} мот., останется{' '}
                          {formatSkeins(check.diff)} мот.)
                        </>
                      )}
                      {check.status === 'tight' && (
                        <>
                          впритык (нужно {check.neededSkeins} мот., в наличии{' '}
                          {formatSkeins(check.available)} мот.)
                        </>
                      )}
                      {check.status === 'short' && (
                        <>
                          не хватает {formatSkeins(Math.abs(check.diff))} мот. — в наличии{' '}
                          {formatSkeins(check.available)} из {check.neededSkeins} мот.
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeProject && (
              <button
                type="button"
                onClick={() => {
                  const primaryBrand =
                    firstStashItem?.brand ?? YARN_WEIGHTS[calcFirstYarn.weight].label;
                  const primaryColor = firstStashItem?.colorName ?? '';
                  const primarySlot: ProjectYarnSlot = {
                    stashItemId: firstStashItem?.id,
                    brand: primaryBrand,
                    colorName: primaryColor,
                    weight: calcFirstYarn.weight,
                    metersPer100g: Math.round(effectiveFirstMeters),
                    gramsPerSkein: firstLabelGrams,
                    metersPerSkein: Math.max(
                      1,
                      Math.round((effectiveFirstMeters * firstLabelGrams) / 100)
                    ),
                    strands: isMixedMode ? effectiveFirstStrands : calcStrands,
                    plannedSkeins: firstNeededSkeins,
                    estimatedGrams: firstNeededGrams,
                    estimatedMeters: isMixedMode
                      ? calcResult.primaryBreakdown.meters
                      : calcResult.meters,
                  };
                  const secondarySlot: ProjectYarnSlot | null =
                    isMixedMode && calcResult.secondaryBreakdown
                      ? {
                          stashItemId: secondStashItem?.id,
                          brand:
                            secondStashItem?.brand ??
                            YARN_WEIGHTS[calcSecondYarn.weight].label,
                          colorName: secondStashItem?.colorName ?? '',
                          weight: calcSecondYarn.weight,
                          metersPer100g: Math.round(effectiveSecondMeters),
                          gramsPerSkein: secondLabelGrams,
                          metersPerSkein: Math.max(
                            1,
                            Math.round((effectiveSecondMeters * secondLabelGrams) / 100)
                          ),
                          strands: effectiveSecondStrands,
                          plannedSkeins: secondNeededSkeins,
                          estimatedGrams: calcResult.secondaryBreakdown.grams,
                          estimatedMeters: calcResult.secondaryBreakdown.meters,
                        }
                      : null;
                  const summary = secondarySlot
                    ? `${primarySlot.strands} ${pluralStrands(primarySlot.strands)} ${primarySlot.brand} + ${secondarySlot.strands} ${pluralStrands(secondarySlot.strands)} ${secondarySlot.brand}`
                    : calcStrands > 1
                      ? `${calcStrands} ${pluralStrands(calcStrands)} (${Math.round(effectiveFirstMeters)} м/100 г)`
                      : undefined;

                  onApplyYarnEstimate(activeProject.id, {
                    grams: calcResult.grams,
                    meters: calcResult.meters,
                    plannedSkeins: firstNeededSkeins,
                    primaryYarn: primarySlot,
                    secondaryYarn: secondarySlot,
                    yarnBlendSummary: summary,
                  });
                  onNotify(
                    secondarySlot
                      ? `Расчёт и обе нити записаны в «${activeProject.name}»`
                      : `Расчёт записан в «${activeProject.name}»`
                  );
                }}
                className="w-full min-h-[46px] rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover transition-colors cursor-pointer"
              >
                {isMixedMode
                  ? `Записать обе нити в «${activeProject.name}»`
                  : `Записать в «${activeProject.name}»`}
              </button>
            )}
          </div>
        </section>
          )}
        </div>
      )}

      {/* WALL OF WORKS WITH PIECE STORY */}
      {subTab === 'wall' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Стена готовых работ
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Рамка: {activeFrame.name}
                <span aria-hidden="true"> · </span>
                <span className={`font-semibold ${RARITY_META[activeFrame.rarity].textClass}`}>
                  {RARITY_META[activeFrame.rarity].labelFrame}
                </span>
                . Каждая вещь хранит свою историю — для кого она связана и сколько вечеров провела на спицах.
              </p>
            </div>
          </div>

          {finishedProjects.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
              <p className="text-sm text-ink-muted">
                Когда вы отметите первый проект статусом «Готово», он появится здесь на вашей стене достижений.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {finishedProjects.map((proj) => {
                const lvlGrowth = Math.max(
                  0,
                  (proj.endPetLevel ?? proj.startPetLevel) - proj.startPetLevel
                );
                const { evenings, totalMinutes } = getProjectSessionStats(proj, state);
                return (
                  <article
                    key={proj.id}
                    className={`rounded-2xl p-4 flex flex-col justify-between transition-colors ${
                      activeFrame.isPixar ? 'bg-surface border border-hairline shadow-xs' : activeFrame.borderClass
                    }`}
                  >
                    <div>
                      {activeFrame.image && activeFrame.windowInset ? (
                        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F0E8]">
                          <FrameArtImage
                            frame={activeFrame}
                            alt={`Рамка «${activeFrame.name}»`}
                            showFallbackTitle={false}
                            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
                          />
                          <div
                            className="absolute overflow-hidden shadow-inner bg-surface-muted"
                            style={{
                              top: activeFrame.windowInset.top,
                              right: activeFrame.windowInset.right,
                              bottom: activeFrame.windowInset.bottom,
                              left: activeFrame.windowInset.left,
                              borderRadius: activeFrame.windowInset.radius,
                            }}
                          >
                            <ProjectPhotoThumb
                              photoId={proj.coverPhotoId}
                              alt={proj.name}
                              className="w-full h-full"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl">
                          <ProjectPhotoThumb
                            photoId={proj.coverPhotoId}
                            alt={proj.name}
                            className="w-full h-full"
                          />
                        </div>
                      )}

                      <div className="mt-4 flex items-start justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                          {proj.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewModal(false);
                            setEditing({ ...proj, story: { ...(proj.story ?? {}) } });
                          }}
                          aria-label="Редактировать историю вещи"
                          className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer shrink-0"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="mt-1 text-xs text-ink-muted tabular-nums">
                        {PROJECT_TYPES[proj.type].label} · {proj.rows} р. · Питомец +{lvlGrowth} ур.
                      </p>

                      {/* Piece Story details */}
                      <div className="mt-3 pt-3 border-t border-hairline space-y-1 text-xs">
                        <p className="text-ink-muted tabular-nums">
                          {evenings > 0 ? pluralEvenings(evenings) : 'Завершен'}
                          {totalMinutes > 0 ? ` · ${totalMinutes} мин за спицами` : ''}
                        </p>
                        {proj.story?.recipient && (
                          <p className="text-ink">
                            Для кого: <span className="font-medium">{proj.story.recipient}</span>
                            {proj.story.occasion ? ` · ${proj.story.occasion}` : ''}
                          </p>
                        )}
                        {proj.story?.soundtrack && (
                          <p className="text-ink-muted">Фон: {proj.story.soundtrack}</p>
                        )}
                        {proj.story?.memory && (
                          <p className="pt-1 font-display italic text-sm text-ink/90 leading-relaxed">
                            «{proj.story.memory}»
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleShareWallCard(proj)}
                        className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface-alt text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Открытка PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => onPrintProject(proj)}
                        className="min-h-[42px] px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface-alt text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-amber" />
                        PDF
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Edit / Create Project Modal (scrollable body with pinned header & footer) */}
      {editing && (
        <div
          onClick={() => {
            setEditing(null);
            setSubmitAttempted(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-6"
        >
          <form
            noValidate
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitAttempted(true);
              if (!editing.name.trim() || !editing.needleSize || editing.needleSize <= 0) {
                return;
              }
              onSaveProject({ ...editing, name: editing.name.trim() }, isNewModal);
              setEditing(null);
              setSubmitAttempted(false);
            }}
            className="w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] flex flex-col rounded-2xl border border-hairline bg-surface shadow-xl overflow-hidden"
          >
            <div className="shrink-0 flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-hairline">
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {isNewModal ? 'Новый проект' : 'Редактировать проект'}
                </h3>
                {isNewModal && (
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Поля со звёздочкой <span className="font-semibold text-amber">*</span> обязательны к заполнению
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setSubmitAttempted(false);
                }}
                aria-label="Закрыть"
                className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink">
                  Название <span className="text-amber font-semibold">*</span>
                  {isNewModal && !editing.name.trim() && (
                    <span className="ml-2 text-amber font-normal">обязательно</span>
                  )}
                </span>
                <input
                  required
                  autoFocus={isNewModal}
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Например: Носки с жаккардом"
                  aria-invalid={submitAttempted && !editing.name.trim()}
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink transition-colors focus:outline-none ${
                    !editing.name.trim() && (isNewModal || submitAttempted)
                      ? submitAttempted
                        ? 'border-rust bg-amber-soft/50 ring-2 ring-rust/25'
                        : 'border-amber bg-amber-soft/45 ring-2 ring-amber/20'
                      : 'border-sage/60 bg-surface-alt focus:ring-2 focus:ring-sage/30'
                  }`}
                />
                {submitAttempted && !editing.name.trim() && (
                  <span className="mt-1 block text-xs text-rust">
                    Пожалуйста, укажите название проекта.
                  </span>
                )}
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink">
                  Тип изделия <span className="text-amber font-semibold">*</span>
                </span>
                <select
                  value={editing.type}
                  onChange={(e) => setEditing({ ...editing, type: e.target.value as ProjectType })}
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink transition-colors ${
                    isNewModal ? 'border-sage/60 bg-sage-soft/35' : 'border-hairline bg-surface-alt'
                  }`}
                >
                  {Object.entries(PROJECT_TYPES).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Статус</span>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                >
                  <option value="active">В работе</option>
                  <option value="paused">На паузе</option>
                  <option value="done">Готово</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Целевое число рядов</span>
                <input
                  type="number"
                  min={0}
                  value={editing.targetRows}
                  onChange={(e) =>
                    setEditing({ ...editing, targetRows: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink">
                  Номер спиц (мм) <span className="text-amber font-semibold">*</span>
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={1}
                  max={20}
                  value={editing.needleSize}
                  onChange={(e) =>
                    setEditing({ ...editing, needleSize: parseFloat(e.target.value) || 0 })
                  }
                  aria-invalid={submitAttempted && (!editing.needleSize || editing.needleSize <= 0)}
                  className={`mt-1 w-full min-h-[42px] px-3 rounded-xl border text-sm text-ink tabular-nums transition-colors ${
                    !editing.needleSize || editing.needleSize <= 0
                      ? 'border-rust bg-amber-soft/50 ring-2 ring-rust/25'
                      : isNewModal
                        ? 'border-sage/60 bg-sage-soft/35'
                        : 'border-hairline bg-surface-alt'
                  }`}
                />
                {submitAttempted && (!editing.needleSize || editing.needleSize <= 0) && (
                  <span className="mt-1 block text-xs text-rust">
                    Укажите размер спиц (от 1 до 20 мм).
                  </span>
                )}
              </label>

              {(state.yarnStash ?? []).length > 0 && (
                <>
                  <label className="block">
                    <span className="text-xs font-medium text-ink-muted">Пряжа со склада</span>
                    <select
                      value={editing.stashItemId ?? ''}
                      onChange={(e) => {
                        const id = e.target.value;
                        const found = (state.yarnStash ?? []).find((y) => y.id === id);
                        setEditing({
                          ...editing,
                          stashItemId: id || undefined,
                          yarnBrand: found ? found.brand : editing.yarnBrand,
                          yarnColor: found ? found.colorName : editing.yarnColor,
                        });
                      }}
                      className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink cursor-pointer"
                    >
                      <option value="">Не выбрано со склада</option>
                      {(state.yarnStash ?? []).map((y) => {
                        const left = Math.max(0, Math.round((y.skeinsTotal - y.skeinsUsed) * 10) / 10);
                        return (
                          <option key={y.id} value={y.id}>
                            {y.brand} {y.colorName ? `(${y.colorName})` : ''} · ост. {left} мот.
                          </option>
                        );
                      })}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-ink-muted">План, мотков</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={editing.plannedSkeins ?? ''}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setEditing({
                          ...editing,
                          plannedSkeins: Number.isFinite(val) && val >= 0 ? val : undefined,
                        });
                      }}
                      placeholder="Например: 5"
                      className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink tabular-nums"
                    />
                  </label>
                </>
              )}

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Марка пряжи</span>
                <input
                  value={editing.yarnBrand}
                  onChange={(e) => setEditing({ ...editing, yarnBrand: e.target.value })}
                  placeholder="Drops, Alize, Lana Grossa…"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-ink-muted">Цвет пряжи</span>
                <input
                  value={editing.yarnColor}
                  onChange={(e) => setEditing({ ...editing, yarnColor: e.target.value })}
                  placeholder="Шалфейный (43)"
                  className="mt-1 w-full min-h-[42px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>

              {/* Piece Story block */}
              <div className="sm:col-span-2 pt-3 border-t border-hairline space-y-3">
                <span className="block text-xs font-semibold text-ink">
                  История вещи (показывается на стене работ)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={editing.story?.recipient ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), recipient: e.target.value },
                      })
                    }
                    placeholder="Для кого связано (маме, себе…)"
                    className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                  <input
                    value={editing.story?.occasion ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), occasion: e.target.value },
                      })
                    }
                    placeholder="Повод или сезон (к зиме, на ДР)"
                    className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                  <input
                    value={editing.story?.soundtrack ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), soundtrack: e.target.value },
                      })
                    }
                    placeholder="Что слушала/смотрела пока вязала"
                    className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                  <textarea
                    rows={2}
                    value={editing.story?.memory ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        story: { ...(editing.story ?? {}), memory: e.target.value },
                      })
                    }
                    placeholder="Короткое воспоминание на память…"
                    className="sm:col-span-2 p-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                  />
                </div>
              </div>

              <label className="sm:col-span-2 block">
                <span className="text-xs font-medium text-ink-muted">
                  Заметки (поддерживается Markdown: **жирный**, *курсив*, - список)
                </span>
                <textarea
                  rows={3}
                  value={editing.notes}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                  placeholder="Плотность вязания, изменения по длине, наблюдения…"
                  className="mt-1 w-full p-3 rounded-xl border border-hairline bg-surface-alt text-sm text-ink"
                />
              </label>
            </div>

            <div className="shrink-0 flex justify-end gap-2.5 px-6 py-4 border-t border-hairline bg-surface">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setSubmitAttempted(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
              >
                Сохранить
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Finish project + optional stash deduction modal */}
      {finishingProject && (() => {
        const stash = state.yarnStash ?? [];
        const selectedYarn = stash.find((y) => y.id === finishYarnId);
        const available = selectedYarn
          ? Math.max(0, Math.round((selectedYarn.skeinsTotal - selectedYarn.skeinsUsed) * 10) / 10)
          : 0;
        const parsedSkeins = Math.max(0, parseFloat(finishSkeins) || 0);

        return (
          <div
            onClick={() => setFinishingProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl"
            >
              <h3 className="font-display text-xl font-semibold text-ink">
                Завершить «{finishingProject.name}»?
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Проект перейдёт на Стену работ со статусом «Готово».
              </p>

              <div className="mt-4 pt-4 border-t border-hairline space-y-3">
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={finishDeductEnabled}
                    onChange={(e) => setFinishDeductEnabled(e.target.checked)}
                    className="w-4 h-4 accent-sage"
                  />
                  <span>Списать мотки со склада</span>
                </label>

                {finishDeductEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={finishYarnId}
                      onChange={(e) => setFinishYarnId(e.target.value)}
                      className="sm:col-span-2 min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-xs text-ink"
                    >
                      {stash.map((y) => {
                        const left = Math.max(0, Math.round((y.skeinsTotal - y.skeinsUsed) * 10) / 10);
                        return (
                          <option key={y.id} value={y.id}>
                            {y.brand} ({left} мот.)
                          </option>
                        );
                      })}
                    </select>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={finishSkeins}
                      onChange={(e) => setFinishSkeins(e.target.value)}
                      className="min-h-[40px] px-3 rounded-xl border border-hairline bg-surface-alt text-xs text-ink tabular-nums"
                    />
                    {selectedYarn && (
                      <p className="sm:col-span-3 text-[11px] text-ink-muted tabular-nums">
                        В наличии: {available} мот.
                        {parsedSkeins > available ? ` · спишется максимум ${available} мот.` : ''}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFinishingProject(null)}
                  className="px-4 py-2.5 rounded-xl border border-hairline text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetProjectStatus(
                      finishingProject.id,
                      'done',
                      finishDeductEnabled && finishYarnId && parsedSkeins > 0
                        ? { stashItemId: finishYarnId, skeins: parsedSkeins }
                        : undefined
                    );
                    setFinishingProject(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
                >
                  Завершить
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {reopeningProject && (
        <div
          onClick={() => setReopeningProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl"
          >
            <h3 className="font-display text-xl font-semibold text-ink">
              Вернуть «{reopeningProject.name}» в работу?
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              При завершении было списано{' '}
              <strong className="text-ink tabular-nums">
                {reopeningProject.deductedSkeins} мот.
              </strong>{' '}
              со склада пряжи. Вернуть их в остаток?
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onSetProjectStatus(reopeningProject.id, 'active', { returnToStash: true });
                  setReopeningProject(null);
                }}
                className="w-full min-h-[44px] rounded-xl bg-sage text-white text-sm font-medium hover:bg-sage-hover cursor-pointer"
              >
                Вернуть в работу и вернуть {reopeningProject.deductedSkeins} мот.
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetProjectStatus(reopeningProject.id, 'active');
                  setReopeningProject(null);
                }}
                className="w-full min-h-[42px] rounded-xl border border-hairline text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                Просто вернуть в работу (не менять склад)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
