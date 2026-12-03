import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { en } from './en'
import { ar } from './ar'

export type Locale = 'en' | 'ar'
export type MessageKey = keyof typeof en

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { en, ar }

interface LocaleState {
  locale: Locale
  setLocale: (locale: Locale) => void
}

function applyToDocument(locale: Locale): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = locale
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
}

export const useLocale = create<LocaleState>()(
  persist(
    (set) => ({
      locale: 'en',
      setLocale: (locale) => {
        applyToDocument(locale)
        set({ locale })
      },
    }),
    {
      name: 'lab-rax-locale',
      onRehydrateStorage: () => (state) => applyToDocument(state?.locale ?? 'en'),
    },
  ),
)

/** Replaces `{name}` placeholders with the given values. */
export function format(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

export function translate(locale: Locale, key: MessageKey, vars?: Record<string, string | number>): string {
  return format(MESSAGES[locale][key] ?? en[key], vars)
}

/** Hook: `const t = useT(); t('save')`. */
export function useT() {
  const locale = useLocale((s) => s.locale)
  return (key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars)
}

/** Outside React (store actions, dialogs). */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  return translate(useLocale.getState().locale, key, vars)
}
