import { useMemo, useState } from 'react'
import {
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSkeletonText,
  IonText,
} from '@ionic/react'
import { mapOutline, locationOutline } from 'ionicons/icons'
import GeneralLayout from '../components/general-layout/GeneralLayout'
import { StoryCard, SkeletonCard } from '../components/stories/StoryCard'
import useRecentStories from '@/hooks/story/useRecentStories'
import useNearbyStories from '@/hooks/story/useNearbyStories'
import useGeolocation from '@/hooks/useGeolocation'
import ApiService from '@/services/api/ApiService'
import { FRENCH_CITIES, NEARBY_RADIUS_KM, type City } from '@/lib/constants/cities.constants'
import './Discover.css'

const DiscoverActions: React.FC = () => (
  <IonButton className="discover-action-button" fill="clear">
    <IonIcon icon={mapOutline} />
    Map
  </IonButton>
)

const Discover: React.FC = () => {
  const [query, setQuery] = useState('')
  const [selectedCity, setSelectedCity] = useState<City | null>(null)

  const { coords: userCoords, isLoading: isLocating } = useGeolocation()

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return [] as City[]
    return FRENCH_CITIES.filter((c) => c.name.toLowerCase().includes(q))
  }, [query])

  const nearbyOrigin =
    selectedCity ?? (userCoords ? { name: 'Near you', ...userCoords } : null)

  const subtitle = selectedCity
    ? `${selectedCity.name}, France · Stories within ${NEARBY_RADIUS_KM}km`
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

  const handleChipClick = (city: City) => {
    setSelectedCity((current) => (current?.name === city.name ? null : city))
    setQuery('')
  }

  const handleSuggestionClick = (city: City) => {
    setSelectedCity(city)
    setQuery('')
  }

  return (
    <GeneralLayout title="Discover" subtitle={subtitle} actions={<DiscoverActions />}>
      <div className="discover">
        <IonSearchbar
          className="discover__searchbar"
          mode="ios"
          value={query}
          placeholder="Search cities, people..."
          onIonInput={(e) => setQuery(e.detail.value ?? '')}
          debounce={150}
        />

        {filteredCities.length > 0 && (
          <div className="discover__chips" role="listbox" aria-label="City suggestions">
            {filteredCities.map((city) => (
              <button
                key={city.name}
                className="discover__chip"
                onClick={() => handleSuggestionClick(city)}
              >
                <IonIcon icon={locationOutline} style={{ marginRight: 4, verticalAlign: -2 }} />
                {city.name}
              </button>
            ))}
          </div>
        )}

        <div className="discover__chips">
          <button
            className={`discover__chip ${!selectedCity ? 'discover__chip--active' : ''}`}
            onClick={() => setSelectedCity(null)}
          >
            All
          </button>
          {FRENCH_CITIES.map((city) => (
            <button
              key={city.name}
              className={`discover__chip ${selectedCity?.name === city.name ? 'discover__chip--active' : ''}`}
              onClick={() => handleChipClick(city)}
            >
              {city.name}
            </button>
          ))}
        </div>

        <section>
          <div className="discover__section-header">
            <div className="discover__section-title">
              <IonIcon icon={locationOutline} color="danger" />
              <span>{selectedCity ? `Near ${selectedCity.name}` : 'Near You'}</span>
            </div>
            <span className="discover__section-count">
              {nearbyStories.length} {nearbyStories.length > 1 ? 'stories' : 'story'}
            </span>
          </div>

          {isNearbyError ? (
            <div className="discover__error">
              <IonText color="medium">Impossible de charger les stories proches</IonText>
            </div>
          ) : !nearbyOrigin ? (
            <div className="discover__empty">
              <IonText color="medium">Active la géolocalisation ou choisis une ville</IonText>
            </div>
          ) : (
            <div className="discover__near-scroll">
              {isNearbyLoading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="discover__near-card">
                    <IonSkeletonText
                      animated
                      style={{ width: '100%', height: '210px', borderRadius: '16px' }}
                    />
                  </div>
                ))}

              {!isNearbyLoading && nearbyStories.length === 0 && (
                <div className="discover__empty">
                  <IonText color="medium">Aucune story dans cette zone</IonText>
                </div>
              )}

              {nearbyStories.map((story) => (
                <div key={story.id} className="discover__near-card">
                  <StoryCard story={story} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="discover__section-header">
            <div className="discover__section-title">
              <span>🌍</span>
              <span>All Stories</span>
            </div>
            <span className="discover__section-count">
              {allStories.length} found
            </span>
          </div>

          {isAllError ? (
            <div className="discover__error">
              <IonText color="medium">Impossible de charger les stories</IonText>
            </div>
          ) : (
            <>
              {isAllLoading && (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              )}

              {!isAllLoading && allStories.length === 0 && (
                <div className="discover__empty">
                  <IonText color="medium">Aucune story disponible</IonText>
                </div>
              )}

              {allStories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </>
          )}
        </section>
      </div>
    </GeneralLayout>
  )
}

export default Discover
