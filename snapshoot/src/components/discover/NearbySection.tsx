import { IonIcon, IonSkeletonText, IonText } from "@ionic/react";
import { locationOutline } from "ionicons/icons";
import SmallStoryCard from "@/components/stories/SmallStoryCard";
import StoryViewer from "@/components/stories/StoryViewer";
import useStoryViewer from "@/hooks/story/useStoryViewer";
import useGeolocationConsentStore from "@/store/useGeolocationConsentStore";
import type { Story } from "@/lib/types/story";
import type { City } from "@/lib/constants/cities.constants";

interface NearbySectionProps {
  stories: Story[];
  isLoading: boolean;
  isError: boolean;
  hasOrigin: boolean;
  selectedCity: City | null;
}

const NearbySection: React.FC<NearbySectionProps> = ({
  stories,
  isLoading,
  isError,
  hasOrigin,
  selectedCity,
}) => {
  const { group, openStory, close } = useStoryViewer();
  const geoConsent = useGeolocationConsentStore((s) => s.consent);
  const showEnableLocation = !selectedCity && geoConsent !== "granted";

  const renderContent = () => {
    if (isError) {
      return (
        <div className="discover__error">
          <IonText color="medium">Failed to load nearby stories</IonText>
        </div>
      );
    }
    if (showEnableLocation) {
      return (
        <div className="discover__consent-card">
          <div className="discover__consent-icon">
            <IonIcon icon={locationOutline} />
          </div>
          <div className="discover__consent-text">
            <span className="discover__consent-title">Localisation désactivée</span>
            <span className="discover__consent-subtitle">
              Activez-la dans les paramètres de l'appareil pour découvrir les stories à proximité.
            </span>
          </div>
        </div>
      );
    }
    if (!hasOrigin) {
      return (
        <div className="discover__empty">
          <IonText color="medium">Enable location or pick a city</IonText>
        </div>
      );
    }
    return (
      <div className="discover__near-scroll">
        {isLoading &&
          ["skeleton-0", "skeleton-1", "skeleton-2"].map((key) => (
            <div key={key} className="discover__near-card">
              <IonSkeletonText
                animated
                style={{ width: "100%", height: "210px", borderRadius: "16px" }}
              />
            </div>
          ))}
        {!isLoading && stories.length === 0 && (
          <div className="discover__empty">
            <IonText color="medium">No stories found for this location</IonText>
          </div>
        )}
        {stories.map((story) => (
          <div key={story.id} className="discover__near-card">
            <SmallStoryCard story={story} onClick={() => openStory(story)} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <section>
      <div className="discover__section-header">
        <div className="discover__section-title">
          <IonIcon icon={locationOutline} color="danger" />
          <span>{selectedCity ? `Near ${selectedCity.name}` : "Near You"}</span>
        </div>
        <span className="discover__section-count">
          {stories.length} {stories.length > 1 ? "stories" : "story"}
        </span>
      </div>
      {renderContent()}
      {group && <StoryViewer group={group} onClose={close} />}
    </section>
  );
};

export default NearbySection;
