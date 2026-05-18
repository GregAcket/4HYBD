import { useMemo, useRef, useState } from 'react'
import {
  IonModal,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonButton,
  IonSpinner,
  IonText,
} from '@ionic/react'
import StoryAvatar from '@/components/stories/StoryAvatar'
import useFriends from '@/hooks/friends/useFriends'
import useCreateGroup from '@/hooks/friends/useCreateGroup'
import './NewGroupModal.css'

interface NewGroupModalProps {
  isOpen: boolean
  onClose: () => void
}

const NewGroupModal: React.FC<NewGroupModalProps> = ({ isOpen, onClose }) => {
  const modal = useRef<HTMLIonModalElement>(null)
  const [name, setName] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const { entries, loading: isLoading } = useFriends('')
  const acceptedFriends = useMemo(
    () => entries.filter((e) => e.status === 'Accepted'),
    [entries],
  )

  const { mutate: createGroup, isPending } = useCreateGroup()

  const toggleMember = (uid: string) => {
    setSelectedIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid],
    )
  }

  const reset = () => {
    setName('')
    setSelectedIds([])
  }

  const handleDismiss = () => {
    reset()
    onClose()
  }

  const canCreate = name.trim().length > 0 && selectedIds.length >= 2 && !isPending

  const handleCreate = () => {
    if (!canCreate) return
    createGroup(
      { name: name.trim(), participantIds: selectedIds },
      {
        onSuccess: () => {
          reset()
          onClose()
        },
      },
    )
  }

  return (
    <IonModal
      ref={modal}
      isOpen={isOpen}
      onDidDismiss={handleDismiss}
      initialBreakpoint={0.85}
      breakpoints={[0, 0.85, 1]}
      handle
      className="new-group-modal"
    >
      <IonContent className="new-group-modal__content">
        <div className="new-group-modal__inner">
          <h2 className="new-group-modal__title">
            New Group 
          </h2>

          <IonItem className="new-group-modal__name-field" lines="none">
            <IonInput
              value={name}
              placeholder="Group name..."
              onIonInput={(e) => setName(e.detail.value ?? '')}
            />
          </IonItem>

          <IonLabel className="new-group-modal__section-label">
            SELECT MEMBERS (MIN. 2)
          </IonLabel>

          {isLoading && (
            <div className="new-group-modal__loading">
              <IonSpinner name="crescent" />
            </div>
          )}

          {!isLoading && acceptedFriends.length === 0 && (
            <IonText color="medium" className="new-group-modal__empty">
              No friends to add yet.
            </IonText>
          )}

          <div className="new-group-modal__list">
            {acceptedFriends.map(({ user }) => {
              const checked = selectedIds.includes(user.uid)
              return (
                <button
                  type="button"
                  key={user.uid}
                  className="new-group-modal__row"
                  onClick={() => toggleMember(user.uid)}
                >
                  <StoryAvatar avatarUrl={user.avatarUrl} className="new-group-modal__avatar" />
                  <div className="new-group-modal__row-info">
                    <span className="new-group-modal__row-name">{user.pseudo}</span>
                    <span className="new-group-modal__row-handle">@{user.pseudo}</span>
                  </div>
                  <span
                    className={
                      'new-group-modal__radio' +
                      (checked ? ' new-group-modal__radio--checked' : '')
                    }
                  />
                </button>
              )
            })}
          </div>
        </div>

        <div className="new-group-modal__footer">
          <IonButton
            expand="block"
            className="new-group-modal__create-btn"
            disabled={!canCreate}
            onClick={handleCreate}
          >
            {isPending ? <IonSpinner name="crescent" /> : 'Create Group'}
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  )
}

export default NewGroupModal
