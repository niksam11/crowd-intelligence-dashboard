import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type ToastLevel = 'high' | 'medium' | 'all' | 'off'
export type NotificationScope = 'site' | 'all'
export type MotionPreference = 'system' | 'reduce' | 'full'

export interface Preferences {
  toastLevel: ToastLevel
  notificationScope: NotificationScope
  motion: MotionPreference
  sidebarCollapsed: boolean
}

const DEFAULTS: Preferences = {
  toastLevel: 'high',
  notificationScope: 'site',
  motion: 'system',
  sidebarCollapsed: false,
}
const KEY = 'ci.preferences'

function load(): Preferences {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Preferences>) } : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

interface PreferencesValue {
  prefs: Preferences
  update: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void
}

const PreferencesContext = createContext<PreferencesValue | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(load)

  const update = useCallback<PreferencesValue['update']>((key, value) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value }
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* storage unavailable — keep in memory */
      }
      return next
    })
  }, [])

  const value = useMemo(() => ({ prefs, update }), [prefs, update])
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside <PreferencesProvider>')
  return ctx
}
