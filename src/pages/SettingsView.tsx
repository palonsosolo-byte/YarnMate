import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Clock,
  Cloud,
  CloudOff,
  Download,
  Info,
  LogOut,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  Sun,
  Upload,
  UserRound,
  Vibrate,
} from 'lucide-react';
import {
  ACCENT_THEMES,
  buildCustomThemeTokens,
  CUSTOM_COLOR_QUICK_SWATCHES,
  DEFAULT_ACCENT_THEME,
  DEFAULT_CUSTOM_ACCENT_HEX,
  normalizeHex,
} from '../data/themes';
import { AccentThemeId, AppState } from '../types/knitpet';
import { CloudSyncStatus } from '../firebase/syncService';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface CloudUserSummary {
  displayName: string;
  email: string;
  photoURL?: string | null;
}

interface SettingsViewProps {
  state: AppState;
  profileName: string;
  cloudUser: CloudUserSummary | null;
  cloudStatus: CloudSyncStatus;
  cloudLastSyncAt: number | null;
  cloudError: string | null;
  onCloudSignIn: () => void;
  onCloudSignOut: () => void;
  onCloudSyncNow: () => void;
  onCloudPullNow: () => void;
  onLogoutProfile: () => void;
  onToggleTheme: () => void;
  onSetAccentTheme: (accentTheme: AccentThemeId) => void;
  onSetCustomAccentHex: (hex: string) => void;
  onToggleHaptics: () => void;
  onRequestNotifications: () => void;
  onSetBreakInterval: (min: 30 | 45 | 60) => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onResetAllData: () => void;
  onOpenAbout: () => void;
}

/**
 * Переключатель в стиле Material Design 3 (Switch).
 */
