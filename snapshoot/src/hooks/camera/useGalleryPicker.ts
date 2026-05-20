import { useCallback } from 'react'
import { Camera, MediaType } from '@capacitor/camera'
import type { CapturedMedia } from '@/store/useStoryCreationStore'

interface UseGalleryPickerOptions {
  onCapture: (media: CapturedMedia) => void
}

export interface GalleryPicker {
  /** Picks an image (or video on native) via the Capacitor gallery dialog. */
  pickFromGallery: () => Promise<void>
  /** Picks a video via a native file input — used in video mode on the web. */
  pickVideoFromGallery: () => void
}

/**
 * Imports existing media from the device gallery, independent of the live camera.
 */
const useGalleryPicker = ({ onCapture }: UseGalleryPickerOptions): GalleryPicker => {
  const pickFromGallery = useCallback(async () => {
    try {
      const { results } = await Camera.chooseFromGallery({ allowMultipleSelection: false })
      const first = results[0]
      if (!first?.webPath) return
      const fallbackMime = first.type === MediaType.Video ? 'video/mp4' : 'image/jpeg'
      const response = await fetch(first.webPath)
      const blob = await response.blob()
      onCapture({ webPath: first.webPath, blob, mimeType: blob.type || fallbackMime })
    } catch {
      // user cancelled or error — silent
    }
  }, [onCapture])

  const pickVideoFromGallery = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'video/*'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      onCapture({
        webPath: URL.createObjectURL(file),
        blob: file,
        mimeType: file.type || 'video/mp4',
      })
    }
    input.click()
  }, [onCapture])

  return { pickFromGallery, pickVideoFromGallery }
}

export default useGalleryPicker
