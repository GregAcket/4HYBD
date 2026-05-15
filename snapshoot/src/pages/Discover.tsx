import GeneralLayout from '../components/general-layout/GeneralLayout'
import CitySearch from '../components/discover/CitySearch'
import NearbySection from '../components/discover/NearbySection'
import AllStoriesSection from '../components/discover/AllStoriesSection'
import useDiscover from '@/hooks/discover/useDiscover'
import './Discover.css'

const Discover: React.FC = () => {
  const {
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
  } = useDiscover()

  return (
    <GeneralLayout title="Discover" subtitle={subtitle}>
      <div className="discover">
        <CitySearch
          query={query}
          onQueryChange={setQuery}
          filteredCities={filteredCities}
          selectedCity={selectedCity}
          onSelect={selectCity}
          onToggle={toggleCity}
          onClear={clearCity}
        />

        <NearbySection
          stories={nearbyStories}
          isLoading={isNearbyLoading}
          isError={isNearbyError}
          hasOrigin={!!nearbyOrigin}
          selectedCity={selectedCity}
        />

        <AllStoriesSection
          stories={allStories}
          isLoading={isAllLoading}
          isError={isAllError}
        />
      </div>
    </GeneralLayout>
  )
}

export default Discover
