import { useEffect } from 'react'
import { IonAlert } from '@ionic/react'
import useGeolocationConsentStore from '@/store/useGeolocationConsentStore'

const GeolocationConsentPrompt: React.FC = () => {
  const isPrompting = useGeolocationConsentStore((s) => s.isPrompting)
  const isHydrated = useGeolocationConsentStore((s) => s.isHydrated)
  const setConsent = useGeolocationConsentStore((s) => s.setConsent)
  const hydrate = useGeolocationConsentStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return (
    <IonAlert
      isOpen={isHydrated && isPrompting}
      backdropDismiss={false}
      header="Partager votre position ?"
      message="Snapshoot utilise votre position pour vous proposer des stories à proximité."
      buttons={[
        {
          text: 'Refuser',
          role: 'cancel',
          handler: () => setConsent('denied'),
        },
        {
          text: 'Autoriser',
          role: 'confirm',
          handler: () => setConsent('granted'),
        },
      ]}
    />
  )
}

export default GeolocationConsentPrompt
