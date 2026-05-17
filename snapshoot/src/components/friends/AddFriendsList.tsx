import { IonButton, IonChip, IonIcon, IonLabel, IonSearchbar, IonSpinner } from '@ionic/react'
import { atOutline, personAddOutline, pricetagOutline } from 'ionicons/icons'
import FriendListItem from './FriendListItem'
import type { UserProfile } from '@/lib/types/user'
import type { SearchField } from '@/hooks/friends/useUserSearch'

interface AddFriendsListProps {
  search: string
  onSearchChange: (value: string) => void
  field: SearchField
  onFieldChange: (field: SearchField) => void
  results: UserProfile[]
  loading: boolean
  onAdd: (uid: string) => void
  addingId?: string
}

const placeholderByField: Record<SearchField, string> = {
  username: 'Enter username...',
  email: 'Enter email...',
}

const AddFriendsList: React.FC<AddFriendsListProps> = ({
  search,
  onSearchChange,
  field,
  onFieldChange,
  results,
  loading,
  onAdd,
  addingId,
}) => (
  <>
    <IonSearchbar
      className="friends__searchbar"
      mode="ios"
      value={search}
      placeholder={placeholderByField[field]}
      onIonInput={(e) => onSearchChange(e.detail.value ?? '')}
      debounce={200}
    />

    <div className="friends__chips">
      <IonChip
        outline={field !== 'username'}
        color={field === 'username' ? 'primary' : 'medium'}
        onClick={() => onFieldChange('username')}
      >
        <IonIcon icon={pricetagOutline} />
        <IonLabel>username</IonLabel>
      </IonChip>
      <IonChip
        outline={field !== 'email'}
        color={field === 'email' ? 'primary' : 'medium'}
        onClick={() => onFieldChange('email')}
      >
        <IonIcon icon={atOutline} />
        <IonLabel>email</IonLabel>
      </IonChip>
    </div>

    {loading && search.trim() && (
      <div className="friends__loading">
        <IonSpinner name="crescent" />
      </div>
    )}

    {!loading && search.trim() && results.length === 0 && (
      <p className="friends__empty">No users found.</p>
    )}

    {results.map((u) => (
      <FriendListItem
        key={u.uid}
        user={u}
        subtitle={field === 'username' ? u.pseudo : u.email}
        actions={
          <IonButton
            shape="round"
            className="friends__add-btn"
            disabled={addingId === u.uid}
            onClick={() => onAdd(u.uid)}
          >
            <IonIcon icon={personAddOutline} slot="start" />
            Add
          </IonButton>
        }
      />
    ))}
  </>
)

export default AddFriendsList
