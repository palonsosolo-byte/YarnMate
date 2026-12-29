import {
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  Cloud,
  FolderKanban,
  Globe,
  Hash,
  Heart,
  Layers,
  Package,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { AppState, TabId } from '../types/knitpet';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface AboutViewProps {
  state: AppState;
  onNavigate: (tab: TabId) => void;
}

const APP_VERSION = '2.1.0';

/**
 * Страница информации о приложении YarnMate (Material Design 3 About).
 * Содержит полное описание всех возможностей приложения, статистику локальной
 * библиотеки, инструкции по установке PWA и переходы к основным разделам.
 */
export function AboutView({ state, onNavigate }: AboutViewProps) {
  const isOnline = useOnlineStatus();

  const highlights = [
    {
      icon: Layers,
      title: 'На компьютере и телефоне',
      desc: 'Одно приложение на React и TypeScript устанавливается как отдельная программа на Windows, macOS, Linux, Android и iOS.',
    },
    {
      icon: WifiOff,
      title: 'Полная офлайн-работа',
      desc: 'Service Worker кэширует интерфейс, а проекты, склад пряжи, фото и схемы всегда доступны даже без интернета.',
    },
    {
      icon: Cloud,
      title: 'Локально или в облаке',
      desc: 'По умолчанию данные хранятся на устройстве, а при входе через Google автоматически синхронизируются между телефоном и компьютером.',
    },
    {
      icon: Heart,
      title: 'Заботливый компаньон',
      desc: '7 питомцев, 7 рамок и уютная мини-игра — никакого давления, таймеров вины или штрафов за перерывы.',
    },
  ];

  const modules = [
    {
      icon: Hash,
      tab: 'counter' as TabId,
      title: 'Счётчики и режим «Одна рука»',
      points: [
        'Три счётчика: ряды, секции и повторы с собственными названиями и автоматическим пересчётом циклов раппорта.',
        'Тап для +1, удержание для −1, свайпы, вибрация на телефоне и горячие клавиши (Пробел / стрелки) на компьютере.',
        'Режим «Одна рука» на телефоне: крупная панель в зоне большого пальца с кнопками −1 / +1, таймером и выбором правша / левша.',
        'Таймер сессии, напоминания на нужном ряду и мягкие подсказки о разминке каждые 30, 45 или 60 минут.',
      ],
    },
    {
      icon: FolderKanban,
      tab: 'projects' as TabId,
      title: 'Проекты и стена готовых работ',
      points: [
        'Поддержка 8 типов изделий: свитер, кардиган, шарф, шапка, носки, плед, шаль и перчатки.',
        'Учёт статуса (В работе / На паузе / Готово), спиц, заметок с Markdown, фото прогресса, истории изделия и обеих нитей пряжи.',
        'Автоматическое списание мотков со склада при завершении и возврат в остаток при повторном открытии проекта.',
        'Стена готовых работ с галереей завершённых изделий в коллекционных рамках.',
      ],
    },
    {
      icon: Package,
      tab: 'projects' as TabId,
      title: 'Склад пряжи',
      points: [
        'Учёт марки, цвета и оттенка, состава, партии/лота, места хранения, веса и метража каждого мотка.',
        'Ввод метража в режиме «На 100 г» или «За моток» с автоподбором толщины и сохранением точных данных с этикетки.',
        'Быстрые кнопки списания и возврата (−1, −0.5, +1 моток), поиск, фильтры и привязка к активному проекту.',
      ],
    },
    {
      icon: Calculator,
      tab: 'projects' as TabId,
      title: 'Калькуляторы расхода пряжи и плотности 10×10 см',
      points: [
        'Справочник толщины CYC 0–7 + Aran, российские взрослые (42–58) и детские размеры по росту, плюс ручные замеры в см.',
        'Вязание в 1–8 нитей, поддержка двух разных пряж одновременно с разбивкой по каждой нити и подсказкой спиц.',
        'Подстановка пряжи прямо со склада, расчёт мотков по реальному весу этикетки, проверка остатка и запись обеих нитей в проект.',
        'Калькулятор плотности 10×10 см (и любого образца): набор петель, ряды, кратность раппорта, кромочные и запись цели в проект.',
      ],
    },
    {
      icon: BookOpen,
      tab: 'patterns' as TabId,
      title: 'PDF-схемы и редактор узоров',
      points: [
        'Просмотрщик PDF-описаний и изображений с перемещаемой полосой подсветки строки и автосдвигом при подсчёте рядов.',
        'Встроенный редактор схем по клеткам с цветами и условными обозначениями петель (лицевые, изнаночные, накиды, убавки, жгуты).',
        'Кнопки быстрого счётчика рядов и секций прямо на экране схемы.',
      ],
    },
    {
      icon: Heart,
      tab: 'pet' as TabId,
      title: 'Питомец-компаньон и мини-игра',
      points: [
        '7 спутников (Котёнок, Сова, Дракончик, Кролик, Бегемот, Мышонок, Кот-ниндзя) с 4 уровнями редкости и 6 стадиями роста.',
        '7 декоративных рамок для стены работ и комнаты питомца с фильтрацией по редкости.',
        'Мини-игра с клубком для заработка бонусных монет, 20 спокойных заданий (лёгкие, средние и еженедельные) и награды за время вязания.',
      ],
    },
    {
      icon: BarChart3,
      tab: 'stats' as TabId,
      title: 'Статистика, экспорт и резервные копии',
      points: [
        'Дневники активности по рядам и минутам, история сессий, серии дней и 3 одновременных задания на день и неделю.',
        'Экспорт карточек проектов, стены работ и описи склада пряжи в PNG и печать в PDF без сторонних сервисов.',
        'Полная резервная копия данных в JSON и опциональная облачная синхронизация через Google (Firebase).',
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="rounded-[28px] bg-md-container-low border border-md-outline-variant/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-[20px] bg-md-primary-container text-md-on-primary-container flex items-center justify-center font-display text-3xl font-bold shrink-0">
            Y
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink">YarnMate</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Версия {APP_VERSION} · Трекер вязания с питомцем и умными калькуляторами
            </p>
            <p className="mt-2 text-sm text-ink leading-relaxed max-w-xl">
              Уютное офлайн-приложение для вязания: три счётчика с режимом одной руки, склад пряжи, точные калькуляторы расхода и плотности 10×10 см, PDF-схемы, стена работ, облачная синхронизация и заботливый спутник без штрафов.
            </p>
            <p className="mt-2.5 text-xs text-ink-muted flex items-center gap-2">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  isOnline ? 'bg-sage' : 'bg-amber'
                }`}
              />
              {isOnline ? 'Сеть доступна · всё готово к работе' : 'Офлайн-режим · данные защищены'}
            </p>
          </div>
        </div>

        <PWAInstallButton showInstalledStatus />
      </header>

      {/* Ключевые особенности */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-[22px] bg-md-container-low border border-md-outline-variant/55 p-5 space-y-2"
            >
              <span className="w-10 h-10 rounded-2xl bg-md-secondary-container text-md-on-secondary-container flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </span>
              <h2 className="font-display text-lg font-semibold text-ink">{item.title}</h2>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Полное описание всех возможностей */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sage">
            Возможности приложения
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
            Всё для спокойного и точного вязания
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="rounded-[22px] bg-md-container-low border border-md-outline-variant/55 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-ink">
                      {mod.title}
                    </h3>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-ink-muted leading-relaxed list-disc pl-4">
                    {mod.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(mod.tab)}
                  className="self-start text-xs font-semibold text-sage hover:underline cursor-pointer"
                >
                  Открыть раздел →
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Краткая сводка локальной библиотеки */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Ваша библиотека на этом устройстве</h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-ink tabular-nums">
              {state.projects.length}
            </span>
            <span className="text-xs text-ink-muted">проектов</span>
          </div>
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-sage tabular-nums">
              {(state.yarnStash ?? []).length}
            </span>
            <span className="text-xs text-ink-muted">позиций пряжи</span>
          </div>
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-ink tabular-nums">
              {state.totalRowsAllTime}
            </span>
            <span className="text-xs text-ink-muted">всего рядов</span>
          </div>
          <div className="rounded-2xl bg-surface p-3.5">
            <span className="block font-mono text-2xl font-bold text-amber tabular-nums">
              {state.yarnCoins}
            </span>
            <span className="text-xs text-ink-muted">клубков</span>
          </div>
        </div>
      </section>

      {/* Инструкция установки на компьютер и телефон */}
      <section className="rounded-[24px] bg-md-container-low border border-md-outline-variant/60 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Как установить на компьютер, телефон и синхронизировать устройства
        </h2>
        <div className="space-y-3 text-sm text-ink-muted leading-relaxed">
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Компьютер (Windows, macOS, Linux):</strong> откройте YarnMate в Google Chrome, Microsoft Edge или Яндекс Браузере и нажмите кнопку «Установить на компьютер» (или значок установки в правой части адресной строки). На macOS в Safari выберите «Файл» → «Добавить в Dock…». Программа появится в меню «Пуск» / Launchpad и будет запускаться в отдельном окне.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Android и iPhone:</strong> откройте приложение в Chrome, Edge или Safari, нажмите «Установить YarnMate» или «На экран Домой». Иконка появится среди приложений и будет работать в полноэкранном режиме даже без сети.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Cloud className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Синхронизация между устройствами:</strong> в разделе «Настройки» можно войти через Google, чтобы переносить проекты, склад пряжи, схемы и прогресс питомца между телефоном и компьютером.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
            <p>
              <strong className="text-ink">Экспорт и печать:</strong> карточки проектов, стена готовых работ и опись склада пряжи сохраняются в PNG и PDF без сторонних сервисов.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[42px] px-5 rounded-full bg-sage text-white text-xs sm:text-sm font-semibold hover:bg-sage-hover cursor-pointer"
          >
            На главную
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="min-h-[42px] px-5 rounded-full bg-md-container-high text-ink text-xs sm:text-sm font-semibold hover:bg-md-container-highest cursor-pointer"
          >
            Перейти в настройки
          </button>
        </div>
      </section>
    </div>
  );
}
