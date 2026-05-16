import { useEffect, useRef, useState } from 'react'
import {
  IonModal,
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonText,
  IonAlert,
} from '@ionic/react'
import { closeOutline, trashOutline } from 'ionicons/icons'
import type { ContactStoryGroup } from '@/lib/types/story'
import StoryAvatar from './StoryAvatar'
import useMarkStoryViewed from '@/hooks/story/useMarkStoryViewed'

const STORY_DURATION_MS = 20_000

const StoryViewer: React.FC<{
  group: ContactStoryGroup
  onClose: () => void
  onDelete?: (storyId: string) => void
}> = ({ group, onClose, onDelete }) => {
  const [current, setCurrent] = useState(0)
  const [showDeleteAlert, setShowDeleteAlert] = useState(false)
  const story = group.stories[current]
  const { mutate: markViewed } = useMarkStoryViewed()
  const viewedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!story || viewedRef.current.has(story.id)) return
    viewedRef.current.add(story.id)
    markViewed(story.id)
  }, [story, markViewed])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (current < group.stories.length - 1) {
        setCurrent(current + 1)
      } else {
        onClose()
      }
    }, STORY_DURATION_MS)
    return () => clearTimeout(timer)
  }, [current, group.stories.length, onClose])

  return (
    <IonModal isOpen onDidDismiss={onClose} className="story-viewer-modal">
      <IonHeader>
        <IonToolbar style={{ '--background': '#000' }}>
          <div slot="start" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 12px' }}>
            <StoryAvatar avatarUrl={group.author_avatar_url} style={{ width: '28px', height: '28px' }} />
            <IonText style={{ color: '#fff', fontWeight: 600 }}>
              {group.author_pseudo ?? group.author_id.slice(0, 8)}
            </IonText>
          </div>
          <IonButtons slot="end">
            {onDelete && (
              <IonButton onClick={() => setShowDeleteAlert(true)}>
                <IonIcon icon={trashOutline} style={{ color: '#ff4444' }} />
              </IonButton>
            )}
            <IonButton onClick={onClose}>
              <IonIcon icon={closeOutline} style={{ color: '#fff' }} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent style={{ '--background': '#000' }}>
        <div className="story-viewer__dots">
          {group.stories.map((_, i) => {
            let state = 'future'
            if (i < current) state = 'past'
            else if (i === current) state = 'active'
            return (
              <button
                key={i}
                type="button"
                className={`story-viewer__dot story-viewer__dot--${state}`}
                onClick={() => setCurrent(i)}
                aria-label={`Story ${i + 1}`}
              >
                <div
                  key={i === current ? `active-${current}` : `${state}-${i}`}
                  className="story-viewer__dot-fill"
                />
              </button>
            )
          })}
        </div>
        <div className="story-viewer__media-wrapper">
          {story.media_type === 'video' ? (
            <video src={story.media_url} autoPlay muted playsInline className="story-viewer__media" />
          ) : (
            <img src={story.media_url} alt="" className="story-viewer__media" />
          )}
          {story.caption && <div className="story-viewer__caption">{story.caption}</div>}
        </div>
        <div className="story-viewer__nav">
          <button type="button" className="story-viewer__nav-prev" aria-label="Story précédente" onClick={() => setCurrent(Math.max(0, current - 1))} />
          <button type="button" className="story-viewer__nav-next" aria-label="Story suivante" onClick={() => setCurrent(Math.min(group.stories.length - 1, current + 1))} />
        </div>
      </IonContent>

      <IonAlert
        isOpen={showDeleteAlert}
        header="Supprimer cette story ?"
        message="Cette action est irréversible."
        buttons={[
          { text: 'Annuler', role: 'cancel', handler: () => setShowDeleteAlert(false) },
          {
            text: 'Supprimer',
            role: 'destructive',
            handler: () => {
              setShowDeleteAlert(false)
              onDelete!(story.id)
              onClose()
            },
          },
        ]}
        onDidDismiss={() => setShowDeleteAlert(false)}
      />
    </IonModal>
  )
}

export default StoryViewer
