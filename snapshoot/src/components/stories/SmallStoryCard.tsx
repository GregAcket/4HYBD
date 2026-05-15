import { IonIcon, IonText } from '@ionic/react'
import { eyeOutline, locationOutline } from 'ionicons/icons'
import type { Story } from '@/lib/types/story'
import { timeAgo } from '@/lib/utils/timeAgo'
import StoryAvatar from './StoryAvatar'
import './SmallStoryCard.css'

const SmallStoryCard: React.FC<{
  story: Story
  onClick?: () => void
}> = ({ story, onClick }) => {
  return (
    <div className="small-card" onClick={onClick} role={onClick ? 'button' : undefined}>
      <div className="small-card__media-wrapper">
        {story.media_type === 'video' ? (
          <video
            src={story.media_url}
            className="small-card__media"
            muted
            playsInline
            preload="none"
          />
        ) : (
          <img src={story.media_url} alt="" className="small-card__media" loading="lazy" />
        )}

        {story.location && (
          <div className="small-card__city-badge">
            <IonIcon icon={locationOutline} className="small-card__city-icon" />
            <span>{story.location}</span>
          </div>
        )}

        <div className="small-card__overlay">
          <div className="small-card__author">
            <StoryAvatar avatarUrl={story.author_avatar_url} className="small-card__avatar" />
            <IonText className="small-card__pseudo">
              {story.author_pseudo ?? story.author_id.slice(0, 12)}
            </IonText>
          </div>
          {story.caption && (
            <IonText className="small-card__caption">{story.caption}</IonText>
          )}
        </div>
      </div>

      <div className="small-card__footer">
        <div className="small-card__views">
          <IonIcon icon={eyeOutline} className="small-card__footer-icon" />
          <span>{story.view_count ?? 0}</span>
        </div>
        <div className="small-card__time">{timeAgo(story.created_at)}</div>
      </div>
    </div>
  )
}

export default SmallStoryCard
