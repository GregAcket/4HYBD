import { useRef } from 'react'
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonTitle,
  IonContent,
  IonFooter,
  IonTextarea,
  IonSpinner,
} from '@ionic/react'
import { arrowBackOutline } from 'ionicons/icons'
import useStoryCreationStore from '@/store/useStoryCreationStore'
import useCreateStory from '@/hooks/story/useCreateStory'
import { uploadMedia } from '@/services/media/mediaService'
import CameraCapture from './CameraCapture'
import './StoryCreationModal.css'
import useProfile from '@/hooks/profile/useProfile'
import useGeolocation from '@/hooks/useGeolocation'
import useGeolocationConsentStore from '@/store/useGeolocationConsentStore'

// ------------------------------------------------------------------ //
//  Preview + caption screen                                           //
// ------------------------------------------------------------------ //

const PreviewScreen: React.FC = () => {
  const capturedMedia = useStoryCreationStore((s) => s.capturedMedia)
  const caption = useStoryCreationStore((s) => s.caption)
  const setCaption = useStoryCreationStore((s) => s.setCaption)
  const reset = useStoryCreationStore((s) => s.reset)
  const consent = useGeolocationConsentStore((s) => s.consent)
  const { coords } = useGeolocation(consent === 'granted')

  const { profile } = useProfile()
  const { mutate: createStory, isPending } = useCreateStory()

  const isVideo = capturedMedia?.mimeType.startsWith('video') ?? false

  const handlePost = async () => {
    if (!capturedMedia) return

    const mediaUrl = await uploadMedia(capturedMedia.blob, capturedMedia.mimeType)
    const mediaType = isVideo ? 'video' : 'image'

    createStory(
      {
        media_url: mediaUrl,
        media_type: mediaType,
        caption: caption || undefined,
        lat: coords?.lat ?? 0,
        lng: coords?.lng ?? 0,
        author_pseudo: profile?.pseudo ?? 'Unknown',
      },
      { onSuccess: reset, onError: reset },
    )
  }

  return (
    <>
      <IonContent>
        <div className="story-creation__preview">
          {isVideo ? (
            <video
              src={capturedMedia!.webPath}
              className="story-creation__preview-img"
              controls
              autoPlay
              playsInline
              loop
            />
          ) : (
            <img src={capturedMedia!.webPath} alt="preview" className="story-creation__preview-img" />
          )}
        </div>
      </IonContent>
      <IonFooter>
        <div className="story-creation__footer">
          <IonTextarea
            placeholder="Ajouter une légende…"
            value={caption}
            rows={2}
            autoGrow
            onIonInput={(e) => setCaption(e.detail.value ?? '')}
          />
          <IonButton expand="block" onClick={handlePost} disabled={isPending}>
            {isPending ? <IonSpinner name="crescent" /> : 'Publier'}
          </IonButton>
        </div>
      </IonFooter>
    </>
  )
}

// ------------------------------------------------------------------ //
//  Modal shell                                                        //
// ------------------------------------------------------------------ //

const StoryCreationModal: React.FC = () => {
  const isOpen = useStoryCreationStore((s) => s.isOpen)
  const capturedMedia = useStoryCreationStore((s) => s.capturedMedia)
  const close = useStoryCreationStore((s) => s.close)
  const reset = useStoryCreationStore((s) => s.reset)

  const modal = useRef<HTMLIonModalElement>(null)

  const handleBack = () => {
    if (capturedMedia) {
      useStoryCreationStore.setState({ capturedMedia: null, caption: '' })
    } else {
      reset()
    }
  }

  return (
    <IonModal ref={modal} isOpen={isOpen} onDidDismiss={reset}>
      {capturedMedia ? (
        <>
          <IonHeader>
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton onClick={handleBack}>
                  <IonIcon icon={arrowBackOutline} />
                </IonButton>
              </IonButtons>
              <IonTitle>Aperçu</IonTitle>
            </IonToolbar>
          </IonHeader>
          <PreviewScreen />
        </>
      ) : (
        <IonContent fullscreen className="story-creation__camera-content">
          <CameraCapture onClose={close} />
        </IonContent>
      )}
    </IonModal>
  )
}

export default StoryCreationModal
