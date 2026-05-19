import {
  IonButton,
  IonChip,
  IonIcon,
  IonLabel,
  IonSearchbar,
  IonSpinner,
} from "@ionic/react";
import { atOutline, personAddOutline, pricetagOutline } from "ionicons/icons";
import FriendListItem from "./FriendListItem";
import type { UserProfile } from "@/lib/types/user";
import type { SearchField } from "@/hooks/friends/useUserSearch";

interface AddFriendsListProps {
  search: string;
  onSearchChange: (value: string) => void;
  field: SearchField;
  onFieldChange: (field: SearchField) => void;
  results: UserProfile[];
  loading: boolean;
  onAdd: (uid: string) => void;
  addingId?: string;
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
      placeholder={field === "email" ? "Enter email..." : "Enter username..."}
      onIonInput={(e) => onSearchChange(e.detail.value ?? "")}
      debounce={200}
    />

    <div className="friends__chips">
      <IonChip
        className={field === "username" ? "friends__chip--active" : ""}
        onClick={() => onFieldChange("username")}
      >
        <IonIcon icon={pricetagOutline} />
        <IonLabel>username</IonLabel>
      </IonChip>
      <IonChip
        className={field === "email" ? "friends__chip--active" : ""}
        onClick={() => onFieldChange("email")}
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
        subtitle={u.email}
        actions={
          <IonButton
            shape="round"
            className="friends__add-btn"
            disabled={addingId === u.uid}
            onClick={() => onAdd(u.uid)}
          >
            <IonIcon
              icon={personAddOutline}
              slot="start"
            />
            Add
          </IonButton>
        }
      />
    ))}
  </>
);

export default AddFriendsList;
