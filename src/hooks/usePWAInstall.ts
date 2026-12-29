import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type BrowserKind = 'edge' | 'yandex' | 'chrome' | 'safari' | 'firefox' | 'other';

export interface PlatformInstallContext {
  isIOS: boolean;
  isAndroid: boolean;
  isMac: boolean;
  isWindows: boolean;
  isLinux: boolean;
  isDesktop: boolean;
  browserKind: BrowserKind;
  isInIframe: boolean;
}

// Модульное хранилище гарантирует, что событие beforeinstallprompt не потеряется
// при раннем срабатывании или переключении вкладок (Главная ↔ Настройки ↔ О приложении).
let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedIsInstalled = false;
let listenersInitialized = false;
const subscribers = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function notifySubscribers() {
  subscribers.forEach((listener) => listener());
}

function ensureInstallListeners() {
  if (listenersInitialized || typeof window === 'undefined') return;
  listenersInitialized = true;
  sharedIsInstalled = detectStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedDeferredPrompt = e as BeforeInstallPromptEvent;
    notifySubscribers();
  });

  window.addEventListener('appinstalled', () => {
    sharedIsInstalled = true;
    sharedDeferredPrompt = null;
    notifySubscribers();
  });

  const media = window.matchMedia('(display-mode: standalone)');
  const onDisplayModeChange = () => {
    sharedIsInstalled = detectStandalone();
    if (sharedIsInstalled) {
      sharedDeferredPrompt = null;
    }
    notifySubscribers();
  };
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', onDisplayModeChange);
  }
}

if (typeof window !== 'undefined') {
  ensureInstallListeners();
}

function detectPlatformContext(): PlatformInstallContext {
  if (typeof window === 'undefined') {
    return {
      isIOS: false,
      isAndroid: false,
      isMac: false,
      isWindows: false,
      isLinux: false,
      isDesktop: true,
      browserKind: 'other',
      isInIframe: false,
    };
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const isIPadOS =
    window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
  const isIOS = /iphone|ipad|ipod/.test(ua) || isIPadOS;
  const isAndroid = /android/.test(ua);
  const isMac = !isIOS && /macintosh|mac os x/.test(ua);
  const isWindows = /windows/.test(ua);
  const isLinux = !isAndroid && /linux/.test(ua);
  const isDesktop = !isIOS && !isAndroid;

  let browserKind: BrowserKind = 'other';
  if (/edg\//.test(ua)) {
    browserKind = 'edge';
  } else if (/yabrowser/.test(ua)) {
    browserKind = 'yandex';
  } else if (/firefox|fxios/.test(ua)) {
    browserKind = 'firefox';
  } else if (/chrome|crios|chromium/.test(ua) && !/edg\/|opr\//.test(ua)) {
    browserKind = 'chrome';
  } else if (/safari/.test(ua) && !/chrome|crios|chromium|android/.test(ua)) {
    browserKind = 'safari';
  }

  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }

  return {
    isIOS,
    isAndroid,
    isMac,
    isWindows,
    isLinux,
    isDesktop,
    browserKind,
    isInIframe,
  };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => sharedDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? sharedIsInstalled || detectStandalone() : false
  );
  const [platform] = useState<PlatformInstallContext>(() => detectPlatformContext());

  useEffect(() => {
    ensureInstallListeners();
    const sync = () => {
      setDeferredPrompt(sharedDeferredPrompt);
      setIsInstalled(sharedIsInstalled || detectStandalone());
    };
    sync();
    subscribers.add(sync);
    return () => {
      subscribers.delete(sync);
    };
  }, []);

  const install = async () => {
    if (!sharedDeferredPrompt) return false;
    await sharedDeferredPrompt.prompt();
    const { outcome } = await sharedDeferredPrompt.userChoice;
    if (outcome === 'accepted') {
      sharedIsInstalled = true;
      sharedDeferredPrompt = null;
      notifySubscribers();
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS: platform.isIOS,
    isDesktop: platform.isDesktop,
    platform,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}
