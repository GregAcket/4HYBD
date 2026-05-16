import { useEffect, useState } from 'react'
import { Geolocation } from '@capacitor/geolocation'

export interface Coords {
  lat: number
  lng: number
}

const useGeolocation = (enabled: boolean = true) => {
  const [coords, setCoords] = useState<Coords | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(enabled)

  useEffect(() => {
    if (!enabled) {
      setCoords(null)
      setError(null)
      setIsLoading(false)
      return
    }
    let cancelled = false
    setIsLoading(true)
    ;(async () => {
      try {
        const pos = await Geolocation.getCurrentPosition({ timeout: 10000 })
        if (cancelled) return
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Geolocation unavailable')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [enabled])

  return { coords, error, isLoading }
}

export default useGeolocation
