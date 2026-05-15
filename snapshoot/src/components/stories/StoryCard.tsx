import { IonIcon, IonSkeletonText, IonText } from '@ionic/react'
import { locationOutline } from 'ionicons/icons'
import type { Story } from '@/lib/types/story'
import { timeAgo } from '@/lib/utils/timeAgo'
import StoryAvatar from './StoryAvatar'
import VideoThumbnail from './VideoThumbnail'

export const StoryCard: React.FC<{
  story: Story
  onClick?: () => void
}> = ({ story, onClick }) => (
  <div className="snap-card" onClick={onClick} role={onClick ? 'button' : undefined}>
    <div className="snap-card__media-wrapper">
      {story.media_type === 'video' ? (
        <VideoThumbnail src={story.media_url} className="snap-card__media" />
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
            {story.location&&<div className="snap-card__location">
              <IonIcon icon={locationOutline} className="snap-card__location-icon" />
              <IonText className="snap-card__location-text">
                {story.location}
              </IonText>
            </div>}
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
