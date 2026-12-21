// Supported interface languages, flag resolution, and country -> language mapping.
export type SupportedLanguage =
  | 'en' | 'ru' | 'uz' | 'kk' | 'ka' | 'uk' | 'zh' | 'tr'
  | 'hy' | 'az' | 'ro' | 'et' | 'lv' | 'lt' | 'fi' | 'sv';

export type Dictionary = Record<string, string>;

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeName: string;
  flagCode: string;
}

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeName: 'English', flagCode: 'en' },
  { code: 'ru', label: 'Russian', nativeName: 'Русский', flagCode: 'ru' },
  { code: 'ka', label: 'Georgian', nativeName: 'ქართული', flagCode: 'geo' },
  { code: 'uz', label: 'Uzbek', nativeName: "O'zbek", flagCode: 'uzb' },
  { code: 'kk', label: 'Kazakh', nativeName: 'Қазақша', flagCode: 'kaz' },
  { code: 'uk', label: 'Ukrainian', nativeName: 'Українська', flagCode: 'ukr' },
  { code: 'zh', label: 'Chinese', nativeName: '中文', flagCode: 'chn' },
  { code: 'tr', label: 'Turkish', nativeName: 'Türkçe', flagCode: 'tur' },
  { code: 'hy', label: 'Armenian', nativeName: 'Հայերեն', flagCode: 'arm' },
  { code: 'az', label: 'Azerbaijani', nativeName: 'Azərbaycan', flagCode: 'aze' },
  { code: 'ro', label: 'Romanian', nativeName: 'Română', flagCode: 'rou' },
  { code: 'et', label: 'Estonian', nativeName: 'Eesti', flagCode: 'est' },
  { code: 'lv', label: 'Latvian', nativeName: 'Latviešu', flagCode: 'lva' },
  { code: 'lt', label: 'Lithuanian', nativeName: 'Lietuvių', flagCode: 'ltu' },
  { code: 'fi', label: 'Finnish', nativeName: 'Suomi', flagCode: 'fin' },
  { code: 'sv', label: 'Swedish', nativeName: 'Svenska', flagCode: 'swe' },
];

export const LANGUAGE_CODES: SupportedLanguage[] = LANGUAGES.map((l) => l.code);

export function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return typeof value === 'string' && (LANGUAGE_CODES as string[]).includes(value);
}

export const LANGUAGE_FLAG_MAP: Record<string, string> = {
  en: 'en',
  gb: 'en',
  ru: 'ru',
  rus: 'rus',
  ka: 'geo',
  ge: 'geo',
  geo: 'geo',
  uz: 'uzb',
  uzb: 'uzb',
  kk: 'kaz',
  kz: 'kaz',
  kaz: 'kaz',
  uk: 'ukr',
  ua: 'ukr',
  ukr: 'ukr',
  zh: 'chn',
  cn: 'chn',
  chn: 'chn',
  tr: 'tur',
  tur: 'tur',
  hy: 'arm',
  am: 'arm',
  arm: 'arm',
  az: 'aze',
  aze: 'aze',
  ro: 'rou',
  rou: 'rou',
  md: 'mda',
  mda: 'mda',
  et: 'est',
  ee: 'est',
  est: 'est',
  lv: 'lva',
  lva: 'lva',
  lt: 'ltu',
  ltu: 'ltu',
  fi: 'fin',
  fin: 'fin',
  sv: 'swe',
  se: 'swe',
  swe: 'swe',
  by: 'blr',
  blr: 'blr',
};

export function getLanguageFlagSrc(langCode: string): string {
  const code = (langCode || 'en').toLowerCase().trim();
  const file = LANGUAGE_FLAG_MAP[code] || 'en';
  return `/assets/flags/${file}.svg`;
}

/** Flag file (public/assets/flags/<code>.svg) for a language or a region code. */
export function getFlagSrc(code: string): string {
  const c = (code || '').toLowerCase().trim();
  const mapped = LANGUAGE_FLAG_MAP[c];
  if (mapped) return `/assets/flags/${mapped}.svg`;
  const language = LANGUAGES.find((l) => l.code === c);
  return `/assets/flags/${language ? language.flagCode : c}.svg`;
}

/** Language suggested when the customer picks a country (ISO 3166-1 alpha-3 or alpha-2 codes). */
export const REGION_TO_LANGUAGE: Record<string, SupportedLanguage> = {
  UZB: 'uz', UZ: 'uz',
  KAZ: 'kk', KZ: 'kk',
  GEO: 'ka', GE: 'ka',
  UKR: 'uk', UA: 'uk',
  CHN: 'zh', CN: 'zh',
  ARM: 'hy', AM: 'hy',
  AZE: 'az', AZ: 'az',
  TUR: 'tr', TR: 'tr',
  MDA: 'ro', MD: 'ro', ROU: 'ro', RO: 'ro',
  EST: 'et', EE: 'et',
  LVA: 'lv', LV: 'lv',
  LTU: 'lt', LT: 'lt',
  FIN: 'fi', FI: 'fi',
  SWE: 'sv', SE: 'sv',
  BLR: 'ru', BY: 'ru',
  RUS: 'ru', RU: 'ru',
};
