import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Cloud,
  Coffee,
  FolderKanban,
  Hash,
  Heart,
  Home,
  Info,
  Settings,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { CounterView } from './components/CounterView';
import { PatternsView } from './components/PatternsView';
import { PetPortrait } from './components/PetPortrait';
import { PetView } from './components/PetView';
import { PrintSheet, PrintTarget } from './components/PrintSheet';
import { ProjectsView, YarnEstimatePayload } from './components/ProjectsView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { StatsView } from './components/StatsView';
import { BottomNavBar } from './components/navigation/BottomNavBar';
import { NavDestination, TopAppBar } from './components/navigation/TopAppBar';
import { AboutView } from './pages/AboutView';
import { HomeView } from './pages/HomeView';
import { QuestsView } from './pages/QuestsView';
import { SettingsView } from './pages/SettingsView';
import { ProfileAuthView } from './pages/ProfileAuthView';
import {
  CloudSyncSnapshot,
  CloudSyncStatus,
  pullCloudState,
  pushCloudState,
  signInWithGoogleCloud,
  signOutGoogleCloud,
  subscribeToAuth,
  subscribeToCloudState,
} from './firebase/syncService';
import {
  EGG_TAPS_REQUIRED,
  FRAME_CATALOG,
  getPetLevelInfo,
  meetsPetLevelRequirement,
  PET_CATALOG,
  pickRandomStarterSpecies,
  STARTER_PET_SPECIES,
} from './data/catalog';
import { applyThemeToDocument, normalizeHex } from './data/themes';
import {
  createInitialState,
  createResetState,
  exportStateAsJson,
  formatDateKey,
  loadState,
  loadProfileState,
  normalizeLoadedAppState,
  parseImportedJson,
  questToLegacyDailyChallenge,
  saveState,
  saveProfileState,
  syncQuestSlotsWithActivity,
} from './storage/storage';
import { clearAllMedia } from './storage/idb';
import {
  getActiveProfile,
  getProfileNames,
  loginLocalProfile,
  logoutLocalProfile,
  registerLocalProfile,
  LocalProfile,
} from './storage/profiles';
import {
  AccentThemeId,
  AppState,
  CounterKind,
  CustomChart,
  LinkedCycleRule,
  PdfMeta,
  PetSpecies,
  Project,
  ProjectStatus,
  QuestKind,
  QuestSlotsState,
  TabId,
  WallFrame,
  YarnStashItem,
} from './types/knitpet';

/** Пункты нижней панели навигации Material Design 3 (максимум 5 по гайдлайну). */
const BOTTOM_NAV_ITEMS: NavDestination[] = [
  { id: 'home', label: 'Главная', shortLabel: 'Главная', icon: Home },
  { id: 'counter', label: 'Счётчик', shortLabel: 'Счётчик', icon: Hash },
  { id: 'projects', label: 'Проекты', shortLabel: 'Проекты', icon: FolderKanban },
  { id: 'pet', label: 'Питомец', shortLabel: 'Питомец', icon: Heart },
  { id: 'settings', label: 'Настройки', shortLabel: 'Настройки', icon: Settings },
];

/** Пункты верхней навигации для планшетов и настольных браузеров. */
const DESKTOP_NAV_ITEMS: NavDestination[] = [
  { id: 'home', label: 'Главная', shortLabel: 'Главная', icon: Home },
  { id: 'counter', label: 'Счётчик', shortLabel: 'Счётчик', icon: Hash },
  { id: 'projects', label: 'Проекты', shortLabel: 'Проекты', icon: FolderKanban },
  { id: 'patterns', label: 'Схемы', shortLabel: 'Схемы', icon: BookOpen },
  { id: 'pet', label: 'Питомец', shortLabel: 'Питомец', icon: Heart },
  { id: 'stats', label: 'Статистика', shortLabel: 'Итоги', icon: BarChart3 },
  { id: 'settings', label: 'Настройки', shortLabel: 'Настройки', icon: Settings },
  { id: 'about', label: 'О приложении', shortLabel: 'Инфо', icon: Info },
];

/**
 * Корневой компонент YarnMate.
 * Управляет единым состоянием приложения, локальным сохранением, таймером,
 * темами Material Design 3, навигацией и печатными формами PDF.
 */
