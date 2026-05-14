import { IonIcon, IonSkeletonText, IonText } from '@ionic/react'
import { locationOutline } from 'ionicons/icons'
import type { Story } from '@/lib/types/story'
import StoryAvatar from './StoryAvatar'

export function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() / 1000) - ts)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(2)}°${latDir} ${Math.abs(lng).toFixed(2)}°${lngDir}`
}

export const StoryCard: React.FC<{ story: Story }> = ({ story }) => (
  <div className="snap-card">
    <div className="snap-card__media-wrapper">
      {story.media_type === 'video' ? (
        <video src={story.media_url} className="snap-card__media" muted playsInline preload="none" />
      ) : (
        <img src={story.media_url} alt="" className="snap-card__media" loading="lazy" />
      )}
      <div className="snap-card__overlay">
        <div className="snap-card__bottom">
          <div className="snap_card__bottom__section snap-card__bottom__section--left">
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <StoryAvatar avatarUrl={story.author_avatar_url} className="snap-card__avatar" />
              <IonText className="snap-card__author-name">
                {story.author_pseudo ?? story.author_id.slice(0, 12)}
              </IonText>
            </div>
            {story.caption && <IonText className="snap-card__caption">{story.caption}</IonText>}
          </div>
          <div className="snap_card__bottom__section snap-card__bottom__section--right">
            <IonText className="snap-card__time">{timeAgo(story.created_at)}</IonText>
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

export const SkeletonCard: React.FC = () => (
  <div className="snap-card snap-card--skeleton">
    <IonSkeletonText animated style={{ width: '100%', height: '220px', borderRadius: '16px' }} />
  </div>
)
