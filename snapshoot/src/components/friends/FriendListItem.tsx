import { IonItem, IonLabel } from '@ionic/react'
import StoryAvatar from '@/components/stories/StoryAvatar'
import type { UserProfile } from '@/lib/types/user'
import './FriendListItem.css'

interface FriendListItemProps {
  user: UserProfile
  subtitle?: string
  actions: React.ReactNode
}

const FriendListItem: React.FC<FriendListItemProps> = ({ user, subtitle, actions }) => (
  <IonItem className="friend-item" lines="none" mode="md">
    <StoryAvatar avatarUrl={user.avatarUrl} className="friend-item__avatar" />
    <IonLabel className="friend-item__label">
      <h3 className="friend-item__name">{user.pseudo}</h3>
      <p className="friend-item__handle">@{user.pseudo}</p>
      {subtitle && <p className="friend-item__sub">{subtitle}</p>}
    </IonLabel>
    <div slot="end" className="friend-item__actions">
      {actions}
    </div>
  </IonItem>
)

export default FriendListItem