export default function App() {
  const [activeProfile, setActiveProfile] = useState<LocalProfile | null>(() => getActiveProfile());
  const [state, setState] = useState<AppState>(() =>
    activeProfile ? loadProfileState(activeProfile.id) : loadState()
  );
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [createProjectSignal, setCreateProjectSignal] = useState(0);
  const [printTarget, setPrintTarget] = useState<PrintTarget>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  // Firebase cloud sync state
  const [authReady, setAuthReady] = useState(false);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('off');
  const [cloudLastSyncAt, setCloudLastSyncAt] = useState<number | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudConflict, setCloudConflict] = useState<CloudSyncSnapshot | null>(null);
  const lastPushedTsRef = useRef<number>(0);
  const isApplyingRemoteRef = useRef<boolean>(false);
  const cloudInitializedRef = useRef<boolean>(false);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;

  useEffect(() => {
    const clearPrint = () => setPrintTarget(null);
    window.addEventListener('afterprint', clearPrint);
    return () => window.removeEventListener('afterprint', clearPrint);
  }, []);

  const triggerPrint = useCallback((target: PrintTarget) => {
    if (!target) return;
    setPrintTarget(target);
    window.setTimeout(async () => {
      const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('.kp-print-sheet img'));
      if (imgs.length > 0) {
        await Promise.race([
          Promise.all(
            imgs.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise<void>((resolve) => {
                    img.addEventListener('load', () => resolve(), { once: true });
                    img.addEventListener('error', () => resolve(), { once: true });
                  })
            )
          ),
          new Promise<void>((resolve) => window.setTimeout(resolve, 700)),
        ]);
      }
      window.print();
    }, 100);
  }, []);

  useEffect(() => {
    if (activeProfile) {
      saveProfileState(activeProfile.id, state);
    } else {
      saveState(state);
    }
  }, [activeProfile, state]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsub = subscribeToAuth((user) => {
      setCloudUser(user);
      setAuthReady(true);
      if (!user) {
        setCloudStatus('off');
        setCloudError(null);
        setCloudConflict(null);
        cloudInitializedRef.current = false;
      }
    });
    return unsub;
  }, []);

  // Initial sync check + live cross-device listener when authenticated
  useEffect(() => {
    if (!authReady || !cloudUser) return;
    let cancelled = false;
    const uid = cloudUser.uid;
    cloudInitializedRef.current = false;
    setCloudStatus('syncing');
    setCloudError(null);

    pullCloudState(uid)
      .then((remote) => {
        if (cancelled) return;
        if (!remote || !remote.appData) {
          const ts = Date.now();
          lastPushedTsRef.current = ts;
          return pushCloudState(uid, stateRef.current, ts).then(() => {
            if (cancelled) return;
            setCloudLastSyncAt(ts);
            setCloudStatus('synced');
            cloudInitializedRef.current = true;
          });
        }
        // Prompt user instead of silently overwriting local state on initial connect
        setCloudConflict(remote);
        setCloudStatus('synced');
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('quota')) {
          setCloudError('Превышен дневной лимит синхронизации');
        } else if (!navigator.onLine) {
          setCloudStatus('offline');
          return;
        } else {
          setCloudError('Ошибка подключения к облаку');
        }
        setCloudStatus('error');
      });

    const unsub = subscribeToCloudState(
      uid,
      (snap) => {
        if (cancelled || !cloudInitializedRef.current) return;
        if (snap.clientUpdatedAt <= lastPushedTsRef.current) return;
        if (!snap.appData || !Array.isArray(snap.appData.projects)) return;
        lastPushedTsRef.current = snap.clientUpdatedAt;
        isApplyingRemoteRef.current = true;
        setState((prev) =>
          normalizeLoadedAppState(
            {
              ...snap.appData,
              yarnStash: snap.appData.yarnStash ?? prev.yarnStash,
              customCharts: snap.appData.customCharts ?? prev.customCharts,
              pdfMetas: snap.appData.pdfMetas ?? prev.pdfMetas,
            },
            prev
          )
        );
        setCloudLastSyncAt(snap.clientUpdatedAt);
        setCloudStatus('synced');
        window.setTimeout(() => {
          isApplyingRemoteRef.current = false;
        }, 250);
      },
      (err) => {
        if (cancelled) return;
        setCloudError(
          err.message.toLowerCase().includes('quota')
            ? 'Превышен дневной лимит синхронизации'
            : 'Ошибка синхронизации'
        );
        setCloudStatus('error');
      }
    );

    return () => {
      cancelled = true;
      unsub();
    };
  }, [authReady, cloudUser]);

  // Debounced auto-push of local changes to cloud (never on keystroke / >= 1.8s debounce)
  useEffect(() => {
    if (!authReady || !cloudUser || !cloudInitializedRef.current || cloudConflict) return;
    if (isApplyingRemoteRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setCloudStatus('offline');
      return;
    }

    const uid = cloudUser.uid;
    const timer = window.setTimeout(() => {
      const ts = Date.now();
      lastPushedTsRef.current = ts;
      setCloudStatus('syncing');
      pushCloudState(uid, stateRef.current, ts)
        .then(() => {
          setCloudLastSyncAt(ts);
          setCloudStatus('synced');
          setCloudError(null);
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message : '';
          setCloudError(
            msg.toLowerCase().includes('quota')
              ? 'Превышен дневной лимит синхронизации'
              : 'Не удалось сохранить в облако'
          );
          setCloudStatus('error');
        });
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [state, authReady, cloudUser, cloudConflict]);

  // Apply light/dark mode + knitted accent palette CSS tokens on <html>
  useEffect(() => {
    applyThemeToDocument(state.theme, state.accentTheme, state.customAccentHex);
  }, [state.theme, state.accentTheme, state.customAccentHex]);

  useEffect(() => {
    if (!state.timer.isRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.timer.isRunning]);

  const elapsedMs = useMemo(() => {
    if (!state.timer.isRunning || !state.timer.startedAt) {
      return state.timer.accumulatedMs;
    }
    return state.timer.accumulatedMs + Math.max(0, nowMs - state.timer.startedAt);
  }, [state.timer.isRunning, state.timer.startedAt, state.timer.accumulatedMs, nowMs]);

  const showNotice = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (state.hapticsEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(pattern);
        } catch {
          // Ignore unsupported vibrate errors
        }
      }
    },
    [state.hapticsEnabled]
  );

  const sendBrowserNotification = useCallback(
    (title: string, body: string) => {
      if (
        state.notificationsEnabled &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, {
            body,
            icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
          });
        } catch {
          // Ignore in restricted contexts
        }
      }
    },
    [state.notificationsEnabled]
  );

  useEffect(() => {
    if (state.timer.isRunning && !showBreakModal && elapsedMs >= state.timer.nextBreakAtMs) {
      setShowBreakModal(true);
      vibrate([80, 60, 80]);
      sendBrowserNotification(
        'Пора размяться · YarnMate',
        'Встань и разомнись на 5 минут, твой питомец тоже потягивается.'
      );
    }
  }, [elapsedMs, state.timer.isRunning, state.timer.nextBreakAtMs, showBreakModal, vibrate, sendBrowserNotification]);

  const activeProject = useMemo(() => {
    return (
      state.projects.find((p) => p.id === state.activeProjectId) ??
      state.projects[0] ??
      null
    );
  }, [state.projects, state.activeProjectId]);

  const activeQuests = useMemo(
    () =>
      syncQuestSlotsWithActivity(
        state.quests,
        state.dailyChallenge,
        state.dailyRowsMap,
        state.dailyMinutesMap
      ),
    [state.quests, state.dailyChallenge, state.dailyRowsMap, state.dailyMinutesMap]
  );

  const claimableQuestsCount = useMemo(
    () =>
      [activeQuests.easyDaily, activeQuests.mediumDaily, activeQuests.weekly].filter(
        (q) => q.completed && !q.claimed
      ).length,
    [activeQuests]
  );

  const advanceChallenge = (
    draft: AppState,
    kind: QuestKind,
    amount = 1
  ) => {
    const synced = syncQuestSlotsWithActivity(
      draft.quests,
      draft.dailyChallenge,
      draft.dailyRowsMap,
      draft.dailyMinutesMap
    );

    const isActivityDriven =
      kind === 'rows' ||
      kind === 'minutes' ||
      kind === 'streak_days' ||
      kind === 'weekly_active_days';

    const updateSlot = (slot: QuestSlotsState[keyof QuestSlotsState]) => {
      if (isActivityDriven || slot.completed || slot.kind !== kind) return slot;
      const nextProgress = slot.progress + amount;
      return {
        ...slot,
        progress: nextProgress,
        completed: nextProgress >= slot.target,
      };
    };

    const nextQuests: QuestSlotsState = {
      easyDaily: updateSlot(synced.easyDaily),
      mediumDaily: updateSlot(synced.mediumDaily),
      weekly: updateSlot(synced.weekly),
    };

    draft.quests = nextQuests;
    draft.dailyChallenge = questToLegacyDailyChallenge(nextQuests.easyDaily);
  };

  const updateProjectYarnProgress = (project: Project): Project => {
    const progress = project.targetRows > 0 ? Math.min(1.0, project.rows / project.targetRows) : 0;
    const actualGrams = project.estimatedGrams !== undefined ? Math.round(project.estimatedGrams * progress) : project.actualGrams;
    const actualMeters = project.estimatedMeters !== undefined ? Math.round(project.estimatedMeters * progress) : project.actualMeters;
    return {
      ...project,
      actualGrams,
      actualMeters,
    };
  };

  // Counter update handler with linked repeat/section cycle automation
  const handleChangeCounter = useCallback(
    (kind: CounterKind, delta: number) => {
      if (!activeProject || delta === 0) return;

      let noticeToShow: string | null = null;
      let shouldVibeReminder = false;

      setState((prev) => {
        const projIdx = prev.projects.findIndex((p) => p.id === activeProject.id);
        if (projIdx === -1) return prev;
        const target = prev.projects[projIdx];
        const prevVal = target[kind];
        const nextVal = Math.max(0, prevVal + delta);
        const realDelta = nextVal - prevVal;
        if (realDelta === 0) return prev;

        const nextState: AppState = {
          ...prev,
          projects: [...prev.projects],
          dailyRowsMap: { ...prev.dailyRowsMap },
          pet: { ...prev.pet },
          dailyChallenge: { ...prev.dailyChallenge },
        };

        let nextReminders = target.reminders;
        let nextRepeats = target.repeats;
        let nextSections = target.sections;

        if (kind === 'rows') {
          const rule = target.cycleRule;
          if (rule?.enabled && rule.rowsPerRepeat >= 2) {
            if (realDelta > 0 && nextVal % rule.rowsPerRepeat === 0) {
              nextRepeats += 1;
              noticeToShow = `Раппорт завершён! ${target.repeatLabel}: ${nextRepeats}`;
              if (rule.repeatsPerSection > 0 && nextRepeats % rule.repeatsPerSection === 0) {
                nextSections += 1;
                noticeToShow = `Новая секция! ${target.sectionLabel}: ${nextSections}`;
              }
            } else if (realDelta < 0 && prevVal > 0 && prevVal % rule.rowsPerRepeat === 0) {
              nextRepeats = Math.max(0, nextRepeats - 1);
              if (rule.repeatsPerSection > 0 && target.repeats > 0 && target.repeats % rule.repeatsPerSection === 0) {
                nextSections = Math.max(0, nextSections - 1);
              }
            }
          }

          if (realDelta > 0) {
            nextReminders = target.reminders.map((rem) => {
              if (!rem.triggered && nextVal >= rem.targetRow) {
                noticeToShow = `Напоминание: ${rem.message}`;
                shouldVibeReminder = true;
                return { ...rem, triggered: true };
              }
              return rem;
            });

            const todayKey = formatDateKey();
            nextState.dailyRowsMap[todayKey] = (nextState.dailyRowsMap[todayKey] ?? 0) + realDelta;

            const oldLevel = getPetLevelInfo(
              prev.totalRowsAllTime,
              prev.pet.hasChosenStarter,
              prev.pet.hatchedAtTotalRows
            ).level;
            nextState.totalRowsAllTime = prev.totalRowsAllTime + realDelta;
            const newLevelInfo = getPetLevelInfo(
              nextState.totalRowsAllTime,
              nextState.pet.hasChosenStarter,
              nextState.pet.hatchedAtTotalRows
            );
            if (newLevelInfo.level > oldLevel && nextState.pet.hasChosenStarter) {
              noticeToShow = `${prev.pet.name} вырос до уровня ${newLevelInfo.level} («${newLevelInfo.title}»)!`;
              shouldVibeReminder = true;
            }

            const remTotal = prev.rowsAwardedCoinRemainder + realDelta;
            const coinPacks = Math.floor(remTotal / 100);
            if (coinPacks > 0) {
              nextState.yarnCoins = prev.yarnCoins + coinPacks * 5;
              nextState.rowsAwardedCoinRemainder = remTotal % 100;
              noticeToShow = noticeToShow ?? `100 рядов связано! +${coinPacks * 5} клубков.`;
            } else {
              nextState.rowsAwardedCoinRemainder = remTotal;
            }

            nextState.pet.lastKnitAt = Date.now();
            advanceChallenge(nextState, 'rows', realDelta);
          }
        }

        if (kind === 'sections' && realDelta > 0) {
          advanceChallenge(nextState, 'section', 1);
        }

        nextState.projects[projIdx] = updateProjectYarnProgress({
          ...target,
          [kind]: nextVal,
          repeats: kind === 'repeats' ? nextVal : nextRepeats,
          sections: kind === 'sections' ? nextVal : nextSections,
          reminders: nextReminders,
        });

        return nextState;
      });

      if (shouldVibeReminder) {
        vibrate([70, 50, 70]);
        if (noticeToShow) {
          sendBrowserNotification('YarnMate', noticeToShow);
          showNotice(noticeToShow);
        }
      } else {
        vibrate(delta > 0 ? 16 : 30);
        if (noticeToShow) showNotice(noticeToShow);
      }
    },
    [activeProject, vibrate, showNotice, sendBrowserNotification]
  );

  const handleResetCounter = (kind: CounterKind) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === activeProject.id ? { ...p, [kind]: 0 } : p)),
    }));
    showNotice('Счётчик обнулён');
  };

  const handleUpdateLabels = (sectionLabel: string, repeatLabel: string) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...p, sectionLabel, repeatLabel } : p
      ),
    }));
  };

  const handleUpdateCycleRule = (cycleRule: LinkedCycleRule) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...p, cycleRule } : p
      ),
    }));
  };

  const handleAddReminder = (targetRow: number, message: string) => {
    if (!activeProject) return;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        dailyChallenge: { ...prev.dailyChallenge },
        projects: prev.projects.map((p) =>
          p.id === activeProject.id
            ? {
                ...p,
                reminders: [
                  ...p.reminders,
                  { id: `rem-${Date.now()}`, targetRow, message, triggered: false },
                ],
              }
            : p
        ),
      };
      advanceChallenge(next, 'reminder', 1);
      return next;
    });
    showNotice(`Напоминание на ${targetRow}-й ряд добавлено`);
  };

  const handleDeleteReminder = (id: string) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id
          ? { ...p, reminders: p.reminders.filter((r) => r.id !== id) }
          : p
      ),
    }));
  };

  const handleToggleTimer = () => {
    const now = Date.now();
    setNowMs(now);
    setState((prev) => {
      if (prev.timer.isRunning && prev.timer.startedAt) {
        const total = prev.timer.accumulatedMs + Math.max(0, now - prev.timer.startedAt);
        return {
          ...prev,
          timer: {
            ...prev.timer,
            isRunning: false,
            startedAt: null,
            accumulatedMs: total,
          },
        };
      }
      const isFresh = prev.timer.accumulatedMs === 0;
      return {
        ...prev,
        timer: {
          ...prev.timer,
          isRunning: true,
          startedAt: now,
          projectId: activeProject?.id ?? prev.activeProjectId,
          sessionRowsStart: isFresh ? (activeProject?.rows ?? 0) : prev.timer.sessionRowsStart,
          nextBreakAtMs: isFresh
            ? prev.timer.breakIntervalMin * 60 * 1000
            : Math.max(
                prev.timer.nextBreakAtMs,
                prev.timer.accumulatedMs + prev.timer.breakIntervalMin * 60 * 1000
              ),
        },
      };
    });
  };

  const handleStopTimer = (note: string) => {
    const now = Date.now();
    const totalMs =
      state.timer.isRunning && state.timer.startedAt
        ? state.timer.accumulatedMs + Math.max(0, now - state.timer.startedAt)
        : state.timer.accumulatedMs;
    const durationSec = Math.floor(totalMs / 1000);
    const durationMin = Math.floor(durationSec / 60);

    setState((prev) => {
      const todayKey = formatDateKey();
      const totalSecWithRem = prev.secondsAwardedCoinRemainder + durationSec;
      const earnedCoins = Math.floor(totalSecWithRem / 600);
      const proj = prev.projects.find(
        (p) => p.id === (prev.timer.projectId ?? prev.activeProjectId)
      );
      const rowsAdded = proj ? Math.max(0, proj.rows - prev.timer.sessionRowsStart) : 0;

      const next: AppState = {
        ...prev,
        totalSecondsAllTime: prev.totalSecondsAllTime + durationSec,
        secondsAwardedCoinRemainder: totalSecWithRem % 600,
        yarnCoins: prev.yarnCoins + earnedCoins,
        dailyMinutesMap: {
          ...prev.dailyMinutesMap,
          [todayKey]:
            (prev.dailyMinutesMap[todayKey] ?? 0) +
            Math.max(durationMin, durationSec >= 30 ? 1 : 0),
        },
        sessions:
          durationSec >= 10
            ? [
                {
                  id: `sess-${now}`,
                  projectId: proj?.id ?? 'unknown',
                  projectName: proj?.name ?? 'Вязание',
                  startedAt: now - totalMs,
                  endedAt: now,
                  durationMs: totalMs,
                  rowsAdded,
                  yarnCoinsEarned: earnedCoins,
                  note,
                },
                ...prev.sessions,
              ]
            : prev.sessions,
        pet: { ...prev.pet, lastKnitAt: durationSec >= 10 ? now : prev.pet.lastKnitAt },
        dailyChallenge: { ...prev.dailyChallenge },
        timer: {
          ...prev.timer,
          isRunning: false,
          startedAt: null,
          accumulatedMs: 0,
          nextBreakAtMs: prev.timer.breakIntervalMin * 60 * 1000,
        },
      };
      if (durationMin > 0) {
        advanceChallenge(next, 'minutes', durationMin);
      }
      return next;
    });

    const earnedPreview = Math.floor((state.secondsAwardedCoinRemainder + durationSec) / 600);
    showNotice(earnedPreview > 0 ? `Сессия сохранена! +${earnedPreview} кл.` : 'Сессия сохранена');
  };

  const handleSetBreakInterval = (min: 30 | 45 | 60) => {
    setState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        breakIntervalMin: min,
        nextBreakAtMs: Math.max(elapsedMs + min * 60 * 1000, min * 60 * 1000),
      },
    }));
  };

  const handleTakeBreak = () => {
    setShowBreakModal(false);
    setState((prev) => {
      const next: AppState = {
        ...prev,
        dailyChallenge: { ...prev.dailyChallenge },
        timer: {
          ...prev.timer,
          skippedBreaksStreak: 0,
          turtleMode: false,
          nextBreakAtMs: elapsedMs + prev.timer.breakIntervalMin * 60 * 1000,
        },
      };
      advanceChallenge(next, 'break', 1);
      return next;
    });
    showNotice('Отличная разминка! Питомец снова полон сил.');
  };

  const handleSkipBreak = () => {
    setShowBreakModal(false);
    setState((prev) => {
      const skips = prev.timer.skippedBreaksStreak + 1;
      const turnedTurtle = skips >= 3;
      if (turnedTurtle) {
        showNotice('3 пропуска подряд — питомец в шутку превратился в черепашку!');
      }
      return {
        ...prev,
        timer: {
          ...prev.timer,
          skippedBreaksStreak: skips,
          turtleMode: turnedTurtle,
          nextBreakAtMs: elapsedMs + prev.timer.breakIntervalMin * 60 * 1000,
        },
      };
    });
  };

  const [justHatchedSpecies, setJustHatchedSpecies] = useState<PetSpecies | null>(null);

  const handleTapEgg = () => {
    if (state.pet.hasChosenStarter) return;
    const currentTaps = Math.max(0, Math.min(EGG_TAPS_REQUIRED, state.pet.eggTaps ?? 0));
    const nextTapCount = Math.min(EGG_TAPS_REQUIRED, currentTaps + 1);
    const willHatch = nextTapCount >= EGG_TAPS_REQUIRED;
    const picked = willHatch ? pickRandomStarterSpecies() : null;

    setState((prev) => {
      if (prev.pet.hasChosenStarter) return prev;
      const prevTaps = Math.max(0, Math.min(EGG_TAPS_REQUIRED, prev.pet.eggTaps ?? 0));
      const updatedTaps = Math.min(EGG_TAPS_REQUIRED, prevTaps + 1);

      if (updatedTaps >= EGG_TAPS_REQUIRED && picked) {
        const starterSet = new Set(STARTER_PET_SPECIES);
        const preservedNonStarters = prev.pet.unlockedSpecies.filter(
          (s) => !starterSet.has(s) && (s !== 'ninja_cat' || Boolean(prev.pet.legendaryUnlocked))
        );
        return {
          ...prev,
          pet: {
            ...prev.pet,
            species: picked,
            hasChosenStarter: true,
            eggTaps: EGG_TAPS_REQUIRED,
            hatchedAtTotalRows: prev.totalRowsAllTime,
            unlockedSpecies: Array.from(new Set([...preservedNonStarters, picked])),
          },
        };
      }

      return {
        ...prev,
        pet: {
          ...prev.pet,
          eggTaps: updatedTaps,
        },
      };
    });

    if (willHatch && picked) {
      vibrate([60, 40, 90]);
      setJustHatchedSpecies(picked);
      const item = PET_CATALOG.find((p) => p.id === picked);
      showNotice(
        `Поздравляем! Из яйца вылупился ${item?.name ?? 'питомец'} и получил 1-й уровень!`
      );
    } else {
      vibrate(14);
    }
  };

  const handleSelectSpecies = (species: PetSpecies) => {
    setState((prev) => {
      const target = PET_CATALOG.find((p) => p.id === species);
      if (
        !prev.pet.hasChosenStarter ||
        !prev.pet.unlockedSpecies.includes(species) ||
        (target?.rarity === 'legendary' && !prev.pet.legendaryUnlocked)
      ) {
        return prev;
      }
      return {
        ...prev,
        pet: { ...prev.pet, species },
      };
    });
  };

  const handleBuySpecies = (id: PetSpecies) => {
    const item = PET_CATALOG.find((p) => p.id === id);
    if (!item || !state.pet.hasChosenStarter || state.pet.unlockedSpecies.includes(id)) return;
    const currentLevel = getPetLevelInfo(
      state.totalRowsAllTime,
      state.pet.hasChosenStarter,
      state.pet.hatchedAtTotalRows
    ).level;
    if (!meetsPetLevelRequirement(item, currentLevel) || state.yarnCoins < item.cost) {
      return;
    }

    setState((prev) => {
      const prevLevel = getPetLevelInfo(
        prev.totalRowsAllTime,
        prev.pet.hasChosenStarter,
        prev.pet.hatchedAtTotalRows
      ).level;
      if (
        !prev.pet.hasChosenStarter ||
        prev.pet.unlockedSpecies.includes(id) ||
        !meetsPetLevelRequirement(item, prevLevel) ||
        prev.yarnCoins < item.cost
      ) {
        return prev;
      }
      return {
        ...prev,
        yarnCoins: prev.yarnCoins - item.cost,
        pet: {
          ...prev.pet,
          unlockedSpecies: [...prev.pet.unlockedSpecies, id],
          species: id,
          ...(item.rarity === 'legendary' ? { legendaryUnlocked: true } : {}),
        },
      };
    });
    vibrate(item.rarity === 'legendary' ? [60, 40, 90] : 24);
    showNotice(`${item.name} теперь с вами!`);
  };

  const handleBuyOrSelectFrame = (id: WallFrame) => {
    const frame = FRAME_CATALOG.find((f) => f.id === id);
    if (!frame) return;
    setState((prev) => {
      const unlocked = prev.pet.unlockedFrames.includes(id);
      if (!unlocked) {
        if (prev.yarnCoins < frame.cost) return prev;
        return {
          ...prev,
          yarnCoins: prev.yarnCoins - frame.cost,
          pet: {
            ...prev.pet,
            unlockedFrames: [...prev.pet.unlockedFrames, id],
            activeFrame: id,
          },
        };
      }
      return {
        ...prev,
        pet: { ...prev.pet, activeFrame: id },
      };
    });
  };

  const handleSaveProject = (project: Project, isNew: boolean) => {
    const currentLevel = getPetLevelInfo(
      state.totalRowsAllTime,
      state.pet.hasChosenStarter,
      state.pet.hatchedAtTotalRows
    ).level;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        dailyChallenge: { ...prev.dailyChallenge },
        projects: isNew
          ? [{ ...updateProjectYarnProgress(project), startPetLevel: currentLevel }, ...prev.projects]
          : prev.projects.map((p) =>
              p.id === project.id
                ? updateProjectYarnProgress({
                    ...project,
                    endPetLevel: project.status === 'done' ? currentLevel : project.endPetLevel,
                    finishedDate:
                      project.status === 'done' && !project.finishedDate
                        ? formatDateKey()
                        : project.finishedDate,
                  })
                : p
            ),
        activeProjectId: isNew ? project.id : prev.activeProjectId,
      };
      if (!isNew && project.notes.trim()) {
        advanceChallenge(next, 'note', 1);
      }
      return next;
    });
    showNotice(isNew ? 'Проект создан' : 'Проект обновлён');
  };

  const handleDeleteProject = (id: string) => {
    setState((prev) => {
      const remaining = prev.projects.filter((p) => p.id !== id);
      return {
        ...prev,
        projects: remaining,
        activeProjectId:
          prev.activeProjectId === id ? (remaining[0]?.id ?? null) : prev.activeProjectId,
      };
    });
    showNotice('Проект удалён');
  };

  const handleSetProjectStatus = (
    id: string,
    status: ProjectStatus,
    deduction?: { stashItemId?: string; skeins?: number; returnToStash?: boolean }
  ) => {
    const lvl = getPetLevelInfo(
      state.totalRowsAllTime,
      state.pet.hasChosenStarter,
      state.pet.hatchedAtTotalRows
    ).level;
    let noticeMsg: string | null = null;

    setState((prev) => {
      const target = prev.projects.find((p) => p.id === id);
      if (!target) return prev;

      let nextStash = [...(prev.yarnStash ?? [])];
      let nextProjectPatch: Partial<Project> = {
        status,
        finishedDate: status === 'done' ? formatDateKey() : undefined,
        endPetLevel: status === 'done' ? lvl : target.endPetLevel,
      };

      if (status === 'done' && deduction?.stashItemId && (deduction.skeins ?? 0) > 0) {
        const idx = nextStash.findIndex((y) => y.id === deduction.stashItemId);
        if (idx !== -1) {
          const yarn = nextStash[idx];
          const available = Math.max(0, Math.round((yarn.skeinsTotal - yarn.skeinsUsed) * 10) / 10);
          const applied = Math.round(Math.min(available, Math.max(0, deduction.skeins ?? 0)) * 10) / 10;
          if (applied > 0) {
            nextStash[idx] = {
              ...yarn,
              skeinsUsed: Math.round(Math.min(yarn.skeinsTotal, yarn.skeinsUsed + applied) * 10) / 10,
            };
            nextProjectPatch = {
              ...nextProjectPatch,
              stashItemId: yarn.id,
              yarnDeducted: true,
              deductedSkeins: applied,
            };
            noticeMsg = `Проект завершён! Списано ${applied} мот. («${yarn.brand}»).`;
          } else {
            noticeMsg = 'Проект завершён и добавлен на стену работ! На складе не осталось доступных мотков.';
          }
        }
      } else if (status !== 'done' && deduction?.returnToStash && target.yarnDeducted && target.stashItemId && (target.deductedSkeins ?? 0) > 0) {
        const idx = nextStash.findIndex((y) => y.id === target.stashItemId);
        if (idx !== -1) {
          const yarn = nextStash[idx];
          const returned = Math.round(Math.min(yarn.skeinsUsed, target.deductedSkeins ?? 0) * 10) / 10;
          nextStash[idx] = {
            ...yarn,
            skeinsUsed: Math.round(Math.max(0, yarn.skeinsUsed - returned) * 10) / 10,
          };
          nextProjectPatch = {
            ...nextProjectPatch,
            yarnDeducted: false,
            deductedSkeins: 0,
          };
          noticeMsg = `Проект снова в работе. Возвращено на склад: ${returned} мот.`;
        }
      }

      if (!noticeMsg && status === 'done') {
        noticeMsg = 'Проект завершён и добавлен на стену работ!';
      }

      return {
        ...prev,
        yarnStash: nextStash,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, ...nextProjectPatch } : p)),
      };
    });

    if (noticeMsg) {
      showNotice(noticeMsg);
    }
  };

  const handleApplyYarnEstimate = (projectId: string, payload: YarnEstimatePayload) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const primary = payload.primaryYarn;
        const updated = {
          ...p,
          estimatedGrams: payload.grams,
          estimatedMeters: payload.meters,
          plannedSkeins: payload.plannedSkeins ?? p.plannedSkeins,
          stashItemId: primary?.stashItemId ?? p.stashItemId,
          yarnBrand: primary?.stashItemId ? primary.brand : (p.yarnBrand || primary?.brand || ''),
          yarnColor: primary?.stashItemId ? primary.colorName : p.yarnColor,
          secondaryYarn: payload.secondaryYarn === null ? undefined : (payload.secondaryYarn ?? p.secondaryYarn),
          yarnBlendSummary: payload.yarnBlendSummary,
        };
        return updateProjectYarnProgress(updated);
      }),
    }));
  };

  const handleApplyGauge = (
    projectId: string,
    targetRows: number,
    gaugeStitches10cm: number,
    gaugeRows10cm: number
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? updateProjectYarnProgress({ ...p, targetRows, gaugeStitches10cm, gaugeRows10cm })
          : p
      ),
    }));
  };

  const handleCloudSignIn = async () => {
    try {
      await signInWithGoogleCloud();
      showNotice('Аккаунт Google подключён');
    } catch {
      showNotice('Вход через Google отменён или недоступен');
    }
  };

  const handleCloudSignOut = async () => {
    try {
      await signOutGoogleCloud();
      showNotice('Облачная синхронизация отключена');
    } catch {
      showNotice('Не удалось выйти из аккаунта Google');
    }
  };

  const handleCloudSyncNow = async () => {
    if (!cloudUser) return;
    setCloudStatus('syncing');
    setCloudError(null);
    const ts = Date.now();
    lastPushedTsRef.current = ts;
    try {
      await pushCloudState(cloudUser.uid, stateRef.current, ts);
      cloudInitializedRef.current = true;
      setCloudLastSyncAt(ts);
      setCloudStatus('synced');
      showNotice('Данные сохранены в облако');
    } catch {
      setCloudError('Не удалось сохранить в облако');
      setCloudStatus('error');
      showNotice('Не удалось сохранить в облако');
    }
  };

  const handleCloudPullNow = async () => {
    if (!cloudUser) return;
    setCloudStatus('syncing');
    setCloudError(null);
    try {
      const snap = await pullCloudState(cloudUser.uid);
      if (!snap || !snap.appData) {
        setCloudStatus('synced');
        showNotice('В облаке пока нет сохранённых данных');
        return;
      }
      lastPushedTsRef.current = snap.clientUpdatedAt;
      isApplyingRemoteRef.current = true;
      setState((prev) =>
        normalizeLoadedAppState(
          {
            ...snap.appData,
            yarnStash: snap.appData.yarnStash ?? prev.yarnStash,
            customCharts: snap.appData.customCharts ?? prev.customCharts,
            pdfMetas: snap.appData.pdfMetas ?? prev.pdfMetas,
          },
          prev
        )
      );
      cloudInitializedRef.current = true;
      setCloudLastSyncAt(snap.clientUpdatedAt);
      setCloudStatus('synced');
      window.setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 250);
      showNotice('Данные загружены из облака');
    } catch {
      setCloudError('Не удалось загрузить из облака');
      setCloudStatus('error');
      showNotice('Не удалось загрузить из облака');
    }
  };

  const handleSaveYarn = (item: YarnStashItem, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      yarnStash: isNew
        ? [item, ...(prev.yarnStash ?? [])]
        : (prev.yarnStash ?? []).map((y) => (y.id === item.id ? item : y)),
    }));
    showNotice(isNew ? 'Пряжа добавлена на склад' : 'Карточка пряжи обновлена');
  };

  const handleDeleteYarn = (id: string) => {
    setState((prev) => ({
      ...prev,
      yarnStash: (prev.yarnStash ?? []).filter((y) => y.id !== id),
    }));
    showNotice('Пряжа удалена со склада');
  };

  const handleAdjustYarnUsed = (id: string, deltaUsed: number) => {
    setState((prev) => ({
      ...prev,
      yarnStash: (prev.yarnStash ?? []).map((y) => {
        if (y.id !== id) return y;
        const nextUsed = Math.round(Math.min(y.skeinsTotal, Math.max(0, y.skeinsUsed + deltaUsed)) * 10) / 10;
        return { ...y, skeinsUsed: nextUsed };
      }),
    }));
  };

  const handleApplyYarnToProject = (item: YarnStashItem) => {
    if (!activeProject) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              stashItemId: item.id,
              yarnBrand: item.brand,
              yarnColor: item.colorName,
            }
          : p
      ),
    }));
    showNotice(`Пряжа «${item.brand}» привязана к проекту «${activeProject.name}»`);
  };

  const handleFinishYarnGame = useCallback(
    (score: number, coinsEarned: number) => {
      const today = formatDateKey();
      setState((prev) => {
        const usedToday = prev.yarnGame?.date === today ? prev.yarnGame.bonusCoinsToday : 0;
        const safeCoins = Math.max(0, Math.min(10 - usedToday, coinsEarned));
        return {
          ...prev,
          yarnCoins: prev.yarnCoins + safeCoins,
          yarnGame: {
            date: today,
            bonusCoinsToday: usedToday + safeCoins,
            bestScore: Math.max(prev.yarnGame?.bestScore ?? 0, score),
          },
        };
      });
      if (coinsEarned > 0) {
        showNotice(`Отличная игра! +${coinsEarned} бонусн. кл.`);
      }
    },
    [showNotice]
  );

  const handleAddPdfMeta = (meta: PdfMeta) => {
    setState((prev) => ({
      ...prev,
      pdfMetas: [meta, ...prev.pdfMetas],
      activePatternId: meta.id,
    }));
  };

  const handleUpdatePdfMeta = (meta: PdfMeta) => {
    setState((prev) => ({
      ...prev,
      pdfMetas: prev.pdfMetas.map((m) => (m.id === meta.id ? meta : m)),
    }));
  };

  const handleDeletePdfMeta = (id: string) => {
    setState((prev) => ({
      ...prev,
      pdfMetas: prev.pdfMetas.filter((m) => m.id !== id),
      activePatternId: prev.activePatternId === id ? null : prev.activePatternId,
    }));
  };

  const handleSaveCustomChart = (chart: CustomChart) => {
    setState((prev) => {
      const exists = prev.customCharts.some((c) => c.id === chart.id);
      return {
        ...prev,
        customCharts: exists
          ? prev.customCharts.map((c) => (c.id === chart.id ? chart : c))
          : [chart, ...prev.customCharts],
      };
    });
  };

  const handleDeleteCustomChart = (id: string) => {
    setState((prev) => ({
      ...prev,
      customCharts: prev.customCharts.filter((c) => c.id !== id),
      activePatternId: prev.activePatternId === id ? null : prev.activePatternId,
    }));
    showNotice('Схема удалена');
  };

  const handleClaimQuest = useCallback(
    (slotKey: keyof QuestSlotsState) => {
      let claimedCoins = 0;
      setState((prev) => {
        const synced = syncQuestSlotsWithActivity(
          prev.quests,
          prev.dailyChallenge,
          prev.dailyRowsMap,
          prev.dailyMinutesMap
        );
        const slot = synced[slotKey];
        if (!slot.completed || slot.claimed) return prev;
        claimedCoins = slot.rewardCoins;
        const nextQuests: QuestSlotsState = {
          ...synced,
          [slotKey]: { ...slot, claimed: true },
        };
        return {
          ...prev,
          yarnCoins: prev.yarnCoins + slot.rewardCoins,
          quests: nextQuests,
          dailyChallenge: questToLegacyDailyChallenge(nextQuests.easyDaily),
        };
      });
      if (claimedCoins > 0) {
        showNotice(`Награда получена: +${claimedCoins} кл.!`);
      }
    },
    [showNotice]
  );

  const handleImportJson = (text: string) => {
    const parsed = parseImportedJson(text);
    if (!parsed) {
      showNotice('Не удалось прочитать файл резервной копии');
      return;
    }
    setState(parsed);
    showNotice('Резервная копия успешно восстановлена');
  };

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      showNotice('Браузер не поддерживает уведомления');
      return;
    }
    const perm = await Notification.requestPermission();
    setState((prev) => ({ ...prev, notificationsEnabled: perm === 'granted' }));
    showNotice(perm === 'granted' ? 'Уведомления включены' : 'Уведомления не разрешены');
  };

  const handleRegisterProfile = async (name: string, password: string) => {
    const profile = await registerLocalProfile(name, password);
    const initialProfileState = createResetState();
    saveProfileState(profile.id, initialProfileState);
    setState(initialProfileState);
    setActiveProfile(profile);
    setActiveTab('home');
    showNotice(`Профиль «${profile.name}» создан`);
  };

  const handleLoginProfile = async (name: string, password: string) => {
    const profile = await loginLocalProfile(name, password);
    setState(loadProfileState(profile.id));
    setActiveProfile(profile);
    setActiveTab('home');
    showNotice(`Вход выполнен: ${profile.name}`);
  };

  const handleLogoutProfile = () => {
    logoutLocalProfile();
    setActiveProfile(null);
    setState(createResetState());
    setActiveTab('home');
    showNotice('Вы вышли из профиля');
  };

  /** Сбрасывает все локальные данные к начальному состоянию приложения. */
  const handleResetAllData = useCallback(() => {
    setState(createResetState());
    setActiveTab('home');
    void clearAllMedia().then(
      () => showNotice('Профиль и все локальные данные сброшены'),
      () => showNotice('Профиль сброшен, но не удалось очистить вложения')
    );
  }, [showNotice]);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleSetAccentTheme = (accentTheme: AccentThemeId) => {
    setState((prev) => ({
      ...prev,
      accentTheme,
    }));
  };

  const handleSetCustomAccentHex = (hex: string) => {
    setState((prev) => ({
      ...prev,
      accentTheme: 'custom',
      customAccentHex: normalizeHex(hex),
    }));
  };

  const isDark = state.theme === 'dark';

  if (!activeProfile) {
    return (
      <ProfileAuthView
        profileNames={getProfileNames()}
        onRegister={handleRegisterProfile}
        onLogin={handleLoginProfile}
      />
    );
  }

  return (
    <>
      <div className="kp-no-print min-h-screen bg-md-surface text-ink flex flex-col transition-colors duration-200">
        <TopAppBar
          activeTab={activeTab}
          desktopItems={DESKTOP_NAV_ITEMS}
          isDark={isDark}
          claimableQuestsCount={claimableQuestsCount}
          onSelectTab={setActiveTab}
          onCreateProject={() => {
            setActiveTab('projects');
            setCreateProjectSignal((s) => s + 1);
          }}
          onToggleTheme={handleToggleTheme}
        />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:py-7">
        {activeTab === 'home' && (
          <HomeView
            state={state}
            quests={activeQuests}
            activeProject={activeProject}
            justHatchedSpecies={justHatchedSpecies}
            onNavigate={setActiveTab}
            onQuickAddRow={() => handleChangeCounter('rows', 1)}
            onCreateProject={() => {
              setActiveTab('projects');
              setCreateProjectSignal((s) => s + 1);
            }}
            onClaimQuest={handleClaimQuest}
            onTapEgg={handleTapEgg}
            onDismissHatchBanner={() => setJustHatchedSpecies(null)}
          />
        )}

        {activeTab === 'counter' && (
          <CounterView
            state={state}
            activeProject={activeProject}
            elapsedMs={elapsedMs}
            onChangeCounter={handleChangeCounter}
            onResetCounter={handleResetCounter}
            onUpdateLabels={handleUpdateLabels}
            onUpdateCycleRule={handleUpdateCycleRule}
            onAddReminder={handleAddReminder}
            onDeleteReminder={handleDeleteReminder}
            onSelectProject={(id) => setState((prev) => ({ ...prev, activeProjectId: id }))}
            onToggleTimer={handleToggleTimer}
            onStopTimer={handleStopTimer}
            onSetBreakInterval={handleSetBreakInterval}
            onTakeBreak={handleTakeBreak}
            onOpenPetTab={() => setActiveTab('pet')}
            onOpenPatternsTab={() => setActiveTab('patterns')}
            onCreateProjectClick={() => {
              setActiveTab('projects');
              setCreateProjectSignal((s) => s + 1);
            }}
            onSetProjectStatus={handleSetProjectStatus}
          />
        )}

        {activeTab === 'pet' && (
          <PetView
            state={state}
            justHatchedSpecies={justHatchedSpecies}
            onTapEgg={handleTapEgg}
            onDismissHatchBanner={() => setJustHatchedSpecies(null)}
            onSelectSpecies={handleSelectSpecies}
            onRenamePet={(name) => setState((prev) => ({ ...prev, pet: { ...prev.pet, name } }))}
            onBuyOrSelectFrame={handleBuyOrSelectFrame}
            onBuySpecies={handleBuySpecies}
            onTakeBreak={handleTakeBreak}
            onFinishYarnGame={handleFinishYarnGame}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            state={state}
            activeProject={activeProject}
            openCreateModalSignal={createProjectSignal}
            onSaveProject={handleSaveProject}
            onDeleteProject={handleDeleteProject}
            onSelectProjectAndCount={(id) => {
              setState((prev) => ({ ...prev, activeProjectId: id }));
              setActiveTab('counter');
            }}
            onSetProjectStatus={handleSetProjectStatus}
            onApplyYarnEstimate={handleApplyYarnEstimate}
            onApplyGauge={handleApplyGauge}
            onSaveYarn={handleSaveYarn}
            onDeleteYarn={handleDeleteYarn}
            onAdjustYarnUsed={handleAdjustYarnUsed}
            onApplyYarnToProject={handleApplyYarnToProject}
            onPrintProject={(project) => triggerPrint({ kind: 'project', project })}
            onPrintStash={() => triggerPrint({ kind: 'stash' })}
            onNotify={showNotice}
          />
        )}

        {activeTab === 'patterns' && (
          <PatternsView
            state={state}
            activeProject={activeProject}
            onChangeCounter={handleChangeCounter}
            onAddPdfMeta={handleAddPdfMeta}
            onUpdatePdfMeta={handleUpdatePdfMeta}
            onDeletePdfMeta={handleDeletePdfMeta}
            onSaveCustomChart={handleSaveCustomChart}
            onDeleteCustomChart={handleDeleteCustomChart}
            onSelectPattern={(id) => setState((prev) => ({ ...prev, activePatternId: id }))}
            onNotify={showNotice}
          />
        )}

        {activeTab === 'quests' && (
          <QuestsView
            state={state}
            quests={activeQuests}
            onClaimQuest={handleClaimQuest}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            state={state}
            quests={activeQuests}
            onClaimQuest={handleClaimQuest}
            onNavigate={setActiveTab}
            onExportJson={() => {
              exportStateAsJson(state);
              showNotice('JSON-копия сохранена');
            }}
            onImportJson={handleImportJson}
            onToggleHaptics={() =>
              setState((prev) => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }))
            }
            onToggleTheme={handleToggleTheme}
            onRequestNotifications={handleRequestNotifications}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            state={state}
            profileName={activeProfile.name}
            cloudUser={
              cloudUser
                ? {
                    displayName: cloudUser.displayName ?? cloudUser.email ?? 'Google',
                    email: cloudUser.email ?? '',
                    photoURL: cloudUser.photoURL,
                  }
                : null
            }
            cloudStatus={cloudStatus}
            cloudLastSyncAt={cloudLastSyncAt}
            cloudError={cloudError}
            onCloudSignIn={handleCloudSignIn}
            onCloudSignOut={handleCloudSignOut}
            onCloudSyncNow={handleCloudSyncNow}
            onCloudPullNow={handleCloudPullNow}
            onLogoutProfile={handleLogoutProfile}
            onToggleTheme={handleToggleTheme}
            onSetAccentTheme={handleSetAccentTheme}
            onSetCustomAccentHex={handleSetCustomAccentHex}
            onToggleHaptics={() =>
              setState((prev) => ({ ...prev, hapticsEnabled: !prev.hapticsEnabled }))
            }
            onRequestNotifications={handleRequestNotifications}
            onSetBreakInterval={handleSetBreakInterval}
            onExportJson={() => {
              exportStateAsJson(state);
              showNotice('JSON-копия сохранена');
            }}
            onImportJson={handleImportJson}
            onResetAllData={handleResetAllData}
            onOpenAbout={() => setActiveTab('about')}
          />
        )}

        {activeTab === 'about' && (
          <AboutView state={state} onNavigate={setActiveTab} />
        )}
      </main>

      <BottomNavBar
        activeTab={activeTab}
        items={BOTTOM_NAV_ITEMS}
        onSelectTab={setActiveTab}
      />

      {showBreakModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl border border-hairline bg-surface p-6 text-center shadow-xl">
            <div className="mx-auto w-12 h-12 rounded-full bg-amber-soft flex items-center justify-center text-amber">
              <Coffee className="w-6 h-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-ink">Время разминки</h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Встань и разомнись на 5 минут, твой питомец тоже потягивается.
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Пропущено подряд: {state.timer.skippedBreaksStreak} из 3
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleTakeBreak}
                className="w-full min-h-[46px] rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover cursor-pointer"
              >
                Размяться 5 минут
              </button>
              <button
                type="button"
                onClick={handleSkipBreak}
                className="w-full min-h-[42px] rounded-xl border border-hairline text-xs font-medium text-ink-muted hover:bg-surface-muted cursor-pointer"
              >
                Пропустить на этот раз
              </button>
            </div>
          </div>
        </div>
      )}

      {cloudConflict && cloudUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl border border-hairline bg-surface p-6 text-center shadow-xl space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-sage-soft flex items-center justify-center text-sage">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">
                В облаке найдены данные
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Сохранение с устройства {cloudConflict.deviceLabel} (
                {new Date(cloudConflict.clientUpdatedAt).toLocaleString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                ). Выберите, какую копию оставить.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  lastPushedTsRef.current = cloudConflict.clientUpdatedAt;
                  isApplyingRemoteRef.current = true;
                  setState((prev) =>
                    normalizeLoadedAppState(
                      {
                        ...cloudConflict.appData,
                        yarnStash: cloudConflict.appData.yarnStash ?? prev.yarnStash,
                        customCharts: cloudConflict.appData.customCharts ?? prev.customCharts,
                        pdfMetas: cloudConflict.appData.pdfMetas ?? prev.pdfMetas,
                      },
                      prev
                    )
                  );
                  setCloudLastSyncAt(cloudConflict.clientUpdatedAt);
                  setCloudConflict(null);
                  cloudInitializedRef.current = true;
                  window.setTimeout(() => {
                    isApplyingRemoteRef.current = false;
                  }, 250);
                  showNotice('Данные загружены из облака');
                }}
                className="w-full min-h-[46px] rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover cursor-pointer"
              >
                Загрузить из облака
              </button>
              <button
                type="button"
                onClick={() => {
                  setCloudConflict(null);
                  void handleCloudSyncNow();
                }}
                className="w-full min-h-[42px] rounded-xl border border-hairline text-xs font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                Заменить облако текущими данными
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-24 lg:bottom-6 right-4 z-50 max-w-xs rounded-2xl bg-ink text-canvas px-4 py-3 text-xs sm:text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      <OfflineIndicator />
      </div>
      <PrintSheet target={printTarget} state={state} />
    </>
  );
}
