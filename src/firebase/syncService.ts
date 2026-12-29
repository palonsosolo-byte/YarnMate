import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  Unsubscribe,
} from 'firebase/firestore';
import { AppState } from '../types/knitpet';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  stripUndefinedForFirestore,
} from './config';

export interface CloudSyncSnapshot {
  clientUpdatedAt: number;
  deviceLabel: string;
  schemaVersion: number;
  appData: AppState;
}

export type CloudSyncStatus = 'off' | 'syncing' | 'synced' | 'error' | 'offline';

function getDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Web';
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad/i.test(ua)) return 'iOS';
  if (/Mac/i.test(ua)) return 'macOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Web';
}

function profilePath(uid: string): string {
  return `users/${uid}/private/profile`;
}

function syncPath(uid: string): string {
  return `users/${uid}/syncState/main`;
}

/** Strict payload sanitization matching firebase-blueprint.json bounds before writing. */
function sanitizeAppStateForCloud(state: AppState): Record<string, unknown> {
  const safeProjects = state.projects.slice(0, 150);
  const safeSessions = state.sessions.slice(-1000);
  const safePdfMetas = state.pdfMetas.slice(0, 150);
  const safeCustomCharts = state.customCharts.slice(0, 80);
  const safeYarnStash = (state.yarnStash ?? []).slice(0, 300);

  const raw: Record<string, unknown> = {
    version: Math.max(1, Math.min(100, Math.round(state.version || 1))),
    activeProjectId: state.activeProjectId ? state.activeProjectId.slice(0, 128) : null,
    activePatternId: state.activePatternId ? state.activePatternId.slice(0, 128) : null,
    projects: safeProjects,
    sessions: safeSessions,
    pet: {
      ...state.pet,
      hasChosenStarter: Boolean(state.pet.hasChosenStarter),
      eggTaps: Math.max(0, Math.min(10, Math.round(Number(state.pet.eggTaps ?? 0) || 0))),
      legendaryUnlocked: Boolean(state.pet.legendaryUnlocked),
      ...(typeof state.pet.hatchedAtTotalRows === 'number' && Number.isFinite(state.pet.hatchedAtTotalRows)
        ? { hatchedAtTotalRows: Math.max(0, Math.round(state.pet.hatchedAtTotalRows)) }
        : {}),
    },
    yarnCoins: Math.max(0, Math.min(10000000, Math.round(state.yarnCoins || 0))),
    totalRowsAllTime: Math.max(0, Math.round(state.totalRowsAllTime || 0)),
    totalSecondsAllTime: Math.max(0, Number(state.totalSecondsAllTime || 0)),
    dailyRowsMap: state.dailyRowsMap ?? {},
    dailyMinutesMap: state.dailyMinutesMap ?? {},
    rowsAwardedCoinRemainder: Math.max(0, Number(state.rowsAwardedCoinRemainder || 0)),
    secondsAwardedCoinRemainder: Math.max(0, Number(state.secondsAwardedCoinRemainder || 0)),
    timer: state.timer,
    dailyChallenge: state.dailyChallenge,
    pdfMetas: safePdfMetas,
    customCharts: safeCustomCharts,
    yarnStash: safeYarnStash,
    hapticsEnabled: Boolean(state.hapticsEnabled),
    notificationsEnabled: Boolean(state.notificationsEnabled),
    theme: state.theme === 'dark' ? 'dark' : 'light',
    accentTheme: state.accentTheme ?? 'sage_classic',
    customAccentHex:
      typeof state.customAccentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(state.customAccentHex)
        ? state.customAccentHex.toUpperCase()
        : '#2D6A56',
  };
  if (state.quests) {
    raw.quests = state.quests;
  }
  if (state.yarnGame) {
    raw.yarnGame = state.yarnGame;
  }
  return stripUndefinedForFirestore(raw);
}

export function subscribeToAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogleCloud(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  await upsertPrivateProfile(user);
  return user;
}

export async function signOutGoogleCloud(): Promise<void> {
  await signOut(auth);
}

export async function upsertPrivateProfile(user: User): Promise<void> {
  const path = profilePath(user.uid);
  const ref = doc(db, path);
  const email = (user.email ?? '').slice(0, 254);
  const displayName = (user.displayName ?? email.split('@')[0] ?? 'Вязальщица').slice(0, 120);
  const photoURL = user.photoURL ? user.photoURL.slice(0, 512) : undefined;
  if (!email) return;

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload);
    } else {
      const updatePayload: Record<string, unknown> = {
        email,
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updatePayload.photoURL = photoURL;
      await updateDoc(ref, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pullCloudState(uid: string): Promise<CloudSyncSnapshot | null> {
  const path = syncPath(uid);
  const ref = doc(db, path);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      clientUpdatedAt: Number(data.clientUpdatedAt || 0),
      deviceLabel: String(data.deviceLabel || 'Web'),
      schemaVersion: Number(data.schemaVersion || 1),
      appData: data.appData as AppState,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function pushCloudState(
  uid: string,
  state: AppState,
  clientUpdatedAt = Date.now()
): Promise<number> {
  const path = syncPath(uid);
  const ref = doc(db, path);
  const appData = sanitizeAppStateForCloud(state);
  const safeSchemaVersion = Math.max(1, Math.min(100, Math.round(state.version || 1)));
  const deviceLabel = getDeviceLabel().slice(0, 80);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        schemaVersion: safeSchemaVersion,
        clientUpdatedAt: Math.round(clientUpdatedAt),
        deviceLabel,
        appData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        schemaVersion: safeSchemaVersion,
        clientUpdatedAt: Math.round(clientUpdatedAt),
        deviceLabel,
        appData,
        updatedAt: serverTimestamp(),
      });
    }
    return Math.round(clientUpdatedAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToCloudState(
  uid: string,
  onRemoteUpdate: (snap: CloudSyncSnapshot) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = syncPath(uid);
  const ref = doc(db, path);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.data();
      onRemoteUpdate({
        clientUpdatedAt: Number(data.clientUpdatedAt || 0),
        deviceLabel: String(data.deviceLabel || 'Web'),
        schemaVersion: Number(data.schemaVersion || 1),
        appData: data.appData as AppState,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function deleteCloudState(uid: string): Promise<void> {
  const path = syncPath(uid);
  const ref = doc(db, path);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
