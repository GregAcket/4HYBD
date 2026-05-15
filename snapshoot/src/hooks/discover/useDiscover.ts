import { useMemo, useState } from 'react'
import useRecentStories from '@/hooks/story/useRecentStories'
import useNearbyStories from '@/hooks/story/useNearbyStories'
import useGeolocation from '@/hooks/useGeolocation'
import ApiService from '@/services/api/ApiService'
import { FRENCH_CITIES, NEARBY_RADIUS_KM, type City } from '@/lib/constants/cities.constants'

const useDiscover = () => {
  const [query, setQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState<City | null>(null)

  const { coords: userCoords, isLoading: isLocating } = useGeolocation()

  const filteredCities = useMemo<City[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return FRENCH_CITIES.filter((c) => c.name.toLowerCase().includes(q))
  }, [query])

  const nearbyOrigin =
    selectedCity ?? (userCoords ? { name: 'Near you', ...userCoords } : null)

  const subtitle = selectedCity
    ? `${selectedCity.name}, France`
    : userCoords
      ? 'Stories near you'
      : isLocating
        ? 'Locating…'
        : 'Pick a city to discover stories'

  const {
    data: nearbyData,
    isLoading: isNearbyLoading,
    isError: isNearbyError,
  } = useNearbyStories({
    lat: nearbyOrigin?.lat,
    lng: nearbyOrigin?.lng,
    radiusKm: NEARBY_RADIUS_KM,
    enabled: !!nearbyOrigin,
  })

  const {
    data: allData,
    isLoading: isAllLoading,
    isError: isAllError,
  } = useRecentStories()

  const currentUserId = ApiService.getUserId()
  const nearbyStories = (nearbyData?.stories ?? []).filter(
    (s) => s.author_id !== currentUserId,
  )
  const allStories = (allData?.pages.flatMap((p) => p.stories) ?? []).filter(
    (s) => s.author_id !== currentUserId,
  )

  const selectCity = (city: City) => {
    setSelectedCity(city)
    setQuery('')
  }

  const toggleCity = (city: City) => {
    setSelectedCity((current) => (current?.name === city.name ? null : city))
    setQuery('')
  }

  const clearCity = () => setSelectedCity(null)

  return {
    query,
    setQuery,
    selectedCity,
    filteredCities,
    nearbyOrigin,
    subtitle,
    nearbyStories,
    isNearbyLoading,
    isNearbyError,
    allStories,
    isAllLoading,
    isAllError,
    selectCity,
    toggleCity,
    clearCity,
  }
}

export default useDiscover
