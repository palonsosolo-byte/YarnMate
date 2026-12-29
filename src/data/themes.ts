import { AccentThemeId, ThemeMode } from '../types/knitpet';

export interface ThemeTokens {
  '--kp-canvas': string;
  '--kp-surface': string;
  '--kp-surface-muted': string;
  '--kp-surface-alt': string;
  '--kp-ink': string;
  '--kp-ink-muted': string;
  '--kp-hairline': string;
  '--kp-sage': string;
  '--kp-sage-hover': string;
  '--kp-sage-soft': string;
  '--kp-amber': string;
  '--kp-amber-soft': string;
  '--kp-amber-ink': string;
  '--kp-rust': string;
  '--md-surface': string;
  '--md-container-low': string;
  '--md-container': string;
  '--md-container-high': string;
  '--md-container-highest': string;
  '--md-primary-container': string;
  '--md-on-primary-container': string;
  '--md-secondary-container': string;
  '--md-on-secondary-container': string;
  '--md-outline-variant': string;
}

export interface AccentThemeMeta {
  id: Exclude<AccentThemeId, 'custom'>;
  name: string;
  subtitle: string;
  swatchesLight: [string, string, string]; // [canvas, primary, container]
  swatchesDark: [string, string, string];
  light: ThemeTokens;
  dark: ThemeTokens;
}

export const DEFAULT_ACCENT_THEME: AccentThemeId = 'sage_classic';
export const DEFAULT_CUSTOM_ACCENT_HEX = '#2D6A56';

