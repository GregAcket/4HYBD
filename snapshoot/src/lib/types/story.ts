export interface Story {
  id: string
  author_id: string
  author_pseudo: string | null
  author_avatar_url: string | null
  media_url: string
  media_type: 'image' | 'video'
  caption: string | null
  lat: number
  lng: number
  location: string | null
  created_at: number
  expires_at: number
  view_count: number
}

export interface FeedPage {
  stories: Story[]
  next_skip: number | null
}

export interface ContactStoryGroup {
  author_id: string
  author_pseudo: string | null
  author_avatar_url: string | null
  stories: Story[]
}

export interface ContactFeedPage {
  authors: ContactStoryGroup[]
  next_skip: number | null
}

export interface CreateStoryPayload {
  media_url: string
  media_type: 'image' | 'video'
  author_pseudo: string
  author_avatar_url?: string | null
  caption?: string
  lat: number
  lng: number
}
