import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en';
import zhHans from './zhHans';
import zhHant from './zhHant';

export const LANGUAGES = ['en', 'zh-Hans', 'zh-Hant'] as const;
export type Language = (typeof LANGUAGES)[number];
export type LanguageSetting = Language | 'system';

/** Native names, shown in the language picker. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
};

const STORAGE_KEY = 'language';

export function systemLanguage(): Language {
  const locale = getLocales()[0];
  if (locale?.languageCode !== 'zh') return 'en';
  if (locale.languageScriptCode === 'Hant') return 'zh-Hant';
  if (locale.languageScriptCode === 'Hans') return 'zh-Hans';
  return ['TW', 'HK', 'MO'].includes(locale.regionCode ?? '') ? 'zh-Hant' : 'zh-Hans';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    'zh-Hans': { translation: zhHans },
    'zh-Hant': { translation: zhHant },
  },
  lng: systemLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnObjects: true,
});

export async function loadLanguageSetting(): Promise<LanguageSetting> {
  const saved = (await AsyncStorage.getItem(STORAGE_KEY)) as LanguageSetting | null;
  const setting = saved && (saved === 'system' || LANGUAGES.includes(saved)) ? saved : 'system';
  await i18n.changeLanguage(setting === 'system' ? systemLanguage() : setting);
  return setting;
}

export async function setLanguageSetting(setting: LanguageSetting) {
  await AsyncStorage.setItem(STORAGE_KEY, setting);
  await i18n.changeLanguage(setting === 'system' ? systemLanguage() : setting);
}

export default i18n;
