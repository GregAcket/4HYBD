import { useState } from 'react'
import { IonText } from '@ionic/react'
import useContactStories from '@/hooks/story/useContactStories'
import useStoryCreationStore from '@/store/useStoryCreationStore'
import type { ContactStoryGroup } from '@/lib/types/story'
import { AddStoryBubble, ContactBubble, SkeletonBubble } from './StoryBubble'
import StoryViewer from './StoryViewer'
import StoryCreationModal from './StoryCreationModal'
import './ContactStories.css'

const ContactStories: React.FC = () => {
  const { data, isLoading, isError } = useContactStories()
  const openCreation = useStoryCreationStore((s) => s.open)
  const [selectedGroup, setSelectedGroup] = useState<ContactStoryGroup | null>(null)

  const groups = data?.pages.flatMap((p) => p.authors) ?? []

  return (
    <>
      <div className="contact-stories">
        <div className="contact-stories__scroll">
          {/* Create Story button */}
          <AddStoryBubble onAdd={openCreation} />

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

      {/* Story Viewer */}
      {selectedGroup && (
        <StoryViewer group={selectedGroup} onClose={() => setSelectedGroup(null)} />
      )}

      {/* Story Creation */}
      <StoryCreationModal />
    </>
  )
}

export default ContactStories
