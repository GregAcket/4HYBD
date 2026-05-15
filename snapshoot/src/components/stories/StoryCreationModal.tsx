import { useRef, useState } from 'react'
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
  IonText,
  IonAlert,
} from '@ionic/react'
import { cameraOutline, imagesOutline, arrowBackOutline } from 'ionicons/icons'
import { Geolocation } from '@capacitor/geolocation'
import useStoryCreationStore from '@/store/useStoryCreationStore'
import useCamera from '@/hooks/useCamera'
import useCurrentUser from '@/hooks/user/useCurrentUser'
import useCreateStory from '@/hooks/story/useCreateStory'
import { uploadMedia } from '@/services/media/mediaService'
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
//  Source selection screen                                            //
// ------------------------------------------------------------------ //

const SourceSelection: React.FC = () => {
  const { takePhoto, chooseFromGallery } = useCamera()
  const setMedia = useStoryCreationStore((s) => s.setMedia)
  const setLocation = useStoryCreationStore((s) => s.setLocation)

  const [showConsentAlert, setShowConsentAlert] = useState(true)

  const handleCapture = async (fn: () => Promise<Parameters<typeof setMedia>[0] | null>) => {
    const media = await fn()
    if (media) setMedia(media)
  }

  return (
    <>
      <IonAlert
        isOpen={showConsentAlert}
        header="Utiliser votre position ?"
        message="Snapshoot souhaite associer votre position à cette story pour afficher la ville. Votre localisation exacte n'est jamais partagée publiquement."
        buttons={[
          {
            text: 'Refuser',
            role: 'cancel',
            handler: () => setShowConsentAlert(false),
          },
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

      <div className="story-creation__source">
        <IonText className="story-creation__source-title">Nouvelle story</IonText>
        <div className="story-creation__source-buttons">
          <IonButton
            fill="clear"
            className="story-creation__source-btn"
            onClick={() => handleCapture(takePhoto)}
          >
            <IonIcon icon={cameraOutline} slot="start" />
            Caméra
          </IonButton>
          <IonButton
            fill="clear"
            className="story-creation__source-btn"
            onClick={() => handleCapture(chooseFromGallery)}
          >
            <IonIcon icon={imagesOutline} slot="start" />
            Galerie
          </IonButton>
        </div>
      </div>
    </>
  )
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

  const handlePost = async () => {
    if (!capturedMedia) return

    const mediaUrl = await uploadMedia(capturedMedia.blob, capturedMedia.mimeType)
    const mediaType = capturedMedia.mimeType.startsWith('video') ? 'video' : 'image'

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
          <img src={capturedMedia!.webPath} alt="preview" className="story-creation__preview-img" />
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
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={handleBack}>
              <IonIcon icon={arrowBackOutline} />
            </IonButton>
          </IonButtons>
          <IonTitle>{capturedMedia ? 'Aperçu' : 'Nouvelle story'}</IonTitle>
          {!capturedMedia && (
            <IonButtons slot="end">
              <IonButton onClick={close}>Annuler</IonButton>
            </IonButtons>
          )}
        </IonToolbar>
      </IonHeader>

      {capturedMedia ? <PreviewScreen /> : (
        <IonContent>
          <SourceSelection />
        </IonContent>
      )}
    </IonModal>
  )
}

export default StoryCreationModal
