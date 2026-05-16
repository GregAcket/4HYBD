import { useState } from 'react'
import useRecentStories from '@/hooks/story/useRecentStories'
import useNearbyStories from '@/hooks/story/useNearbyStories'
import useCitySearch from '@/hooks/discover/useCitySearch'
import ApiService from '@/services/api/ApiService'
import { NEARBY_RADIUS_KM, type City } from '@/lib/constants/cities.constants'
import useGeolocation from '../useGeolocation'
import useGeolocationConsentStore from '@/store/useGeolocationConsentStore'

const useDiscover = () => {
  const [query, setQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const consent = useGeolocationConsentStore((s) => s.consent)
  const { coords: userCoords, isLoading: isLocating } = useGeolocation(
    consent === 'granted',
  )

  const { data: searchResults = [], isFetching: isSearching } = useCitySearch(query)

  const nearbyOrigin =
    selectedCity ?? (userCoords ? { name: 'Near you', ...userCoords } : null)

  const subtitle = selectedCity
    ? selectedCity.label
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
    search: selectedCity?.label ?? null,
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

  const clearCity = () => setSelectedCity(null)

  return {
    query,
    setQuery,
    selectedCity,
    searchResults,
    isSearching,
    nearbyOrigin,
    subtitle,
    nearbyStories,
    isNearbyLoading,
    isNearbyError,
    allStories,
    isAllLoading,
    isAllError,
    selectCity,
    clearCity,
  }
}

export default useDiscover
