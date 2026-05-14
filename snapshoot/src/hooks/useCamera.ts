import { Camera, MediaType } from '@capacitor/camera'
import type { CapturedMedia } from '@/store/useStoryCreationStore'

const MIME: Record<MediaType, string> = {
  [MediaType.Photo]: 'image/jpeg',
  [MediaType.Video]: 'video/mp4',
}

const useCamera = () => {
  const fromWebPath = async (webPath: string, mediaType: MediaType): Promise<CapturedMedia> => {
    const response = await fetch(webPath)
    const blob = await response.blob()
    return {
      webPath,
      blob,
      mimeType: blob.type || MIME[mediaType],
    }
  }

  const takePhoto = async (): Promise<CapturedMedia | null> => {
    try {
      const result = await Camera.takePhoto({ quality: 90 })
      if (!result.webPath) return null
      return fromWebPath(result.webPath, MediaType.Photo)
    } catch {
      return null
    }
  }

  const chooseFromGallery = async (): Promise<CapturedMedia | null> => {
    try {
      const { results } = await Camera.chooseFromGallery({ allowMultipleSelection: false })
      const first = results[0]
      if (!first?.webPath) return null
      return fromWebPath(first.webPath, first.type)
    } catch {
      return null
    }
  }

  return { takePhoto, chooseFromGallery }
}

export default useCamera
