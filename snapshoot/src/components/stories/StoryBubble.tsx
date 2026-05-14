import { IonSkeletonText, IonText } from '@ionic/react'
import type { ContactStoryGroup } from '@/lib/types/story'

export const AddStoryBubble: React.FC<{ onAdd: () => void }> = ({ onAdd }) => (
  <button className="story-bubble-wrapper" onClick={onAdd} aria-label="Add story">
    <div className="story-bubble story-bubble--add">
      <span className="story-bubble__plus">+</span>
    </div>
    <IonText className="story-bubble__label">My story</IonText>
  </button>
)

export const ContactBubble: React.FC<{
  group: ContactStoryGroup
  onClick: () => void
}> = ({ group, onClick }) => {
  const preview = group.stories[0]
  const label = group.author_pseudo ?? group.author_id.slice(0, 8)

  return (
    <button className="story-bubble-wrapper" onClick={onClick} aria-label={`Stories of ${label}`}>
      <div className="story-bubble story-bubble--contact">
        <img src={preview.media_url} alt="" className="story-bubble__img" loading="lazy" />
      </div>
      <IonText className="story-bubble__label">{label}</IonText>
    </button>
  )
}

export const SkeletonBubble: React.FC = () => (
  <div className="story-bubble-wrapper">
    <div className="story-bubble story-bubble--skeleton">
      <IonSkeletonText animated style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
    </div>
    <IonSkeletonText animated style={{ width: '48px', height: '10px', marginTop: '6px' }} />
  </div>
)
