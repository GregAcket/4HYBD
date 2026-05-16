import { create } from 'zustand'
import { Preferences } from '@capacitor/preferences'
import { Geolocation } from '@capacitor/geolocation'

export type GeolocationConsent = 'granted' | 'denied'

const STORAGE_KEY = 'geo-consent'

interface GeolocationConsentState {
  consent: GeolocationConsent | null
  isPrompting: boolean
  isHydrated: boolean
  hydrate: () => Promise<void>
  setConsent: (value: GeolocationConsent) => Promise<void>
  promptForConsent: () => void
  dismissPrompt: () => void
}

const useGeolocationConsentStore = create<GeolocationConsentState>((set, get) => ({
  consent: null,
  isPrompting: false,
  isHydrated: false,

  hydrate: async () => {
    if (get().isHydrated) return
    const { value } = await Preferences.get({ key: STORAGE_KEY })
    const stored: GeolocationConsent | null =
      value === 'granted' || value === 'denied' ? value : null
    set({
      consent: stored,
      isHydrated: true,
      isPrompting: stored === null,
    })
  },

  setConsent: async (value) => {
    await Preferences.set({ key: STORAGE_KEY, value })
    set({ consent: value, isPrompting: false })
    if (value === 'granted') {
      try {
        await Geolocation.requestPermissions()
      } catch {
        console.warn('Failed to request geolocation permissions after consent was granted')
      }
    }
  },

  promptForConsent: () => set({ isPrompting: true }),
  dismissPrompt: () => set({ isPrompting: false }),
}))

export default useGeolocationConsentStore
