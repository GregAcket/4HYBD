import { IonButton, IonIcon } from '@ionic/react'
import { searchOutline, notificationsOutline } from 'ionicons/icons'
import GeneralLayout from '../components/general-layout/GeneralLayout'
import ContactStories from '../components/stories/ContactStories'
import RecentStories from '../components/stories/RecentStories'
import './Home.css'

const HomeActions: React.FC = () => (
  <>
    <IonButton className="home-action-button" routerLink="/tabs/discover">
      <IonIcon icon={searchOutline} className="home-action-icon" />
    </IonButton>
    <IonButton className="home-action-button">
      <IonIcon icon={notificationsOutline} className="home-action-icon" />
    </IonButton>
  </>
)

const Home: React.FC = () => {
  return (
    <GeneralLayout
      title="Snapshoot"
      subtitle="Stories of your friends"
      actions={<HomeActions />}
    >
      <div style={{display:"flex", flexDirection:"column", gap:"32px"}}>
        <ContactStories />
        <RecentStories />
      </div>
    </GeneralLayout>
  )
}

export default Home
