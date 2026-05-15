import { useQuery } from '@tanstack/react-query'
import type { City } from '@/lib/constants/cities.constants'

interface NominatimResult {
  lat: string
  lon: string
  display_name: string
  type: string
  class: string
  address?: {
    city?: string
    town?: string
    village?: string
    municipality?: string
    hamlet?: string
    county?: string
    state?: string
    region?: string
    country?: string
  }
}


const fetchCities = async (query: string): Promise<City[]> => {
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('q', query)
  url.searchParams.set('format', 'json')
  url.searchParams.set('addressdetails', '1')
  url.searchParams.set('limit', '5')
  const res = await fetch(url.toString(), {
    headers: { 'Accept-Language': 'en' },
  })
  if (!res.ok) return []
  const data: NominatimResult[] = await res.json()

  const seen = new Set<string>()
  const results: City[] = []
  for (const r of data) {
    const a = r.address ?? {}
    const name =
      a.city ?? a.town ?? a.village ?? a.municipality ?? a.hamlet ?? r.display_name.split(',')[0]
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
