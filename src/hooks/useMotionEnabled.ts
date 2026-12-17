import { usePreferences } from '@/context/PreferencesContext'
import { useMediaQuery } from './useMediaQuery'

/** False when the OS asks for reduced motion (unless overridden) or the user chose "reduce" in Settings. */
export function useMotionEnabled(): boolean {
  const { prefs } = usePreferences()
  const systemReduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  if (prefs.motion === 'reduce') return false
  if (prefs.motion === 'full') return true
  return !systemReduce
}
