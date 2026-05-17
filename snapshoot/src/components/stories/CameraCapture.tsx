import { useCallback, useEffect, useRef, useState } from 'react'
import { IonButton, IonIcon, IonSpinner, IonText } from '@ionic/react'
import {
  cameraReverseOutline,
  closeOutline,
  imagesOutline,
  videocamOutline,
  cameraOutline,
} from 'ionicons/icons'
import { Camera, MediaType } from '@capacitor/camera'
import { Capacitor } from '@capacitor/core'
import useStoryCreationStore, { type CapturedMedia } from '@/store/useStoryCreationStore'
import './CameraCapture.css'

type Facing = 'user' | 'environment'
type Mode = 'photo' | 'video'

const MAX_VIDEO_MS = 30_000

interface CameraCaptureProps {
  onClose: () => void
  onCapture?: (media: CapturedMedia) => void
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onClose, onCapture }) => {
  const setMedia = useStoryCreationStore((s) => s.setMedia)
  const dispatchMedia = (media: CapturedMedia) => {
    if (onCapture) {
      onCapture(media)
      onClose()
    } else {
      setMedia(media)
    }
  }

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recordTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null)
  const recordStartRef = useRef<number>(0)
  const progressFrameRef = useRef<number | null>(null)

  const [facing, setFacing] = useState<Facing>('environment')
  const [mode, setMode] = useState<Mode>('photo')
  const [isReady, setIsReady] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordProgress, setRecordProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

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
          setError('Permission caméra refusée. Activez-la dans les paramètres de l\'application.')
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
      const msg = e instanceof Error ? e.message : 'Caméra inaccessible'
      setError(msg)
    }
  }, [stopStream])

  useEffect(() => {
    startStream(facing)
    return () => {
      stopStream()
      if (recordTimerRef.current) globalThis.clearTimeout(recordTimerRef.current)
      if (progressFrameRef.current) cancelAnimationFrame(progressFrameRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const flipCamera = async () => {
    if (isRecording) return
    const next: Facing = facing === 'environment' ? 'user' : 'environment'
    setFacing(next)
    await startStream(next)
  }

  const takePhoto = async () => {
    const video = videoRef.current
    if (!video || !isReady) return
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
      const captured: CapturedMedia = {
        webPath: URL.createObjectURL(blob),
        blob,
        mimeType: 'image/jpeg',
      }
      dispatchMedia(captured)
    }, 'image/jpeg', 0.9)
  }

  const pickMime = (): string => {
    const candidates = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    for (const c of candidates) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c)) return c
    }
    return ''
  }

  const startProgressTicker = () => {
    const tick = () => {
      const elapsed = Date.now() - recordStartRef.current
      setRecordProgress(Math.min(1, elapsed / MAX_VIDEO_MS))
      if (elapsed < MAX_VIDEO_MS) {
        progressFrameRef.current = requestAnimationFrame(tick)
      }
    }
    progressFrameRef.current = requestAnimationFrame(tick)
  }

  const startRecording = () => {
    if (!streamRef.current || isRecording) return
    const mimeType = pickMime()
    try {
      const recorder = mimeType
        ? new MediaRecorder(streamRef.current, { mimeType })
        : new MediaRecorder(streamRef.current)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const type = recorder.mimeType || 'video/webm'
        const blob = new Blob(chunksRef.current, { type })
        const captured: CapturedMedia = {
          webPath: URL.createObjectURL(blob),
          blob,
          mimeType: type,
        }
        dispatchMedia(captured)
      }
      recorder.start()
      recorderRef.current = recorder
      recordStartRef.current = Date.now()
      setIsRecording(true)
      startProgressTicker()
      recordTimerRef.current = globalThis.setTimeout(() => stopRecording(), MAX_VIDEO_MS)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Enregistrement impossible')
    }
  }

  const stopRecording = () => {
    if (!recorderRef.current || !isRecording) return
    if (recordTimerRef.current) {
      globalThis.clearTimeout(recordTimerRef.current)
      recordTimerRef.current = null
    }
    if (progressFrameRef.current) {
      cancelAnimationFrame(progressFrameRef.current)
      progressFrameRef.current = null
    }
    try { recorderRef.current.stop() } catch { /* ignore */ }
    setIsRecording(false)
    setRecordProgress(0)
  }

  const handleShutter = () => {
    if (mode === 'photo') {
      takePhoto()
    } else if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const pickFromGallery = async () => {
    if (isRecording) return
    try {
      const { results } = await Camera.chooseFromGallery({ allowMultipleSelection: false })
      const first = results[0]
      if (!first?.webPath) return
      const fallbackMime = first.type === MediaType.Video ? 'video/mp4' : 'image/jpeg'
      const response = await fetch(first.webPath)
      const blob = await response.blob()
      dispatchMedia({ webPath: first.webPath, blob, mimeType: blob.type || fallbackMime })
    } catch {
      // user cancelled or error — silent
    }
  }

  const pickVideoFromGallery = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'video/*'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      dispatchMedia({
        webPath: URL.createObjectURL(file),
        blob: file,
        mimeType: file.type || 'video/mp4',
      })
    }
    input.click()
  }

  const shutterInnerClass = `camera-capture__shutter-inner camera-capture__shutter-inner--${mode}${isRecording ? '-recording' : ''}`
  let shutterAriaLabel = 'Enregistrer'
  if (mode === 'photo') shutterAriaLabel = 'Prendre une photo'
  else if (isRecording) shutterAriaLabel = 'Arrêter'

  return (
    <div className="camera-capture">
      <video
        ref={videoRef}
        className={`camera-capture__video ${facing === 'user' ? 'camera-capture__video--mirror' : ''}`}
        playsInline
        muted
        autoPlay
      />

      {!isReady && !error && (
        <div className="camera-capture__loading">
          <IonSpinner name="crescent" />
        </div>
      )}

      {error && (
        <div className="camera-capture__error">
          <IonText color="light">
            <p>{error}</p>
            <p className="camera-capture__error-hint">Vous pouvez tout de même importer depuis votre galerie.</p>
          </IonText>
        </div>
      )}


      <div className="camera-capture__top">
        <IonButton fill="clear" onClick={onClose} className="camera-capture__icon-btn" aria-label="Fermer">
          <IonIcon icon={closeOutline} />
        </IonButton>
        <IonButton
          fill="clear"
          onClick={flipCamera}
          className="camera-capture__icon-btn"
          disabled={isRecording || !isReady}
          aria-label="Changer de caméra"
        >
          <IonIcon icon={cameraReverseOutline} />
        </IonButton>
      </div>

      <div className="camera-capture__bottom">
        <div className="camera-capture__mode-switch">
          <button
            type="button"
            className={`camera-capture__mode ${mode === 'photo' ? 'camera-capture__mode--active' : ''}`}
            onClick={() => !isRecording && setMode('photo')}
          >
            Photo
          </button>
          <button
            type="button"
            className={`camera-capture__mode ${mode === 'video' ? 'camera-capture__mode--active' : ''}`}
            onClick={() => !isRecording && setMode('video')}
          >
            Vidéo
          </button>
        </div>

        <div className="camera-capture__controls">
          <IonButton
            fill="clear"
            onClick={mode === 'video' ? pickVideoFromGallery : pickFromGallery}
            className="camera-capture__side-btn"
            disabled={isRecording}
            aria-label="Importer depuis la galerie"
          >
            <IonIcon icon={imagesOutline} />
          </IonButton>

          <button
            type="button"
            className={`camera-capture__shutter camera-capture__shutter--${mode} ${isRecording ? 'camera-capture__shutter--recording' : ''}`}
            onClick={handleShutter}
            disabled={!isReady && !error}
            aria-label={shutterAriaLabel}
          >
            {mode === 'video' && isRecording && (
              <svg className="camera-capture__shutter-progress" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="46" />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  className="camera-capture__shutter-progress-fill"
                  style={{ strokeDashoffset: 289 - 289 * recordProgress }}
                />
              </svg>
            )}
            <span className={shutterInnerClass}>
              {mode === 'video' && !isRecording && <IonIcon icon={videocamOutline} />}
              {mode === 'photo' && <IonIcon icon={cameraOutline} />}
            </span>
          </button>

          <div className="camera-capture__side-btn camera-capture__side-btn--placeholder" />
        </div>
      </div>
    </div>
  )
}

export default CameraCapture
