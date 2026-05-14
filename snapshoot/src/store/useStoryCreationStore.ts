import { create } from 'zustand'

export interface CapturedMedia {
  webPath: string
  blob: Blob
  mimeType: string
}

interface StoryCreationState {
  isOpen: boolean
  capturedMedia: CapturedMedia | null
  caption: string
  location: { lat: number; lng: number } | null

  open: () => void
  close: () => void
  setMedia: (media: CapturedMedia) => void
  setCaption: (caption: string) => void
  setLocation: (location: { lat: number; lng: number }) => void
  reset: () => void
}

const useStoryCreationStore = create<StoryCreationState>((set) => ({
  isOpen: false,
  capturedMedia: null,
  caption: '',
  location: null,

  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  setMedia: (media) => set({ capturedMedia: media }),
  setCaption: (caption) => set({ caption }),
  setLocation: (location) => set({ location }),
  reset: () => set({ isOpen: false, capturedMedia: null, caption: '', location: null }),
}))

export default useStoryCreationStore
