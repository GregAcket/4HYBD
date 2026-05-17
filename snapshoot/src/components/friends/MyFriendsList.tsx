import { IonButton, IonIcon, IonSearchbar, IonSpinner } from '@ionic/react'
import { chatbubbleOutline, personRemoveOutline } from 'ionicons/icons'
import FriendListItem from './FriendListItem'
import type { UserProfile } from '@/lib/types/user'

interface MyFriendsListProps {
  search: string
  onSearchChange: (value: string) => void
  friends: UserProfile[]
  loading: boolean
  onRemove: (uid: string) => void
  removingId?: string
}

const MyFriendsList: React.FC<MyFriendsListProps> = ({
  search,
  onSearchChange,
  friends,
  loading,
  onRemove,
  removingId,
}) => (
  <>
    <IonSearchbar
      className="friends__searchbar"
      mode="ios"
      value={search}
      placeholder="Search friends..."
      onIonInput={(e) => onSearchChange(e.detail.value ?? '')}
      debounce={150}
    />

    {loading && (
      <div className="friends__loading">
        <IonSpinner name="crescent" />
      </div>
    )}

    {!loading && friends.length === 0 && (
      <p className="friends__empty">No friends yet.</p>
    )}

    {!loading && friends.map((u) => (
      <FriendListItem
        key={u.uid}
        user={u}
        subtitle={u.email}
        actions={
          <>
            <IonButton fill="clear" shape="round" className="friends__icon-btn">
              <IonIcon icon={chatbubbleOutline} slot="icon-only" />
            </IonButton>
            <IonButton
              fill="clear"
              shape="round"
              color="danger"
              className="friends__icon-btn"
              disabled={removingId === u.uid}
              onClick={() => onRemove(u.uid)}
            >
              <IonIcon icon={personRemoveOutline} slot="icon-only" />
            </IonButton>
          </>
        }
      />
    ))}
  </>
)

export default MyFriendsList
