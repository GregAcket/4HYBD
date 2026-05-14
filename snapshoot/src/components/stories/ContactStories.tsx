import { use, useState } from 'react'
import {
  IonAvatar,
  IonModal,
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonSkeletonText,
  IonText,
} from '@ionic/react'
import { closeOutline } from 'ionicons/icons'
import useContactStories from '@/hooks/story/useContactStories'
import useCreateStory from '@/hooks/story/useCreateStory'
import type { ContactStoryGroup, CreateStoryPayload, Story } from '@/lib/types/story'
import './ContactStories.css'
import useCurrentUser from '@/hooks/user/useCurrentUser'

// ------------------------------------------------------------------ //
//  Story viewer modal                                                   //
// ------------------------------------------------------------------ //

const StoryViewer: React.FC<{
  group: ContactStoryGroup
  onClose: () => void
}> = ({ group, onClose }) => {
  const [current, setCurrent] = useState(0)
  const story = group.stories[current]

  return (
    <IonModal isOpen onDidDismiss={onClose} className="story-viewer-modal">
      <IonHeader>
        <IonToolbar style={{ '--background': '#000' }}>
          <div slot="start" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 12px' }}>
            <IonAvatar style={{ width: '28px', height: '28px' }}>
              {group.author_avatar_url
                ? <img src={group.author_avatar_url} alt="" />
                : <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }} />
              }
            </IonAvatar>
            <IonText style={{ color: '#fff', fontWeight: 600 }}>
              {group.author_pseudo ?? group.author_id.slice(0, 8)}
            </IonText>
          </div>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>
              <IonIcon icon={closeOutline} style={{ color: '#fff' }} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent style={{ '--background': '#000' }}>
        {/* Progress dots */}
        <div className="story-viewer__dots">
          {group.stories.map((_, i) => (
            <div
              key={i}
              className={`story-viewer__dot${i === current ? ' story-viewer__dot--active' : ''}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
        {/* Media */}
        <div className="story-viewer__media-wrapper">
          {story.media_type === 'video' ? (
            <video src={story.media_url} autoPlay muted playsInline className="story-viewer__media" />
          ) : (
            <img src={story.media_url} alt="" className="story-viewer__media" />
          )}
          {story.caption && (
            <div className="story-viewer__caption">{story.caption}</div>
          )}
        </div>
        {/* Navigation */}
        <div className="story-viewer__nav">
          <div className="story-viewer__nav-prev" onClick={() => setCurrent(Math.max(0, current - 1))} />
          <div className="story-viewer__nav-next" onClick={() => setCurrent(Math.min(group.stories.length - 1, current + 1))} />
        </div>
      </IonContent>
    </IonModal>
  )
}

// ------------------------------------------------------------------ //
//  Story bubble                                                        //
// ------------------------------------------------------------------ //

const AddStoryBubble: React.FC<{ onAdd: () => void }> = ({ onAdd }) => (
  <button className="story-bubble-wrapper" onClick={onAdd} aria-label="Add story">
    <div className="story-bubble story-bubble--add">
      <span className="story-bubble__plus">+</span>
    </div>
    <IonText className="story-bubble__label">My story</IonText>
  </button>
)

const ContactBubble: React.FC<{
  group: ContactStoryGroup
  onClick: () => void
}> = ({ group, onClick }) => {
  const preview: Story = group.stories[0]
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

const SkeletonBubble: React.FC = () => (
  <div className="story-bubble-wrapper">
    <div className="story-bubble story-bubble--skeleton">
      <IonSkeletonText animated style={{ width: '100%', height: '100%', borderRadius: '50%' }} />
    </div>
    <IonSkeletonText animated style={{ width: '48px', height: '10px', marginTop: '6px' }} />
  </div>
)

// ------------------------------------------------------------------ //
//  Main component                                                      //
// ------------------------------------------------------------------ //

const ContactStories: React.FC = () => {
  const { data, isLoading, isError } = useContactStories()
  const { mutate } = useCreateStory()
  const [selectedGroup, setSelectedGroup] = useState<ContactStoryGroup | null>(null)
  const {data:userData}=useCurrentUser()

  const groups = data?.pages.flatMap((p) => p.authors) ?? []

  const handleAddStory = () => {
    const payload: CreateStoryPayload = {
      media_url: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?q=80&w=652&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      media_type: 'image',
      caption: 'Vacances d\'été !',
      lat: 48.23,
      lng: -4.55,
      author_pseudo: userData?.pseudo ?? 'Unknown',
      author_avatar_url: userData?.avatarUrl ?? "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=761&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    }
    mutate(payload)
  }

  return (
    <>
      <div className="contact-stories">
        <div className="contact-stories__scroll">
          <AddStoryBubble onAdd={handleAddStory} />

          {isLoading && Array.from({ length: 4 }).map((_, i) => <SkeletonBubble key={i} />)}

          {!isLoading && !isError && groups.length === 0 && (
            <div className="contact-stories__empty">
              <IonText color="medium">Aucune story de tes contacts</IonText>
            </div>
          )}

          {groups.map((group) => (
            <ContactBubble
              key={group.author_id}
              group={group}
              onClick={() => setSelectedGroup(group)}
            />
          ))}
        </div>
      </div>

      {selectedGroup && (
        <StoryViewer group={selectedGroup} onClose={() => setSelectedGroup(null)} />
      )}
    </>
  )
}

export default ContactStories
