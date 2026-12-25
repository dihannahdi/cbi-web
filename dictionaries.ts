import 'server-only';
import { notFound } from 'next/navigation';
import { isValidLocale, type Locale } from './i18n-config';

// We enumerate all dictionaries here for better typesafety
const dictionaries = {
  id: () => import('./dictionaries/id.json').then((module) => module.default),
  en: () => import('./dictionaries/en.json').then((module) => module.default),
};

export const getDictionary = async (locale: Locale) => {
  // A missing file such as /foo.png skips the locale middleware and lands on
  // app/[lang] with lang="foo.png". Answer 404 instead of crashing with a 500.
  if (!isValidLocale(locale)) notFound();
  return dictionaries[locale]();
};

export type Dictionary = Awaited<ReturnType<typeof getDictionary>>;
