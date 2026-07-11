import AsyncStorage from '@react-native-async-storage/async-storage';
import tr from './locales/tr';
import en from './locales/en';

type LocaleType = 'tr' | 'en';
type TranslationsType = typeof tr;

let currentLocale: LocaleType = 'tr';
const dictionaries: Record<LocaleType, TranslationsType> = { tr, en };

export const initI18n = async () => {
  try {
    const saved = await AsyncStorage.getItem('user_language');
    if (saved && (saved === 'tr' || saved === 'en')) {
      currentLocale = saved as LocaleType;
    }
  } catch (e) {
    console.error('Failed to load language', e);
  }
};

export const setLanguage = async (lang: LocaleType) => {
  currentLocale = lang;
  try {
    await AsyncStorage.setItem('user_language', lang);
  } catch (e) {
    console.error('Failed to save language', e);
  }
};

export const getCurrentLanguage = () => currentLocale;
export const getLanguages = () => [
  { code: 'tr', name: 'Türkçe' },
  { code: 'en', name: 'English' }
];

export const t = (key: keyof TranslationsType, params?: Record<string, string | number>): string => {
  let text = dictionaries[currentLocale][key] || dictionaries['tr'][key] || key;
  
  if (params) {
    Object.keys(params).forEach(p => {
      text = text.replace(new RegExp(`{${p}}`, 'g'), String(params[p]));
    });
  }
  
  return text;
};
