import { IonIcon, IonText } from '@ionic/react'
import { mapOutline } from 'ionicons/icons'
import { StoryCard, SkeletonCard } from '@/components/stories/StoryCard'
import StoryViewer from '@/components/stories/StoryViewer'
import useStoryViewer from '@/hooks/story/useStoryViewer'
import type { Story } from '@/lib/types/story'

interface AllStoriesSectionProps {
  stories: Story[]
  isLoading: boolean
  isError: boolean
}

const AllStoriesSection: React.FC<AllStoriesSectionProps> = ({
  stories,
  isLoading,
  isError,
}) => {
  const { group, openStory, close } = useStoryViewer()
  return (
  <section>
    <div className="discover__section-header">
      <div className="discover__section-title">
        <IonIcon icon={mapOutline} color="primary" />
        <span>All Stories</span>
      </div>
      <span className="discover__section-count">{stories.length} found</span>
    </div>

    {isError ? (
      <div className="discover__error">
        <IonText color="medium">Failed to load stories</IonText>
      </div>
    ) : (
      <>
        {isLoading && (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        )}

        {!isLoading && stories.length === 0 && (
          <div className="discover__empty">
            <IonText color="medium">No stories available</IonText>
          </div>
        )}

        {stories.map((story) => (
          <StoryCard key={story.id} story={story} onClick={() => openStory(story)} />
        ))}
      </>
    )}
    {group && <StoryViewer group={group} onClose={close} />}
  </section>
  )
}

export default AllStoriesSection