function M3Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative w-12 h-7 rounded-full border-2 transition-colors shrink-0 cursor-pointer ${
        checked
          ? 'bg-sage border-sage'
          : 'bg-md-container-highest border-md-outline-variant'
      }`}
    >
      <span
        className={`absolute top-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
          checked
            ? 'left-[22px] w-5 h-5 bg-white'
            : 'left-[3px] w-4 h-4 bg-ink-muted'
        }`}
      />
    </button>
  );
}

/**
 * Страница настроек приложения (Material Design 3 Settings).
 * Управляет темой, тактильным откликом, уведомлениями, интервалом перерывов,
 * резервным копированием JSON, установкой PWA и сбросом локальных данных.
 */
export function SettingsView({
  state,
  profileName,
  cloudUser,
  cloudStatus,
  cloudLastSyncAt,
  cloudError,
  onCloudSignIn,
  onCloudSignOut,
  onCloudSyncNow,
  onCloudPullNow,
  onLogoutProfile,
  onToggleTheme,
  onSetAccentTheme,
  onSetCustomAccentHex,
  onToggleHaptics,
  onRequestNotifications,
  onSetBreakInterval,
  onExportJson,
  onImportJson,
  onResetAllData,
  onOpenAbout,
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const isDark = state.theme === 'dark';
  const activeAccent = state.accentTheme ?? DEFAULT_ACCENT_THEME;
  const activeCustomHex = normalizeHex(state.customAccentHex);
  const [hexDraft, setHexDraft] = useState(activeCustomHex);

  useEffect(() => {
    setHexDraft(activeCustomHex);
  }, [activeCustomHex]);

  const customPreview = buildCustomThemeTokens(
    activeCustomHex,
    isDark ? 'dark' : 'light'
  );
  const activeThemeLabel =
    activeAccent === 'custom'
      ? `Свой цвет (${activeCustomHex})`
      : ACCENT_THEMES.find((t) => t.id === activeAccent)?.name ?? 'Шалфейная классика';

  /** Чтение выбранного JSON-файла резервной копии и передача на восстановление. */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-sage">
          Параметры
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
          Настройки
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Все изменения сохраняются мгновенно и действуют на Android и в браузере.
        </p>
      </header>

      {/* Профиль */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-11 h-11 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center shrink-0">
            <UserRound className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-ink-muted">Активный профиль</p>
            <p className="mt-0.5 truncate text-base font-semibold text-ink">{profileName}</p>
            <p className="text-xs text-ink-muted">Данные сохраняются отдельно на этом устройстве</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogoutProfile}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-md-container-high text-ink text-sm font-semibold hover:bg-md-container-highest cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Выйти
        </button>
      </section>

      {/* Облачная синхронизация */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                cloudUser
                  ? 'bg-sage-soft text-sage'
                  : 'bg-md-container-high text-ink-muted'
              }`}
            >
              {cloudUser ? <Cloud className="w-5 h-5" /> : <CloudOff className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-ink">
                Облачная синхронизация
              </h2>
              {cloudUser ? (
                <>
                  <p className="mt-0.5 text-sm font-medium text-ink truncate">
                    {cloudUser.displayName} · <span className="text-ink-muted font-normal">{cloudUser.email}</span>
                  </p>
                  <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                    {cloudStatus === 'syncing' && 'Синхронизация…'}
                    {cloudStatus === 'synced' &&
                      (cloudLastSyncAt
                        ? `Синхронизировано в ${new Date(cloudLastSyncAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
                        : 'Синхронизировано')}
                    {cloudStatus === 'error' && (cloudError || 'Не удалось синхронизировать')}
                    {cloudStatus === 'offline' && 'Нет сети — изменения сохранены локально'}
                    {cloudStatus === 'off' && 'Подключено'}
                  </p>
                </>
              ) : (
                <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                  Войдите через Google, чтобы проекты, склад пряжи, схемы и питомец синхронизировались между телефоном и компьютером. Фото и PDF остаются локально на устройстве.
                </p>
              )}
            </div>
          </div>

          {!cloudUser && (
            <button
              type="button"
              onClick={onCloudSignIn}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition-colors cursor-pointer shrink-0"
            >
              <Cloud className="w-4 h-4" />
              Войти через Google
            </button>
          )}
        </div>

        {cloudUser && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onCloudSyncNow}
              disabled={cloudStatus === 'syncing'}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-sage text-white text-xs sm:text-sm font-semibold hover:bg-sage-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${cloudStatus === 'syncing' ? 'animate-spin' : ''}`} />
              Сохранить в облако
            </button>
            <button
              type="button"
              onClick={onCloudPullNow}
              disabled={cloudStatus === 'syncing'}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-md-container-high text-ink text-xs sm:text-sm font-semibold hover:bg-md-container-highest disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Загрузить из облака
            </button>
            <button
              type="button"
              onClick={onCloudSignOut}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full text-ink-muted text-xs sm:text-sm font-medium hover:bg-md-container hover:text-ink transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Отключить облако
            </button>
          </div>
        )}
      </section>

      {/* Внешний вид и отклик */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 divide-y divide-md-outline-variant/50 overflow-hidden">
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center shrink-0">
              {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Вечерняя тёмная тема</p>
              <p className="text-xs text-ink-muted">Комфортный контраст для вязания при лампе</p>
            </div>
          </div>
          <M3Switch checked={isDark} onChange={onToggleTheme} label="Вечерняя тёмная тема" />
        </div>

        {/* Выбор вязаной палитры и своего акцентного цвета */}
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-10 h-10 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">Палитра и акцентный цвет</p>
                <p className="text-xs text-ink-muted truncate">
                  Сейчас: {activeThemeLabel} · адаптируется под светлый и тёмный режим
                </p>
              </div>
            </div>

            {activeAccent !== DEFAULT_ACCENT_THEME && (
              <button
                type="button"
                onClick={() => onSetAccentTheme(DEFAULT_ACCENT_THEME)}
                className="min-h-[38px] px-3.5 rounded-full bg-md-container-high text-xs font-semibold text-ink hover:bg-md-container-highest transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Сбросить к базовой
              </button>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label="Палитра оформления интерфейса"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            {ACCENT_THEMES.map((preset) => {
              const selected = activeAccent === preset.id;
              const swatches = isDark ? preset.swatchesDark : preset.swatchesLight;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSetAccentTheme(preset.id)}
                  className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-surface border-sage ring-1 ring-sage/40'
                      : 'bg-surface-alt border-hairline hover:bg-surface'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex items-center -space-x-1.5 shrink-0" aria-hidden="true">
                      <span
                        className="w-5 h-5 rounded-full border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: swatches[0] }}
                      />
                      <span
                        className="w-5 h-5 rounded-full border border-white/80 dark:border-black/40"
                        style={{ backgroundColor: swatches[1] }}
                      />
                      <span
                        className="w-5 h-5 rounded-full border border-black/10 dark:border-white/15"
                        style={{ backgroundColor: swatches[2] }}
                      />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold text-ink truncate">
                        {preset.name}
                      </span>
                      <span className="block text-xs text-ink-muted truncate">
                        {preset.subtitle}
                      </span>
                    </div>
                  </div>

                  {selected && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })}

            {/* Карточка ручного выбора цвета */}
            <button
              type="button"
              role="radio"
              aria-checked={activeAccent === 'custom'}
              onClick={() => onSetAccentTheme('custom')}
              className={`min-h-[60px] p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                activeAccent === 'custom'
                  ? 'bg-surface border-sage ring-1 ring-sage/40'
                  : 'bg-surface-alt border-hairline hover:bg-surface'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex items-center -space-x-1.5 shrink-0" aria-hidden="true">
                  <span
                    className="w-5 h-5 rounded-full border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: customPreview.tokens['--kp-canvas'] }}
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-white/80 dark:border-black/40"
                    style={{ backgroundColor: customPreview.effectiveAccent }}
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-black/10 dark:border-white/15"
                    style={{ backgroundColor: customPreview.tokens['--md-primary-container'] }}
                  />
                </span>
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-ink truncate">
                    Свой цвет
                  </span>
                  <span className="block text-xs text-ink-muted truncate">
                    Любой оттенок с автоподбором тона
                  </span>
                </div>
              </div>

              {activeAccent === 'custom' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-sage shrink-0">
                  <Check className="w-4 h-4" />
                </span>
              )}
            </button>
          </div>

          {activeAccent === 'custom' && (
            <div className="pt-3 border-t border-hairline space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="relative w-11 h-11 rounded-xl border border-hairline overflow-hidden cursor-pointer shrink-0 block">
                    <input
                      type="color"
                      aria-label="Выбрать свой цвет акцента"
                      value={activeCustomHex}
                      onChange={(e) => onSetCustomAccentHex(e.target.value)}
                      className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                    />
                    <span
                      className="block w-full h-full"
                      style={{ backgroundColor: activeCustomHex }}
                    />
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label="Hex-код акцентного цвета"
                      value={hexDraft}
                      maxLength={7}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setHexDraft(val);
                        if (/^#[0-9A-F]{6}$/.test(val)) {
                          onSetCustomAccentHex(val);
                        }
                      }}
                      onBlur={() => setHexDraft(activeCustomHex)}
                      placeholder={DEFAULT_CUSTOM_ACCENT_HEX}
                      className="w-28 h-10 px-3 rounded-xl border border-hairline bg-surface font-mono text-xs font-semibold text-ink uppercase focus:outline-none focus:border-sage"
                    />
                  </div>
                </div>

                <span className="inline-flex items-center min-h-[38px] px-4 rounded-full bg-sage text-white text-xs font-semibold">
                  Пример кнопки
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {CUSTOM_COLOR_QUICK_SWATCHES.map((swatch) => {
                    const isPicked = activeCustomHex === swatch;
                    return (
                      <button
                        key={swatch}
                        type="button"
                        aria-label={`Выбрать оттенок ${swatch}`}
                        onClick={() => onSetCustomAccentHex(swatch)}
                        className={`w-8 h-8 rounded-full border transition-transform cursor-pointer ${
                          isPicked
                            ? 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface border-white'
                            : 'border-black/15 dark:border-white/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch }}
                      />
                    );
                  })}
                </div>

                {customPreview.contrastAdjusted && (
                  <span className="text-xs text-ink-muted">
                    Яркость скорректирована для чёткого текста на кнопках
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-md-container-high text-ink flex items-center justify-center shrink-0">
              <Vibrate className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Вибрация при нажатиях</p>
              <p className="text-xs text-ink-muted">Мягкий отклик счётчика на Android</p>
            </div>
          </div>
          <M3Switch
            checked={state.hapticsEnabled}
            onChange={onToggleHaptics}
            label="Вибрация при нажатиях"
          />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-amber-soft text-amber-ink flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Уведомления браузера</p>
              <p className="text-xs text-ink-muted">
                Напоминания о перерывах и нужных рядах
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestNotifications}
            className={`min-h-[40px] px-4 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              state.notificationsEnabled
                ? 'bg-md-primary-container text-md-on-primary-container'
                : 'bg-md-container-high text-ink hover:bg-md-container-highest'
            }`}
          >
            {state.notificationsEnabled ? 'Включены' : 'Разрешить'}
          </button>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-md-container-high text-ink flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Напоминание о разминке</p>
              <p className="text-xs text-ink-muted">Как часто предлагать короткий перерыв</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-md-container-highest self-start sm:self-center">
            {([30, 45, 60] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => onSetBreakInterval(min)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  state.timer.breakIntervalMin === min
                    ? 'bg-surface text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {min} мин
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Установка и резервное копирование */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Установка программы и резервная копия
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Устанавливается на компьютер (Windows, macOS, Linux) и телефон как отдельное окно. Данные хранятся локально и в облаке.
            </p>
          </div>
          <PWAInstallButton compact showInstalledStatus />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Экспорт JSON
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-md-container-high text-ink text-sm font-semibold hover:bg-md-container-highest transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Импорт JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="sr-only"
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full text-rust text-sm font-medium hover:bg-rust/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Сбросить профиль
          </button>
        </div>
      </section>

      {/* Ссылка на страницу «О приложении» */}
      <button
        type="button"
        onClick={onOpenAbout}
        className="w-full rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5 flex items-center justify-between gap-4 hover:bg-md-container transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-full bg-md-primary-container text-md-on-primary-container flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">О приложении YarnMate</p>
            <p className="text-xs text-ink-muted">Версия, возможности, установка на компьютер и телефон</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-sage whitespace-nowrap">Открыть</span>
      </button>

      {/* Модальное окно подтверждения сброса */}
      {confirmReset && (
        <div
          onClick={() => setConfirmReset(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] bg-surface border border-md-outline-variant p-6 shadow-xl"
          >
            <h3 className="font-display text-xl font-semibold text-ink">
              Сбросить профиль?
            </h3>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Будут удалены проекты, склад пряжи, схемы, фото, PDF, статистика, настройки и данные питомца. Рекомендуем сначала сделать экспорт JSON. Это действие нельзя отменить.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] px-4 rounded-full text-sm font-medium text-ink hover:bg-md-container cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="min-h-[42px] px-5 rounded-full bg-rust text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Сбросить профиль
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