export const ACCENT_THEMES: AccentThemeMeta[] = [
  {
    id: 'sage_classic',
    name: 'Шалфейная классика',
    subtitle: 'Спокойный лесной шалфей и кремовый холст',
    swatchesLight: ['#F7F6F3', '#2D6A56', '#CFE9DF'],
    swatchesDark: ['#141917', '#48947A', '#1E4A3B'],
    light: {
      '--kp-canvas': '#F7F6F3',
      '--kp-surface': '#FFFFFF',
      '--kp-surface-muted': '#EFECE6',
      '--kp-surface-alt': '#FAF9F6',
      '--kp-ink': '#1E2522',
      '--kp-ink-muted': '#5B6460',
      '--kp-hairline': '#E3E0D8',
      '--kp-sage': '#2D6A56',
      '--kp-sage-hover': '#245645',
      '--kp-sage-soft': '#E8F1ED',
      '--kp-amber': '#B87A2D',
      '--kp-amber-soft': '#F7EFE2',
      '--kp-amber-ink': '#704A19',
      '--kp-rust': '#9E473D',
      '--md-surface': '#F7F6F3',
      '--md-container-low': '#F2F0EC',
      '--md-container': '#ECEAE4',
      '--md-container-high': '#E6E3DC',
      '--md-container-highest': '#DFDCD4',
      '--md-primary-container': '#CFE9DF',
      '--md-on-primary-container': '#123D2F',
      '--md-secondary-container': '#D7EAE2',
      '--md-on-secondary-container': '#173F31',
      '--md-outline-variant': '#D5D1C8',
    },
    dark: {
      '--kp-canvas': '#141917',
      '--kp-surface': '#1C2320',
      '--kp-surface-muted': '#262F2B',
      '--kp-surface-alt': '#212A26',
      '--kp-ink': '#EEECE5',
      '--kp-ink-muted': '#9BA5A0',
      '--kp-hairline': '#2F3B36',
      '--kp-sage': '#48947A',
      '--kp-sage-hover': '#3B7F68',
      '--kp-sage-soft': '#21372F',
      '--kp-amber': '#D3984B',
      '--kp-amber-soft': '#332718',
      '--kp-amber-ink': '#F1C98D',
      '--kp-rust': '#D4796F',
      '--md-surface': '#141917',
      '--md-container-low': '#1A211E',
      '--md-container': '#202825',
      '--md-container-high': '#27312D',
      '--md-container-highest': '#2F3B36',
      '--md-primary-container': '#1E4A3B',
      '--md-on-primary-container': '#CBEBDF',
      '--md-secondary-container': '#234237',
      '--md-on-secondary-container': '#CDE8DD',
      '--md-outline-variant': '#34423C',
    },
  },
  {
    id: 'mint_sweater',
    name: 'Мятный свитер',
    subtitle: 'Свежий эвкалипт и прохладный молочный тон',
    swatchesLight: ['#F3F8F6', '#1B7468', '#CBECE5'],
    swatchesDark: ['#111B19', '#3D998B', '#184A43'],
    light: {
      '--kp-canvas': '#F3F8F6',
      '--kp-surface': '#FFFFFF',
      '--kp-surface-muted': '#E7F0ED',
      '--kp-surface-alt': '#F7FBFA',
      '--kp-ink': '#192623',
      '--kp-ink-muted': '#526560',
      '--kp-hairline': '#D8E5E0',
      '--kp-sage': '#1B7468',
      '--kp-sage-hover': '#145E54',
      '--kp-sage-soft': '#E2F3EF',
      '--kp-amber': '#B27A34',
      '--kp-amber-soft': '#F8EFE0',
      '--kp-amber-ink': '#6C491A',
      '--kp-rust': '#A34842',
      '--md-surface': '#F3F8F6',
      '--md-container-low': '#ECF4F1',
      '--md-container': '#E5EFEA',
      '--md-container-high': '#DCE9E3',
      '--md-container-highest': '#D3E2DB',
      '--md-primary-container': '#CBECE5',
      '--md-on-primary-container': '#0E3E37',
      '--md-secondary-container': '#D4EDE7',
      '--md-on-secondary-container': '#13423B',
      '--md-outline-variant': '#C9DBD4',
    },
    dark: {
      '--kp-canvas': '#111B19',
      '--kp-surface': '#182522',
      '--kp-surface-muted': '#22322F',
      '--kp-surface-alt': '#1D2C29',
      '--kp-ink': '#E9F2EF',
      '--kp-ink-muted': '#96ABA5',
      '--kp-hairline': '#2C3F3B',
      '--kp-sage': '#3D998B',
      '--kp-sage-hover': '#318276',
      '--kp-sage-soft': '#1B3833',
      '--kp-amber': '#D89E52',
      '--kp-amber-soft': '#332818',
      '--kp-amber-ink': '#F3CD96',
      '--kp-rust': '#D87D75',
      '--md-surface': '#111B19',
      '--md-container-low': '#16221F',
      '--md-container': '#1B2926',
      '--md-container-high': '#22332F',
      '--md-container-highest': '#293D38',
      '--md-primary-container': '#184A43',
      '--md-on-primary-container': '#C5EFE7',
      '--md-secondary-container': '#1E403B',
      '--md-on-secondary-container': '#CAEBE4',
      '--md-outline-variant': '#304540',
    },
  },
  {
    id: 'cashmere_beige',
    name: 'Кашемировый беж',
    subtitle: 'Мягкий кремовый кашемир и тёплый орех',
    swatchesLight: ['#F8F4ED', '#805A34', '#EFE1CE'],
    swatchesDark: ['#1B1814', '#A87C4F', '#4A3520'],
    light: {
      '--kp-canvas': '#F8F4ED',
      '--kp-surface': '#FFFDF9',
      '--kp-surface-muted': '#EFE7DA',
      '--kp-surface-alt': '#FBF8F2',
      '--kp-ink': '#2A231C',
      '--kp-ink-muted': '#6B5E51',
      '--kp-hairline': '#E4DACB',
      '--kp-sage': '#805A34',
      '--kp-sage-hover': '#6A4928',
      '--kp-sage-soft': '#F3E9DB',
      '--kp-amber': '#A86E2A',
      '--kp-amber-soft': '#F7EBDA',
      '--kp-amber-ink': '#664015',
      '--kp-rust': '#9E4B3B',
      '--md-surface': '#F8F4ED',
      '--md-container-low': '#F3EDE3',
      '--md-container': '#EDE5D9',
      '--md-container-high': '#E6DDD0',
      '--md-container-highest': '#DFD5C6',
      '--md-primary-container': '#EFE1CE',
      '--md-on-primary-container': '#432C15',
      '--md-secondary-container': '#ECE0D0',
      '--md-on-secondary-container': '#47321D',
      '--md-outline-variant': '#D8CDBE',
    },
    dark: {
      '--kp-canvas': '#1B1814',
      '--kp-surface': '#24201B',
      '--kp-surface-muted': '#2F2A23',
      '--kp-surface-alt': '#29241E',
      '--kp-ink': '#F2ECE2',
      '--kp-ink-muted': '#AFA395',
      '--kp-hairline': '#3A342B',
      '--kp-sage': '#A87C4F',
      '--kp-sage-hover': '#936A41',
      '--kp-sage-soft': '#36291C',
      '--kp-amber': '#D99F54',
      '--kp-amber-soft': '#372917',
      '--kp-amber-ink': '#F5CE97',
      '--kp-rust': '#D87E71',
      '--md-surface': '#1B1814',
      '--md-container-low': '#211D18',
      '--md-container': '#28231D',
      '--md-container-high': '#302A23',
      '--md-container-highest': '#39322A',
      '--md-primary-container': '#4A3520',
      '--md-on-primary-container': '#F1DFC7',
      '--md-secondary-container': '#403021',
      '--md-on-secondary-container': '#EDE0CE',
      '--md-outline-variant': '#433B31',
    },
  },
  {
    id: 'dark_chocolate',
    name: 'Тёмный шоколад',
    subtitle: 'Горький какао, эспрессо и тёплая карамель',
    swatchesLight: ['#F6F1ED', '#5E3929', '#EAD8CE'],
    swatchesDark: ['#181210', '#A56D52', '#4D3024'],
    light: {
      '--kp-canvas': '#F6F1ED',
      '--kp-surface': '#FFFDFB',
      '--kp-surface-muted': '#ECE2DB',
      '--kp-surface-alt': '#FAF6F3',
      '--kp-ink': '#261C18',
      '--kp-ink-muted': '#67564E',
      '--kp-hairline': '#E2D4CC',
      '--kp-sage': '#5E3929',
      '--kp-sage-hover': '#4C2D20',
      '--kp-sage-soft': '#F0E4DD',
      '--kp-amber': '#B5732C',
      '--kp-amber-soft': '#F8EDE0',
      '--kp-amber-ink': '#6C4214',
      '--kp-rust': '#9E4239',
      '--md-surface': '#F6F1ED',
      '--md-container-low': '#F1EAE4',
      '--md-container': '#EAE1DA',
      '--md-container-high': '#E3D8CF',
      '--md-container-highest': '#DCCFC5',
      '--md-primary-container': '#EAD8CE',
      '--md-on-primary-container': '#3B2116',
      '--md-secondary-container': '#EBDDD4',
      '--md-on-secondary-container': '#41271C',
      '--md-outline-variant': '#D6C6BC',
    },
    dark: {
      '--kp-canvas': '#181210',
      '--kp-surface': '#221A17',
      '--kp-surface-muted': '#2E231F',
      '--kp-surface-alt': '#271E1B',
      '--kp-ink': '#F3EAE4',
      '--kp-ink-muted': '#B2A096',
      '--kp-hairline': '#3C2F2A',
      '--kp-sage': '#A56D52',
      '--kp-sage-hover': '#915C43',
      '--kp-sage-soft': '#35241D',
      '--kp-amber': '#DC9E56',
      '--kp-amber-soft': '#382817',
      '--kp-amber-ink': '#F5CE99',
      '--kp-rust': '#DC7D73',
      '--md-surface': '#181210',
      '--md-container-low': '#1E1714',
      '--md-container': '#251D19',
      '--md-container-high': '#2E241F',
      '--md-container-highest': '#372B25',
      '--md-primary-container': '#4D3024',
      '--md-on-primary-container': '#F3DDD2',
      '--md-secondary-container': '#422C23',
      '--md-on-secondary-container': '#EEDCD3',
      '--md-outline-variant': '#44352F',
    },
  },
  {
    id: 'lavender_blanket',
    name: 'Лавандовый плед',
    subtitle: 'Спокойный пыльно-сиреневый и мягкий лён',
    swatchesLight: ['#F6F4F9', '#674F8E', '#E4DCF2'],
    swatchesDark: ['#16141D', '#8C72B8', '#3B2E54'],
    light: {
      '--kp-canvas': '#F6F4F9',
      '--kp-surface': '#FFFFFF',
      '--kp-surface-muted': '#ECE8F3',
      '--kp-surface-alt': '#FAF9FC',
      '--kp-ink': '#231F2B',
      '--kp-ink-muted': '#5F596B',
      '--kp-hairline': '#E0DAE9',
      '--kp-sage': '#674F8E',
      '--kp-sage-hover': '#554078',
      '--kp-sage-soft': '#EEE8F7',
      '--kp-amber': '#B57A35',
      '--kp-amber-soft': '#F8EFE3',
      '--kp-amber-ink': '#6D4719',
      '--kp-rust': '#A3474F',
      '--md-surface': '#F6F4F9',
      '--md-container-low': '#F0EDF6',
      '--md-container': '#EAE6F2',
      '--md-container-high': '#E3DEED',
      '--md-container-highest': '#DCD6E8',
      '--md-primary-container': '#E4DCF2',
      '--md-on-primary-container': '#31214C',
      '--md-secondary-container': '#E6E0F0',
      '--md-on-secondary-container': '#362750',
      '--md-outline-variant': '#D3CCE0',
    },
    dark: {
      '--kp-canvas': '#16141D',
      '--kp-surface': '#1F1C29',
      '--kp-surface-muted': '#2A2637',
      '--kp-surface-alt': '#242130',
      '--kp-ink': '#EEEBF5',
      '--kp-ink-muted': '#A49EB4',
      '--kp-hairline': '#373247',
      '--kp-sage': '#8C72B8',
      '--kp-sage-hover': '#7A60A6',
      '--kp-sage-soft': '#2B243B',
      '--kp-amber': '#D9A05B',
      '--kp-amber-soft': '#352A1B',
      '--kp-amber-ink': '#F4D09F',
      '--kp-rust': '#DB7D85',
      '--md-surface': '#16141D',
      '--md-container-low': '#1B1924',
      '--md-container': '#221F2D',
      '--md-container-high': '#2A2637',
      '--md-container-highest': '#332E42',
      '--md-primary-container': '#3B2E54',
      '--md-on-primary-container': '#E6DCF8',
      '--md-secondary-container': '#332A47',
      '--md-on-secondary-container': '#E1D9F2',
      '--md-outline-variant': '#3F3952',
    },
  },
  {
    id: 'nordic_denim',
    name: 'Скандинавский деним',
    subtitle: 'Приглушённый сине-серый деним и чистый воздух',
    swatchesLight: ['#F3F6F9', '#325B80', '#D4E4F3'],
    swatchesDark: ['#12171D', '#5484B0', '#213B54'],
    light: {
      '--kp-canvas': '#F3F6F9',
      '--kp-surface': '#FFFFFF',
      '--kp-surface-muted': '#E7EDF3',
      '--kp-surface-alt': '#F8FAFC',
      '--kp-ink': '#1B232B',
      '--kp-ink-muted': '#54616E',
      '--kp-hairline': '#D8E1EA',
      '--kp-sage': '#325B80',
      '--kp-sage-hover': '#264969',
      '--kp-sage-soft': '#E5EEF6',
      '--kp-amber': '#B47932',
      '--kp-amber-soft': '#F8EFE2',
      '--kp-amber-ink': '#6C4718',
      '--kp-rust': '#A34848',
      '--md-surface': '#F3F6F9',
      '--md-container-low': '#ECF1F6',
      '--md-container': '#E5ECF2',
      '--md-container-high': '#DDE5EE',
      '--md-container-highest': '#D5DFE9',
      '--md-primary-container': '#D4E4F3',
      '--md-on-primary-container': '#14314B',
      '--md-secondary-container': '#DAE6F2',
      '--md-on-secondary-container': '#1B364F',
      '--md-outline-variant': '#CAD5E1',
    },
    dark: {
      '--kp-canvas': '#12171D',
      '--kp-surface': '#1A212A',
      '--kp-surface-muted': '#242D38',
      '--kp-surface-alt': '#1F2731',
      '--kp-ink': '#EBF0F5',
      '--kp-ink-muted': '#98A6B5',
      '--kp-hairline': '#2E3A47',
      '--kp-sage': '#5484B0',
      '--kp-sage-hover': '#44729C',
      '--kp-sage-soft': '#1E2D3D',
      '--kp-amber': '#D89E54',
      '--kp-amber-soft': '#342818',
      '--kp-amber-ink': '#F3CE99',
      '--kp-rust': '#D97C7C',
      '--md-surface': '#12171D',
      '--md-container-low': '#171D25',
      '--md-container': '#1D242E',
      '--md-container-high': '#242E3A',
      '--md-container-highest': '#2B3745',
      '--md-primary-container': '#213B54',
      '--md-on-primary-container': '#D1E5F7',
      '--md-secondary-container': '#23364A',
      '--md-on-secondary-container': '#D4E4F4',
      '--md-outline-variant': '#344252',
    },
  },
  {
    id: 'warm_terracotta',
    name: 'Тёплая терракота',
    subtitle: 'Пряная корица, глина и тёплый солнечный тон',
    swatchesLight: ['#F9F4F0', '#A44832', '#F4DAD2'],
    swatchesDark: ['#1C1412', '#C96850', '#54261C'],
    light: {
      '--kp-canvas': '#F9F4F0',
      '--kp-surface': '#FFFDFB',
      '--kp-surface-muted': '#F1E6DF',
      '--kp-surface-alt': '#FCF8F5',
      '--kp-ink': '#2A1F1C',
      '--kp-ink-muted': '#6B5852',
      '--kp-hairline': '#E6D6CD',
      '--kp-sage': '#A44832',
      '--kp-sage-hover': '#8C3B27',
      '--kp-sage-soft': '#F8E7E2',
      '--kp-amber': '#B27728',
      '--kp-amber-soft': '#F8EFE0',
      '--kp-amber-ink': '#6B4512',
      '--kp-rust': '#9B3B35',
      '--md-surface': '#F9F4F0',
      '--md-container-low': '#F4EDE8',
      '--md-container': '#EEE5DE',
      '--md-container-high': '#E7DCD3',
      '--md-container-highest': '#E0D3C9',
      '--md-primary-container': '#F4DAD2',
      '--md-on-primary-container': '#4D1D12',
      '--md-secondary-container': '#F2DFD8',
      '--md-on-secondary-container': '#4D2319',
      '--md-outline-variant': '#DBC9BF',
    },
    dark: {
      '--kp-canvas': '#1C1412',
      '--kp-surface': '#261B18',
      '--kp-surface-muted': '#332521',
      '--kp-surface-alt': '#2B201C',
      '--kp-ink': '#F5ECE8',
      '--kp-ink-muted': '#B5A19A',
      '--kp-hairline': '#41302B',
      '--kp-sage': '#C96850',
      '--kp-sage-hover': '#B4563F',
      '--kp-sage-soft': '#3B221C',
      '--kp-amber': '#DBA04E',
      '--kp-amber-soft': '#372916',
      '--kp-amber-ink': '#F6D195',
      '--kp-rust': '#E07D75',
      '--md-surface': '#1C1412',
      '--md-container-low': '#221815',
      '--md-container': '#2A1E1B',
      '--md-container-high': '#332521',
      '--md-container-highest': '#3D2D28',
      '--md-primary-container': '#54261C',
      '--md-on-primary-container': '#FADBD3',
      '--md-secondary-container': '#47261F',
      '--md-on-secondary-container': '#F3DCD6',
      '--md-outline-variant': '#4A3731',
    },
  },
];

