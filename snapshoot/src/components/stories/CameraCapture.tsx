import { useCallback, useState } from 'react'
import { IonButton, IonIcon, IonSpinner, IonText } from '@ionic/react'
import {
  cameraReverseOutline,
  closeOutline,
  imagesOutline,
  videocamOutline,
  cameraOutline,
} from 'ionicons/icons'
import useStoryCreationStore, { type CapturedMedia } from '@/store/useStoryCreationStore'
import useCameraStream from '@/hooks/camera/useCameraStream'
import usePhotoCapture from '@/hooks/camera/usePhotoCapture'
import useVideoRecorder from '@/hooks/camera/useVideoRecorder'
import useGalleryPicker from '@/hooks/camera/useGalleryPicker'
import './CameraCapture.css'

type Mode = 'photo' | 'video'

interface CameraCaptureProps {
  onClose: () => void
  onCapture?: (media: CapturedMedia) => void
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onClose, onCapture }) => {
  const setMedia = useStoryCreationStore((s) => s.setMedia)

  const [mode, setMode] = useState<Mode>('photo')
  const [error, setError] = useState<string | null>(null)

  const dispatchMedia = useCallback((media: CapturedMedia) => {
    if (onCapture) {
      onCapture(media)
      onClose()
    } else {
      setMedia(media)
    }
  }, [onCapture, onClose, setMedia])

  const camera = useCameraStream({ onError: setError })
  const takePhoto = usePhotoCapture({
    videoRef: camera.videoRef,
    facing: camera.facing,
    onCapture: dispatchMedia,
  })
  const recorder = useVideoRecorder({
    streamRef: camera.streamRef,
    onCapture: dispatchMedia,
    onError: setError,
  })
  const gallery = useGalleryPicker({ onCapture: dispatchMedia })

  const { facing, isReady, flipCamera } = camera
  const { isRecording, recordProgress, startRecording, stopRecording } = recorder

  const handleFlip = () => {
    if (isRecording) return
    void flipCamera()
  }

  const handleShutter = () => {
    if (mode === 'photo') {
      if (isReady) takePhoto()
    } else if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const handleImport = () => {
    if (isRecording) return
    if (mode === 'video') gallery.pickVideoFromGallery()
    else void gallery.pickFromGallery()
  }

  const shutterInnerClass = `camera-capture__shutter-inner camera-capture__shutter-inner--${mode}${isRecording ? '-recording' : ''}`
  let shutterAriaLabel = 'Record'
  if (mode === 'photo') shutterAriaLabel = 'Take a photo'
  else if (isRecording) shutterAriaLabel = 'Stop'

  return (
    <div className="camera-capture">
      <video
        ref={camera.videoRef}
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
            <p className="camera-capture__error-hint">You can still import from your gallery.</p>
          </IonText>
        </div>
      )}


      <div className="camera-capture__top">
        <IonButton fill="clear" onClick={onClose} className="camera-capture__icon-btn" aria-label="Close">
          <IonIcon slot="icon-only" icon={closeOutline} />
        </IonButton>
        <IonButton
          fill="clear"
          onClick={handleFlip}
          className="camera-capture__icon-btn"
          disabled={isRecording || !isReady}
          aria-label="Switch camera"
        >
          <IonIcon slot="icon-only" icon={cameraReverseOutline} />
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
            Video
          </button>
        </div>

        <div className="camera-capture__controls">
          <IonButton
            fill="clear"
            onClick={handleImport}
            className="camera-capture__side-btn"
            disabled={isRecording}
            aria-label="Import from gallery"
          >
            <IonIcon slot="icon-only" icon={imagesOutline} />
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
