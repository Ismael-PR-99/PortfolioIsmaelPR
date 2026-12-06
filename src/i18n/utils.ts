import { ui, type Lang, type UiKey } from './ui';
import { BASE_URL } from '@config/site';

export function getLangFromUrl(url: URL): Lang {
  const [, , lang] = url.pathname.split('/');
  if (lang && lang in ui) return lang as Lang;
  return 'es';
}

export function useTranslations(lang: Lang) {
  return function t(key: UiKey): string {
    return ui[lang][key] ?? ui['es'][key];
  };
}

export function getAlternateLang(lang: Lang): Lang {
  return lang === 'es' ? 'en' : 'es';
}

export function getHomePath(lang: Lang): string {
  return lang === 'es' ? `${BASE_URL}/` : `${BASE_URL}/en/`;
}

export function getNowPath(lang: Lang): string {
  return lang === 'es' ? `${BASE_URL}/ahora/` : `${BASE_URL}/en/now/`;
}

/** Same page in the other language (the "now" page has its own pair). */
export function getAlternatePath(lang: Lang, pathname = ''): string {
  const other = getAlternateLang(lang);
  if (/\/(ahora|now)\/?$/.test(pathname)) return getNowPath(other);
  return getHomePath(other);
}
