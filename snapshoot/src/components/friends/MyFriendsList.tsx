import { IonBadge, IonButton, IonIcon, IonSearchbar, IonSpinner } from '@ionic/react'
import { chatbubbleOutline, personRemoveOutline } from 'ionicons/icons'
import FriendListItem from './FriendListItem'
import type { FriendEntry } from '@/hooks/friends/useFriends'

interface MyFriendsListProps {
  search: string
  onSearchChange: (value: string) => void
  entries: FriendEntry[]
  loading: boolean
  onRemove: (uid: string) => void
  removingId?: string
}

const MyFriendsList: React.FC<MyFriendsListProps> = ({
  search,
  onSearchChange,
  entries,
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

    {!loading && entries.length === 0 && (
      <p className="friends__empty">No friends yet.</p>
    )}

    {!loading && entries.map(({ user, status, incoming }) => {
      const isPending = status === 'Pending'
      return (
        <FriendListItem
          key={user.uid}
          user={user}
          subtitle={user.email}
          actions={
            <>
              {isPending ? (
                <IonBadge color={incoming ? 'warning' : 'medium'} className="friends__badge">
                  {incoming ? 'Pending · respond' : 'Pending'}
                </IonBadge>
              ) : (
                <IonButton fill="clear" shape="round" className="friends__icon-btn">
                  <IonIcon icon={chatbubbleOutline} slot="icon-only" />
                </IonButton>
              )}
              <IonButton
                fill="clear"
                shape="round"
                color="danger"
                className="friends__icon-btn"
                disabled={removingId === user.uid}
                onClick={() => onRemove(user.uid)}
              >
                <IonIcon icon={personRemoveOutline} slot="icon-only" />
              </IonButton>
            </>
          }
        />
      )
    })}
  </>
)

export default MyFriendsList
