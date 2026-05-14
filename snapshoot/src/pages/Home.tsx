import { IonIcon } from '@ionic/react'
import { searchOutline, notificationsOutline } from 'ionicons/icons'
import GeneralLayout from '../components/general-layout/GeneralLayout'
import ContactStories from '../components/stories/ContactStories'
import RecentStories from '../components/stories/RecentStories'

const HomeActions: React.FC = () => (
  <>
    <IonIcon icon={searchOutline} style={{ fontSize: '22px' }} />
    <IonIcon icon={notificationsOutline} style={{ fontSize: '22px' }} />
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
