import { useQuery } from '@tanstack/react-query'
import {
  openStreetMapFetch,
  pickCity,
  type OpenStreetMapResult,
} from '@/services/openStreetMap/openStreetMap'
import type { City } from '@/lib/constants/cities.constants'

const fetchCities = async (query: string): Promise<City[]> => {
  const data = await openStreetMapFetch<OpenStreetMapResult[]>('search', {
    q: query,
    addressdetails: '1',
    limit: '5',
  })
  if (!data) return []

  const seen = new Set<string>()
  const results: City[] = []
  for (const r of data) {
    const a = r.address ?? {}
    const name = pickCity(a) || r.display_name.split(',')[0]
    const region = a.state ?? a.region ?? a.county
    const label = [name, region, a.country].filter(Boolean).join(', ')
    if (seen.has(label)) continue
    seen.add(label)
    results.push({
      name,
      label,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon),
    })
  }

  return results
}

const useCitySearch = (query: string) => {
  const trimmed = query.trim()
  return useQuery({
    queryKey: ['city-search', trimmed],
    queryFn: () => fetchCities(trimmed),
    enabled: trimmed.length >= 2,
    staleTime: 5 * 60 * 1000,
  })
}

export default useCitySearch
