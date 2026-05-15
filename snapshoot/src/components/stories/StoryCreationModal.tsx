import { useEffect, useRef, useState } from 'react'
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
  IonAlert,
} from '@ionic/react'
import { arrowBackOutline } from 'ionicons/icons'
import { Geolocation } from '@capacitor/geolocation'
import useStoryCreationStore from '@/store/useStoryCreationStore'
import useCurrentUser from '@/hooks/user/useCurrentUser'
import useCreateStory from '@/hooks/story/useCreateStory'
import { uploadMedia } from '@/services/media/mediaService'
import CameraCapture from './CameraCapture'
import './StoryCreationModal.css'

async function getCurrentPosition(): Promise<{ lat: number; lng: number } | null> {
  try {
    const pos = await Geolocation.getCurrentPosition({ timeout: 10_000 })
    return { lat: pos.coords.latitude, lng: pos.coords.longitude }
  } catch {
    return null
  }
}

// ------------------------------------------------------------------ //
//  Preview + caption screen                                           //
// ------------------------------------------------------------------ //

const PreviewScreen: React.FC = () => {
  const capturedMedia = useStoryCreationStore((s) => s.capturedMedia)
  const caption = useStoryCreationStore((s) => s.caption)
  const location = useStoryCreationStore((s) => s.location)
  const setCaption = useStoryCreationStore((s) => s.setCaption)
  const reset = useStoryCreationStore((s) => s.reset)

  const { data: currentUser } = useCurrentUser()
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
        lat: location?.lat ?? 0,
        lng: location?.lng ?? 0,
        author_pseudo: currentUser?.pseudo ?? 'Unknown',
        author_avatar_url: currentUser?.avatarUrl,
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
  const setLocation = useStoryCreationStore((s) => s.setLocation)

  const modal = useRef<HTMLIonModalElement>(null)
  const [showConsentAlert, setShowConsentAlert] = useState(false)
  const consentAsked = useRef(false)

  useEffect(() => {
    if (isOpen && !consentAsked.current) {
      consentAsked.current = true
      setShowConsentAlert(true)
    }
    if (!isOpen) consentAsked.current = false
  }, [isOpen])

  const handleBack = () => {
    if (capturedMedia) {
      useStoryCreationStore.setState({ capturedMedia: null, caption: '' })
    } else {
      reset()
    }
  }

  return (
    <IonModal ref={modal} isOpen={isOpen} onDidDismiss={reset}>
      <IonAlert
        isOpen={showConsentAlert}
        header="Utiliser votre position ?"
        message="Snapshoot souhaite associer votre position à cette story pour afficher la ville. Votre localisation exacte n'est jamais partagée publiquement."
        buttons={[
          { text: 'Refuser', role: 'cancel', handler: () => setShowConsentAlert(false) },
          {
            text: 'Autoriser',
            role: 'confirm',
            handler: () => {
              setShowConsentAlert(false)
              getCurrentPosition().then((loc) => { if (loc) setLocation(loc) })
            },
          },
        ]}
      />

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
