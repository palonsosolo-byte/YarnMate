import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  MonitorDown,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  /** Показывать кнопку с пошаговой инструкцией, если браузер ещё не выдал системный prompt (например, Safari на Mac или предпросмотр в iframe). */
  showFallbackGuide?: boolean;
  /** Показывать спокойную отметку, если приложение уже запущено как отдельная установленная программа. */
  showInstalledStatus?: boolean;
}

export function PWAInstallButton({
  compact = false,
  showFallbackGuide = true,
  showInstalledStatus = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isDesktop, platform, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      setCopiedUrl(false);
    }
  };

  if (isInstalled) {
    if (!showInstalledStatus) return null;
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-sage-soft px-3.5 py-2 text-xs font-semibold text-sage whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        Установлено как отдельная программа
      </span>
    );
  }

  // Прямая установка в один клик (Chrome, Edge, Яндекс Браузер на Windows/macOS/Linux и Android)
  if (isInstallable) {
    const InstallIcon = isDesktop ? MonitorDown : Download;
    const label = isDesktop
      ? compact
        ? 'Установить на ПК'
        : 'Установить на компьютер'
      : 'Установить YarnMate';

    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'px-4 py-2 text-xs bg-md-container-high text-ink hover:bg-md-container-highest'
            : 'px-5 py-2.5 text-sm bg-sage text-white hover:bg-sage-hover'
        }`}
      >
        <InstallIcon className="w-4 h-4 shrink-0" />
        {label}
      </button>
    );
  }

  // iPhone / iPad Safari
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact
              ? 'px-3.5 py-2 text-xs border border-hairline bg-surface text-ink hover:bg-surface-muted'
              : 'px-4 py-2.5 text-sm bg-md-container-high text-ink hover:bg-md-container-highest'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          На экран iPhone
        </button>

        {showGuide && (
          <div
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] border border-md-outline-variant bg-surface p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-ink">
                  Установка на iPhone и iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Закрыть"
                  className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-ink-muted list-decimal list-inside">
                <li>
                  Нажмите кнопку <strong className="text-ink">«Поделиться»</strong> внизу Safari.
                </li>
                <li>
                  Выберите пункт <strong className="text-ink">«На экран Домой»</strong>.
                </li>
                <li>Подтвердите — YarnMate будет работать офлайн как отдельное приложение.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-full bg-sage py-2.5 text-sm font-semibold text-white hover:bg-sage-hover transition-colors cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Компьютер (Windows, macOS, Linux) или Android без активного prompt (например, macOS Safari, Firefox, iframe-предпросмотр)
  if (showFallbackGuide && (isDesktop || platform.isAndroid)) {
    const appUrl = typeof window !== 'undefined' ? window.location.href : '';
    const buttonLabel = isDesktop
      ? compact
        ? 'Установить на ПК'
        : 'Установить на компьютер'
      : 'Как установить приложение';

    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact
              ? 'px-4 py-2 text-xs border border-hairline bg-surface text-ink hover:bg-surface-muted'
              : 'px-4 py-2.5 text-sm bg-md-container-high text-ink hover:bg-md-container-highest'
          }`}
        >
          <Laptop className="w-4 h-4 shrink-0 text-sage" />
          {buttonLabel}
        </button>

        {showGuide && (
          <div
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-[28px] border border-md-outline-variant bg-surface p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                    <MonitorDown className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink">
                      Установка YarnMate на компьютер
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Отдельное окно, ярлык на рабочем столе и офлайн-работа
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Закрыть"
                  className="p-1.5 rounded-full text-ink-muted hover:bg-md-container hover:text-ink cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {platform.isInIframe && (
                <div className="rounded-2xl bg-amber-soft border border-amber/30 p-4 space-y-3">
                  <p className="text-xs sm:text-sm text-ink leading-relaxed">
                    Сейчас приложение открыто внутри окна предпросмотра — в этом режиме браузеры скрывают кнопку установки программ. Откройте YarnMate в отдельной вкладке браузера, чтобы появилась установка на компьютер.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={appUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold hover:bg-sage-hover transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Открыть в новой вкладке
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface border border-hairline text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-sage" />
                          Ссылка скопирована
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Скопировать ссылку
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3 text-sm text-ink-muted leading-relaxed">
                {platform.browserKind === 'firefox' && (
                  <div className="rounded-2xl bg-md-container-low border border-md-outline-variant/60 p-3.5 text-xs sm:text-sm">
                    <strong className="text-ink">Firefox на компьютере:</strong> этот браузер не поддерживает установку веб-приложений в виде отдельной программы. Откройте ссылку YarnMate в <strong className="text-ink">Google Chrome</strong>, <strong className="text-ink">Microsoft Edge</strong>, <strong className="text-ink">Яндекс Браузере</strong> или <strong className="text-ink">Safari</strong> (macOS).
                  </div>
                )}

                {(!platform.isMac || platform.browserKind !== 'safari') && (
                  <div className="rounded-2xl bg-md-container-low border border-md-outline-variant/60 p-4 space-y-2">
                    <p className="font-semibold text-ink text-sm">
                      Windows, Linux и macOS (Chrome, Edge, Яндекс Браузер)
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm">
                      <li>
                        Нажмите на значок <strong className="text-ink">монитора со стрелкой</strong> в правой части адресной строки браузера.
                      </li>
                      <li>
                        Либо откройте меню браузера (<strong className="text-ink">⋮</strong> или <strong className="text-ink">⋯</strong>) → <strong className="text-ink">«Транслировать, сохранить и поделиться»</strong> (или <strong className="text-ink">«Приложения»</strong>) → <strong className="text-ink">«Установить YarnMate»</strong>.
                      </li>
                      <li>
                        Ярлык появится в меню «Пуск», на рабочем столе и в панели задач — приложение будет запускаться в собственном окне.
                      </li>
                    </ol>
                  </div>
                )}

                {(platform.isMac || platform.browserKind === 'safari') && (
                  <div className="rounded-2xl bg-md-container-low border border-md-outline-variant/60 p-4 space-y-2">
                    <p className="font-semibold text-ink text-sm">macOS (Safari 17 и новее)</p>
                    <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm">
                      <li>
                        В верхней строке меню Safari откройте <strong className="text-ink">«Файл»</strong> → <strong className="text-ink">«Добавить в Dock…»</strong> (или нажмите «Поделиться» → «Добавить в Dock»).
                      </li>
                      <li>
                        Подтвердите название <strong className="text-ink">YarnMate</strong> и нажмите <strong className="text-ink">«Добавить»</strong> — программа появится в Dock и Launchpad.
                      </li>
                    </ol>
                  </div>
                )}

                {platform.isAndroid && (
                  <div className="rounded-2xl bg-md-container-low border border-md-outline-variant/60 p-4 space-y-1.5">
                    <p className="font-semibold text-ink text-sm">Android (Chrome / Edge)</p>
                    <p className="text-xs sm:text-sm">
                      Откройте меню <strong className="text-ink">⋮</strong> в правом верхнем углу браузера и выберите <strong className="text-ink">«Установить приложение»</strong> или <strong className="text-ink">«Добавить на главный экран»</strong>.
                    </p>
                  </div>
                )}

                <p className="text-xs text-ink-muted">
                  После установки интерфейс и ваши счётчики работают без интернета. Чтобы перенести проекты из обычной вкладки в установленную программу, войдите через Google в «Настройках» или сделайте экспорт JSON.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full rounded-full bg-sage py-2.5 text-sm font-semibold text-white hover:bg-sage-hover transition-colors cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 lg:bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-full border border-amber/30 bg-amber-soft px-4 py-2 text-xs font-medium text-amber-ink shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Офлайн-режим — все счётчики и проекты сохраняются на устройстве</span>
    </div>
  );
}
