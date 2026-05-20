import { useCallback } from 'react'
import type { CapturedMedia } from '@/store/useStoryCreationStore'
import type { Facing } from './useCameraStream'

interface UsePhotoCaptureOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>
  facing: Facing
  onCapture: (media: CapturedMedia) => void
}

/**
 * Grabs a still frame from the live video element and emits it as a JPEG blob.
 * Mirrors the frame when the front camera is in use so the photo matches the
 * mirrored preview.
 */
const usePhotoCapture = ({ videoRef, facing, onCapture }: UsePhotoCaptureOptions) => {
  return useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (facing === 'user') {
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) return
      onCapture({
        webPath: URL.createObjectURL(blob),
        blob,
        mimeType: 'image/jpeg',
      })
    }, 'image/jpeg', 0.9)
  }, [videoRef, facing, onCapture])
}

export default usePhotoCapture
