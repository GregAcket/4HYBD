import { IonInfiniteScroll, IonInfiniteScrollContent, IonText } from '@ionic/react'
import useRecentStories from '@/hooks/story/useRecentStories'
import useStoryViewer from '@/hooks/story/useStoryViewer'
import { StoryCard, SkeletonCard } from './StoryCard'
import StoryViewer from './StoryViewer'
import './RecentStories.css'

const RecentStories: React.FC = () => {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useRecentStories()
  const { group, openStory, close } = useStoryViewer()

  const stories = data?.pages.flatMap((p) => p.stories) ?? []

  const handleInfiniteScroll = async (e: CustomEvent) => {
    await fetchNextPage()
    ;(e.target as HTMLIonInfiniteScrollElement).complete()
  }

  if (isError) {
    return (
      <div className="recent-stories__error">
        <IonText color="medium">Failed to load stories</IonText>
      </div>
    )
  }

  return (
    <div className="recent-stories">
      <IonText className="recent-stories__heading">RECENT STORIES</IonText>

      {isLoading && (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {!isLoading && stories.length === 0 && (
        <div className="recent-stories__empty">
          <IonText color="medium">No recent stories</IonText>
        </div>
      )}

      {stories.map((story) => (
        <StoryCard key={story.id} story={story} onClick={() => openStory(story)} />
      ))}

      <IonInfiniteScroll
        disabled={!hasNextPage || isFetchingNextPage}
        onIonInfinite={handleInfiniteScroll}
      >
        <IonInfiniteScrollContent loadingText="Loading…" />
      </IonInfiniteScroll>

      {group && <StoryViewer group={group} onClose={close} />}
    </div>
  )
}

export default RecentStories
