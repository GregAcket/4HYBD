import { IonIcon, IonSearchbar } from '@ionic/react'
import { locationOutline } from 'ionicons/icons'
import { FRENCH_CITIES, type City } from '@/lib/constants/cities.constants'

interface CitySearchProps {
  query: string
  onQueryChange: (value: string) => void
  filteredCities: City[]
  selectedCity: City | null
  onSelect: (city: City) => void
  onToggle: (city: City) => void
  onClear: () => void
}

const CitySearch: React.FC<CitySearchProps> = ({
  query,
  onQueryChange,
  filteredCities,
  selectedCity,
  onSelect,
  onToggle,
  onClear,
}) => (
  <>
    <IonSearchbar
      className="discover__searchbar"
      mode="ios"
      value={query}
      placeholder="Search cities, people..."
      onIonInput={(e) => onQueryChange(e.detail.value ?? '')}
      debounce={150}
    />

    {filteredCities.length > 0 && (
      <div className="discover__chips">
        {filteredCities.map((city) => (
          <button
            key={city.name}
            className="discover__chip"
            onClick={() => onSelect(city)}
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
        onClick={onClear}
      >
        All
      </button>
      {FRENCH_CITIES.map((city) => (
        <button
          key={city.name}
          className={`discover__chip ${selectedCity?.name === city.name ? 'discover__chip--active' : ''}`}
          onClick={() => onToggle(city)}
        >
          {city.name}
        </button>
      ))}
    </div>
  </>
)

export default CitySearch
