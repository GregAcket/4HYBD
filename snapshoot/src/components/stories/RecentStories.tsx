import { IonAvatar, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent, IonSkeletonText, IonText } from '@ionic/react'
import { locationOutline } from 'ionicons/icons'
import useRecentStories from '@/hooks/story/useRecentStories'
import type { Story } from '@/lib/types/story'
import './RecentStories.css'

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() / 1000) - ts)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(2)}°${latDir} ${Math.abs(lng).toFixed(2)}°${lngDir}`
}

const StoryCard: React.FC<{ story: Story }> = ({ story }) => (
  <div className="snap-card">
    <div className="snap-card__media-wrapper">
      {story.media_type === 'video' ? (
        <video
          src={story.media_url}
          className="snap-card__media"
          muted
          playsInline
          preload="none"
        />
      ) : (
        <img src={story.media_url} alt="" className="snap-card__media" loading="lazy" />
      )}
      <div className="snap-card__overlay">
        <div className="snap-card__bottom">
          <div className="snap_card__bottom__section snap-card__bottom__section--left">
              <div style={{display:"flex", alignItems: "center", gap:"4px"}}>
                <IonAvatar className="snap-card__avatar">
                  {story.author_avatar_url
                    ? <img src={story.author_avatar_url} alt="" />
                    : <div className="snap-card__avatar-placeholder" />
                  }
                </IonAvatar>
                <IonText className="snap-card__author-name">
                  {story.author_pseudo ?? story.author_id.slice(0, 12)}
                </IonText>
              </div>
            {/* caption */}
            {story.caption && <IonText className="snap-card__caption">{story.caption}</IonText>}
          </div>
          <div className="snap_card__bottom__section snap-card__bottom__section--right">
            {/* date */}
            <IonText className="snap-card__time">{timeAgo(story.created_at)}</IonText>
            {/* location */}
            <div className="snap-card__location">
              <IonIcon icon={locationOutline} className="snap-card__location-icon" />
              <IonText className="snap-card__location-text">
                {formatCoords(story.lat, story.lng)}
              </IonText>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

const SkeletonCard: React.FC = () => (
  <div className="snap-card snap-card--skeleton">
    <IonSkeletonText animated style={{ width: '100%', height: '220px', borderRadius: '16px' }} />
  </div>
)

const RecentStories: React.FC = () => {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useRecentStories()

  const stories = data?.pages.flatMap((p) => p.stories) ?? []

  const handleInfiniteScroll = async (e: CustomEvent) => {
    await fetchNextPage()
    ;(e.target as HTMLIonInfiniteScrollElement).complete()
  }

  if (isError) {
    return (
      <div className="recent-stories__error">
        <IonText color="medium">Impossible de charger les stories</IonText>
      </div>
    )
  }

  return (
    <div className="recent-stories">
      <IonText className="recent-stories__heading">RECENT SNAPS</IonText>

      {isLoading && (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {!isLoading && stories.length === 0 && (
        <div className="recent-stories__empty">
          <IonText color="medium">Aucune story récente</IonText>
        </div>
      )}

      {stories.map((story) => (
        <StoryCard key={story.id} story={story} />
      ))}

      <IonInfiniteScroll
        disabled={!hasNextPage || isFetchingNextPage}
        onIonInfinite={handleInfiniteScroll}
      >
        <IonInfiniteScrollContent loadingText="Chargement…" />
      </IonInfiniteScroll>
    </div>
  )
}

export default RecentStories
