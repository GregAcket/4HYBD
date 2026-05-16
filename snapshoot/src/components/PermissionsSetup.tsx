import { useEffect, useState } from 'react'
import { IonAlert } from '@ionic/react'
import { Camera } from '@capacitor/camera'
import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import useGeolocationConsentStore from '@/store/useGeolocationConsentStore'

const CAMERA_ASKED_KEY = 'camera-permission-asked'
const MIC_ASKED_KEY = 'mic-permission-asked'

const requestMicrophone = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    stream.getTracks().forEach((t) => t.stop())
  } catch {
    // Non-bloquant
  }
}

const PermissionsSetup: React.FC = () => {
  const isPrompting = useGeolocationConsentStore((s) => s.isPrompting)
  const isHydrated = useGeolocationConsentStore((s) => s.isHydrated)
  const consent = useGeolocationConsentStore((s) => s.consent)
  const setConsent = useGeolocationConsentStore((s) => s.setConsent)
  const hydrate = useGeolocationConsentStore((s) => s.hydrate)

  const [showCameraPrompt, setShowCameraPrompt] = useState(false)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Une fois le consentement géoloc résolu, vérifier caméra et micro
  useEffect(() => {
    if (!isHydrated || consent === null || isPrompting || !Capacitor.isNativePlatform()) return
    Preferences.get({ key: CAMERA_ASKED_KEY }).then(async ({ value: cameraAsked }) => {
      if (cameraAsked !== 'true') {
        setShowCameraPrompt(true)
        return
      }
      // Caméra déjà demandée — vérifier le micro séparément (utilisateurs existants)
      const { value: micAsked } = await Preferences.get({ key: MIC_ASKED_KEY })
      if (micAsked !== 'true') {
        await Preferences.set({ key: MIC_ASKED_KEY, value: 'true' })
        await requestMicrophone()
      }
    })
  }, [isHydrated, consent, isPrompting])

  const handleCameraAllow = async () => {
    setShowCameraPrompt(false)
    await Preferences.set({ key: CAMERA_ASKED_KEY, value: 'true' })
    await Preferences.set({ key: MIC_ASKED_KEY, value: 'true' })
    await Camera.requestPermissions({ permissions: ['camera'] }).catch(() => {})
    await requestMicrophone()
  }

  const handleCameraDeny = async () => {
    setShowCameraPrompt(false)
    await Preferences.set({ key: CAMERA_ASKED_KEY, value: 'true' })
  }

  return (
    <>
      <IonAlert
        isOpen={isHydrated && isPrompting}
        backdropDismiss={false}
        header="Partager votre position ?"
        message="Snapshoot utilise votre position pour vous proposer des stories à proximité."
        buttons={[
          { text: 'Refuser', role: 'cancel', handler: () => setConsent('denied') },
          { text: 'Autoriser', role: 'confirm', handler: () => setConsent('granted') },
        ]}
      />
      <IonAlert
        isOpen={showCameraPrompt}
        backdropDismiss={false}
        header="Accès à la caméra"
        message="Snapshoot a besoin d'accéder à votre caméra pour prendre des photos et vidéos."
        buttons={[
          { text: 'Refuser', role: 'cancel', handler: handleCameraDeny },
          { text: 'Autoriser', role: 'confirm', handler: handleCameraAllow },
        ]}
      />
    </>
  )
}

export default PermissionsSetup
