import { useState } from 'react'
import type { ContactStoryGroup, Story } from '@/lib/types/story'

const toGroup = (story: Story): ContactStoryGroup => ({
  author_id: story.author_id,
  author_pseudo: story.author_pseudo,
  author_avatar_url: story.author_avatar_url,
  stories: [story],
})

const useStoryViewer = () => {
  const [group, setGroup] = useState<ContactStoryGroup | null>(null)

  return {
    group,
    openStory: (story: Story) => setGroup(toGroup(story)),
    openGroup: (g: ContactStoryGroup) => setGroup(g),
    close: () => setGroup(null),
  }
}

export default useStoryViewer
