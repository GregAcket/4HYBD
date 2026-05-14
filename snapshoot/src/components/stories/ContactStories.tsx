import { useState } from 'react'
import { IonText } from '@ionic/react'
import useContactStories from '@/hooks/story/useContactStories'
import useCreateStory from '@/hooks/story/useCreateStory'
import useCurrentUser from '@/hooks/user/useCurrentUser'
import type { ContactStoryGroup, CreateStoryPayload } from '@/lib/types/story'
import { AddStoryBubble, ContactBubble, SkeletonBubble } from './StoryBubble'
import StoryViewer from './StoryViewer'
import './ContactStories.css'

const ContactStories: React.FC = () => {
  const { data, isLoading, isError } = useContactStories()
  const { mutate } = useCreateStory()
  const { data: userData } = useCurrentUser()
  const [selectedGroup, setSelectedGroup] = useState<ContactStoryGroup | null>(null)

  const groups = data?.pages.flatMap((p) => p.authors) ?? []

  const handleAddStory = () => {
    const payload: CreateStoryPayload = {
      media_url: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?q=80&w=652&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      media_type: 'image',
      caption: 'Vacances d\'été !',
      lat: 48.23,
      lng: -4.55,
      author_pseudo: userData?.pseudo ?? 'Unknown',
      author_avatar_url: userData?.avatarUrl ?? 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=761&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    }
    mutate(payload)
  }

  return (
    <>
      <div className="contact-stories">
        <div className="contact-stories__scroll">
          {/* Create Story button */}
          <AddStoryBubble onAdd={handleAddStory} />

          {isLoading && Array.from({ length: 4 }).map((_, i) => <SkeletonBubble key={i} />)}

          {/* Empty state */}
          {!isLoading && !isError && groups.length === 0 && (
            <div className="contact-stories__empty">
              <IonText color="medium">Aucune story de tes contacts</IonText>
            </div>
          )}

          {/* Contact stories */}
          {groups.map((group) => (
            <ContactBubble
              key={group.author_id}
              group={group}
              onClick={() => setSelectedGroup(group)}
            />
          ))}
        </div>
      </div>

      {/* Story Viewer  */}
      {selectedGroup && (
        <StoryViewer group={selectedGroup} onClose={() => setSelectedGroup(null)} />
      )}
    </>
  )
}

export default ContactStories
