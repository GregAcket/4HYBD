import { useMemo, useState } from 'react'
import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import { closeOutline, personAddOutline, trashOutline } from 'ionicons/icons'
import ApiService from '@/services/api/ApiService'
import useFriends from '@/hooks/friends/useFriends'
import { useAddParticipants, useRemoveParticipant } from '@/hooks/messaging/useGroupParticipants'
import type { EnrichedConversation } from '@/hooks/messaging/useConversations'
import './GroupSettingsModal.css'

interface GroupSettingsModalProps {
  isOpen: boolean
  onClose: () => void
  conversation: EnrichedConversation
}

const GroupSettingsModal: React.FC<GroupSettingsModalProps> = ({
  isOpen,
  onClose,
  conversation,
}) => {
  const currentUid = ApiService.getUserId()?.toLowerCase() ?? ''
  const [pendingUid, setPendingUid] = useState<string | null>(null)

  const { entries, loading } = useFriends('')

  const memberUids = useMemo(
    () => new Set(conversation.participantIds.map((id) => id.toLowerCase())),
    [conversation.participantIds],
  )

  const addableFriends = useMemo(
    () =>
      entries
        .filter((e) => e.status === 'Accepted')
        .filter((e) => !memberUids.has(e.user.uid.toLowerCase())),
    [entries, memberUids],
  )

  const { mutate: addParticipants } = useAddParticipants(conversation.id)
  const { mutate: removeParticipant } = useRemoveParticipant(conversation.id)

  const handleAdd = (uid: string) => {
    setPendingUid(uid)
    addParticipants([uid], { onSettled: () => setPendingUid(null) })
  }

  const handleRemove = (uid: string) => {
    setPendingUid(uid)
    removeParticipant(uid, { onSettled: () => setPendingUid(null) })
  }

  const renderAvatar = (avatarUrl: string | undefined, pseudo: string) => (
    <IonAvatar slot="start" className="group-settings__avatar">
      {avatarUrl ? (
        <img src={avatarUrl} alt={pseudo} />
      ) : (
        <div className="group-settings__placeholder">{pseudo[0]?.toUpperCase()}</div>
      )}
    </IonAvatar>
  )

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="group-settings-modal">
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onClose}>
              <IonIcon slot="icon-only" icon={closeOutline} />
            </IonButton>
          </IonButtons>
          <IonTitle>Group settings</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="group-settings__content">
        <h2 className="group-settings__heading">{conversation.displayName}</h2>

        <IonLabel className="group-settings__section-label">
          MEMBERS ({conversation.participants.length})
        </IonLabel>
        <IonList className="group-settings__list">
          {conversation.participants.map((member) => {
            const isSelf = member.uid.toLowerCase() === currentUid
            const busy = pendingUid === member.uid
            return (
              <IonItem key={member.uid} lines="full">
                {renderAvatar(member.avatarUrl, member.pseudo)}
                <IonLabel>
                  {member.pseudo}
                  {isSelf && <IonText color="medium"> (you)</IonText>}
                </IonLabel>
                {!isSelf &&
                  (busy ? (
                    <IonSpinner slot="end" name="crescent" />
                  ) : (
                    <IonButton
                      slot="end"
                      fill="clear"
                      color="danger"
                      onClick={() => handleRemove(member.uid)}
                    >
                      <IonIcon slot="icon-only" icon={trashOutline} />
                    </IonButton>
                  ))}
              </IonItem>
            )
          })}
        </IonList>

        <IonLabel className="group-settings__section-label">ADD FRIENDS</IonLabel>

        {loading && (
          <div className="group-settings__loading">
            <IonSpinner name="crescent" />
          </div>
        )}

        {!loading && addableFriends.length === 0 && (
          <IonText color="medium" className="group-settings__empty">
            No friends to add.
          </IonText>
        )}

        <IonList className="group-settings__list">
          {addableFriends.map(({ user }) => {
            const busy = pendingUid === user.uid
            return (
              <IonItem key={user.uid} lines="full">
                {renderAvatar(user.avatarUrl, user.pseudo)}
                <IonLabel>{user.pseudo}</IonLabel>
                {busy ? (
                  <IonSpinner slot="end" name="crescent" />
                ) : (
                  <IonButton slot="end" fill="clear" onClick={() => handleAdd(user.uid)}>
                    <IonIcon slot="icon-only" icon={personAddOutline} />
                  </IonButton>
                )}
              </IonItem>
            )
          })}
        </IonList>
      </IonContent>
    </IonModal>
  )
}

export default GroupSettingsModal
