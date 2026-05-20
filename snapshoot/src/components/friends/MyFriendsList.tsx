import {
  IonBadge,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSpinner,
} from "@ionic/react";
import {
  chatbubbleOutline,
  checkmarkOutline,
  closeOutline,
  personRemoveOutline,
} from "ionicons/icons";
import FriendListItem from "./FriendListItem";
import type { FriendEntry } from "@/hooks/friends/useFriends";
import type { FriendRequestResponse } from "@/hooks/friends/useRespondFriendRequest";

interface MyFriendsListProps {
  search: string;
  onSearchChange: (value: string) => void;
  entries: FriendEntry[];
  loading: boolean;
  onRemove: (uid: string) => void;
  onRespond: (uid: string, response: FriendRequestResponse) => void;
  onOpenChat: (uid: string) => void;
  removingId?: string;
  respondingId?: string;
  openingChatId?: string;
}

const MyFriendsList: React.FC<MyFriendsListProps> = ({
  search,
  onSearchChange,
  entries,
  loading,
  onRemove,
  onRespond,
  onOpenChat,
  removingId,
  respondingId,
  openingChatId,
}) => (
  <>
    <IonSearchbar
      className="friends__searchbar"
      mode="ios"
      value={search}
      placeholder="Search friends..."
      onIonInput={(e) => onSearchChange(e.detail.value ?? "")}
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

    {!loading &&
      entries.map(({ user, status, incoming }) => {
        const isPending = status === "Pending";
        const isIncoming = isPending && incoming;
        const isResponding = respondingId === user.uid;

        return (
          <FriendListItem
            key={user.uid}
            user={user}
            subtitle={user.email}
            actions={
              <>
                {isIncoming && (
                  <span className="friends__request">
                    <span className="friends__request-label">
                      Friend request:
                    </span>
                    <IonButton
                      fill="solid"
                      color="success"
                      shape="round"
                      className="friends__icon-btn"
                      disabled={isResponding}
                      onClick={() => onRespond(user.uid, "Accepted")}
                    >
                      <IonIcon
                        icon={checkmarkOutline}
                        slot="icon-only"
                      />
                    </IonButton>
                    <IonButton
                      fill="solid"
                      color="danger"
                      shape="round"
                      className="friends__icon-btn"
                      disabled={isResponding}
                      onClick={() => onRespond(user.uid, "Declined")}
                    >
                      <IonIcon
                        icon={closeOutline}
                        slot="icon-only"
                      />
                    </IonButton>
                  </span>
                )}

                {isPending && !incoming && (
                  <IonBadge
                    color="medium"
                    className="friends__badge"
                  >
                    Pending
                  </IonBadge>
                )}

                {!isPending && (
                  <IonButton
                    shape="round"
                    className="friends__icon-btn"
                    disabled={openingChatId === user.uid}
                    onClick={() => onOpenChat(user.uid)}
                  >
                    {openingChatId === user.uid ? (
                      <IonSpinner
                        name="crescent"
                        slot="icon-only"
                      />
                    ) : (
                      <IonIcon
                        icon={chatbubbleOutline}
                        slot="icon-only"
                      />
                    )}
                  </IonButton>
                )}

                <IonButton
                  shape="round"
                  className="friends__icon-btn friends__icon-btn--danger"
                  disabled={removingId === user.uid}
                  onClick={() => onRemove(user.uid)}
                >
                  <IonIcon
                    icon={personRemoveOutline}
                    slot="icon-only"
                  />
                </IonButton>
              </>
            }
          />
        );
      })}
  </>
);

export default MyFriendsList;
