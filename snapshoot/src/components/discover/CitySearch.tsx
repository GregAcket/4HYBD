import { useState } from 'react'
import { IonButton, IonIcon, IonSearchbar, IonSpinner } from '@ionic/react'
import { closeOutline, locationOutline, searchOutline } from 'ionicons/icons'
import type { City } from '@/lib/constants/cities.constants'

interface CitySearchProps {
  query: string
  onSearch: (value: string) => void
  results: City[]
  isSearching: boolean
  selectedCity: City | null
  onSelect: (city: City) => void
  onClear: () => void
}

const CitySearch: React.FC<CitySearchProps> = ({
  query,
  onSearch,
  results,
  isSearching,
  selectedCity,
  onSelect,
  onClear,
}) => {
  const [input, setInput] = useState(query)
  const showSuggestions = query.trim().length >= 2

  const submit = () => onSearch(input)

  return (
    <>
      <div className="discover__search-row">
        <IonSearchbar
          className="discover__searchbar"
          mode="ios"
          value={input}
          placeholder="Search any city..."
          onIonInput={(e) => setInput(e.detail.value ?? '')}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit()
          }}
          debounce={0}
        />
        <IonButton
          className="discover__search-button"
          onClick={submit}
          disabled={!input.trim()}
          shape="round"
        >
          <IonIcon icon={searchOutline} slot="icon-only" />
        </IonButton>
      </div>

      {showSuggestions && (
        <div className="discover__suggestions">
          {isSearching && (
            <div className="discover__suggestion discover__suggestion--muted">
              <IonSpinner name="dots" />
            </div>
          )}
          {!isSearching && results.length === 0 && (
            <div className="discover__suggestion discover__suggestion--muted">
              No matches
            </div>
          )}
          {results.map((city) => (
            <button
              key={`${city.label}-${city.lat}-${city.lng}`}
              className="discover__suggestion"
              onClick={() => onSelect(city)}
            >
              <IonIcon icon={locationOutline} />
              <span>{city.label}</span>
            </button>
          ))}
        </div>
      )}

      {selectedCity && !showSuggestions && (
        <div className="discover__chips">
          <button
            className="discover__chip discover__chip--active"
            onClick={onClear}
          >
            {selectedCity.label} <IonIcon icon={closeOutline} />
          </button>
        </div>
      )}
    </>
  )
}

export default CitySearch