export const CUSTOM_COLOR_QUICK_SWATCHES = [
  '#2D6A56',
  '#1B7468',
  '#325B80',
  '#674F8E',
  '#A44832',
  '#805A34',
  '#5E3929',
  '#9E3F64',
];

export function normalizeHex(hex: string | undefined): string {
  if (!hex) return DEFAULT_CUSTOM_ACCENT_HEX;
  const cleaned = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
    return cleaned.toUpperCase();
  }
  return DEFAULT_CUSTOM_ACCENT_HEX;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return rgbToHex(v, v, v);
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return rgbToHex(
    hue2rgb(p, q, hn + 1 / 3) * 255,
    hue2rgb(p, q, hn) * 255,
    hue2rgb(p, q, hn - 1 / 3) * 255
  );
}

function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function buildCustomThemeTokens(
  rawHex: string,
  mode: ThemeMode
): { tokens: ThemeTokens; effectiveAccent: string; contrastAdjusted: boolean } {
  const safeHex = normalizeHex(rawHex);
  const { r, g, b } = hexToRgb(safeHex);
  const { h, s, l } = rgbToHsl(r, g, b);
  const baseSat = Math.min(68, Math.max(18, s));

  if (mode === 'light') {
    let tunedL = Math.min(44, Math.max(22, l));
    let accent = hslToHex(h, baseSat, tunedL);
    let adjusted = Math.abs(tunedL - l) > 2;

    while (getContrastRatio('#FFFFFF', accent) < 4.5 && tunedL > 16) {
      tunedL -= 2;
      accent = hslToHex(h, baseSat, tunedL);
      adjusted = true;
    }

    const hover = hslToHex(h, baseSat, Math.max(12, tunedL - 7));
    const soft = hslToHex(h, Math.min(42, baseSat * 0.65), 93);
    const primaryCont = hslToHex(h, Math.min(46, baseSat * 0.72), 88);
    const onPrimaryCont = hslToHex(h, Math.min(65, baseSat), 16);
    const secondaryCont = hslToHex(h, Math.min(34, baseSat * 0.55), 89);
    const onSecondaryCont = hslToHex(h, Math.min(55, baseSat * 0.85), 18);
    const subtleSat = Math.min(14, Math.max(5, baseSat * 0.22));

    return {
      effectiveAccent: accent,
      contrastAdjusted: adjusted,
      tokens: {
        '--kp-canvas': hslToHex(h, subtleSat, 96.5),
        '--kp-surface': '#FFFFFF',
        '--kp-surface-muted': hslToHex(h, subtleSat, 92.5),
        '--kp-surface-alt': hslToHex(h, subtleSat * 0.7, 98),
        '--kp-ink': hslToHex(h, subtleSat, 13),
        '--kp-ink-muted': hslToHex(h, subtleSat * 0.8, 37),
        '--kp-hairline': hslToHex(h, subtleSat, 86.5),
        '--kp-sage': accent,
        '--kp-sage-hover': hover,
        '--kp-sage-soft': soft,
        '--kp-amber': '#B87A2D',
        '--kp-amber-soft': '#F7EFE2',
        '--kp-amber-ink': '#704A19',
        '--kp-rust': '#9E473D',
        '--md-surface': hslToHex(h, subtleSat, 96.5),
        '--md-container-low': hslToHex(h, subtleSat, 94.5),
        '--md-container': hslToHex(h, subtleSat, 92),
        '--md-container-high': hslToHex(h, subtleSat, 89.5),
        '--md-container-highest': hslToHex(h, subtleSat, 86.5),
        '--md-primary-container': primaryCont,
        '--md-on-primary-container': onPrimaryCont,
        '--md-secondary-container': secondaryCont,
        '--md-on-secondary-container': onSecondaryCont,
        '--md-outline-variant': hslToHex(h, subtleSat, 81.5),
      },
    };
  }

  // Dark mode
  let tunedL = Math.min(54, Math.max(40, l));
  let accent = hslToHex(h, Math.min(62, Math.max(24, baseSat)), tunedL);
  let adjusted = Math.abs(tunedL - l) > 2;
  const darkCanvas = hslToHex(h, Math.min(18, Math.max(7, baseSat * 0.25)), 9);

  while (getContrastRatio('#FFFFFF', accent) < 3.6 && tunedL > 32) {
    tunedL -= 2;
    accent = hslToHex(h, Math.min(62, Math.max(24, baseSat)), tunedL);
    adjusted = true;
  }
  while (getContrastRatio(darkCanvas, accent) < 3.8 && tunedL < 58) {
    tunedL += 2;
    accent = hslToHex(h, Math.min(62, Math.max(24, baseSat)), tunedL);
    adjusted = true;
  }

  const hover = hslToHex(h, Math.min(62, baseSat), Math.max(26, tunedL - 7));
  const subtleSat = Math.min(16, Math.max(7, baseSat * 0.24));

  return {
    effectiveAccent: accent,
    contrastAdjusted: adjusted,
    tokens: {
      '--kp-canvas': darkCanvas,
      '--kp-surface': hslToHex(h, subtleSat, 13),
      '--kp-surface-muted': hslToHex(h, subtleSat, 17.5),
      '--kp-surface-alt': hslToHex(h, subtleSat, 15.5),
      '--kp-ink': hslToHex(h, subtleSat * 0.5, 92),
      '--kp-ink-muted': hslToHex(h, subtleSat * 0.6, 65),
      '--kp-hairline': hslToHex(h, subtleSat, 21.5),
      '--kp-sage': accent,
      '--kp-sage-hover': hover,
      '--kp-sage-soft': hslToHex(h, Math.min(36, baseSat * 0.55), 18),
      '--kp-amber': '#D3984B',
      '--kp-amber-soft': '#332718',
      '--kp-amber-ink': '#F1C98D',
      '--kp-rust': '#D4796F',
      '--md-surface': darkCanvas,
      '--md-container-low': hslToHex(h, subtleSat, 11.5),
      '--md-container': hslToHex(h, subtleSat, 14.5),
      '--md-container-high': hslToHex(h, subtleSat, 18),
      '--md-container-highest': hslToHex(h, subtleSat, 21.5),
      '--md-primary-container': hslToHex(h, Math.min(44, baseSat * 0.7), 22),
      '--md-on-primary-container': hslToHex(h, Math.min(48, baseSat * 0.75), 86),
      '--md-secondary-container': hslToHex(h, Math.min(34, baseSat * 0.55), 21),
      '--md-on-secondary-container': hslToHex(h, Math.min(44, baseSat * 0.68), 85),
      '--md-outline-variant': hslToHex(h, subtleSat, 24.5),
    },
  };
}

export function resolveThemeTokens(
  mode: ThemeMode,
  accentTheme: AccentThemeId = DEFAULT_ACCENT_THEME,
  customAccentHex?: string
): ThemeTokens {
  if (accentTheme === 'custom') {
    return buildCustomThemeTokens(customAccentHex ?? DEFAULT_CUSTOM_ACCENT_HEX, mode).tokens;
  }
  const found = ACCENT_THEMES.find((t) => t.id === accentTheme) ?? ACCENT_THEMES[0];
  return mode === 'dark' ? found.dark : found.light;
}

export function applyThemeToDocument(
  mode: ThemeMode,
  accentTheme: AccentThemeId = DEFAULT_ACCENT_THEME,
  customAccentHex?: string
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = mode === 'dark';
  root.classList.toggle('dark', isDark);

  const tokens = resolveThemeTokens(mode, accentTheme, customAccentHex);
  (Object.entries(tokens) as [keyof ThemeTokens, string][]).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? tokens['--kp-canvas'] : tokens['--kp-sage']);
  }
}
