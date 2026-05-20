import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera } from '@capacitor/camera'
import { Capacitor } from '@capacitor/core'

export type Facing = 'user' | 'environment'

interface UseCameraStreamOptions {
  onError: (message: string) => void
}

export interface CameraStream {
  videoRef: React.RefObject<HTMLVideoElement | null>
  streamRef: React.RefObject<MediaStream | null>
  facing: Facing
  isReady: boolean
  flipCamera: () => Promise<void>
}

/**
 * Owns the live camera MediaStream: acquisition, the front/back facing toggle
 * and teardown. Capture (photo/video) and gallery picking live in sibling hooks.
 */
const useCameraStream = ({ onError }: UseCameraStreamOptions): CameraStream => {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [facing, setFacing] = useState<Facing>('environment')
  const [isReady, setIsReady] = useState(false)

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const startStream = useCallback(async (next: Facing) => {
    stopStream()
    setIsReady(false)
    try {
      if (Capacitor.isNativePlatform()) {
        const { camera } = await Camera.checkPermissions()
        if (camera !== 'granted') {
          onError('Permission caméra refusée. Activez-la dans les paramètres de l\'application.')
          return
        }
      }
      let stream: MediaStream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: next } },
          audio: true,
        })
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: next } },
          audio: false,
        })
      }
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => undefined)
      }
      setIsReady(true)
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Caméra inaccessible')
    }
  }, [stopStream, onError])

  useEffect(() => {
    startStream(facing)
    return () => stopStream()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const flipCamera = useCallback(async () => {
    const next: Facing = facing === 'environment' ? 'user' : 'environment'
    setFacing(next)
    await startStream(next)
  }, [facing, startStream])

  return { videoRef, streamRef, facing, isReady, flipCamera }
}

export default useCameraStream
