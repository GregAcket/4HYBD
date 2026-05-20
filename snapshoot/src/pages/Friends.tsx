import { useState } from 'react'
import { IonToast } from '@ionic/react'
import { useHistory } from 'react-router-dom'
import GeneralLayout from '@/components/general-layout/GeneralLayout'
import FriendsTabs, { type FriendsTab } from '@/components/friends/FriendsTabs'
import MyFriendsList from '@/components/friends/MyFriendsList'
import AddFriendsList from '@/components/friends/AddFriendsList'
import useFriends from '@/hooks/friends/useFriends'
import useUserSearch, { type SearchField } from '@/hooks/friends/useUserSearch'
import useAddFriend from '@/hooks/friends/useAddFriend'
import useRemoveFriend from '@/hooks/friends/useRemoveFriend'
import useRespondFriendRequest, { type FriendRequestResponse } from '@/hooks/friends/useRespondFriendRequest'
import useConversations from '@/hooks/messaging/useConversations'
import useOpenDirectConversation from '@/hooks/messaging/useOpenDirectConversation'
import { conversationLink } from '@/lib/constants/routes.constants'
import './Friends.css'

const Friends: React.FC = () => {
  const history = useHistory()
  const [tab, setTab] = useState<FriendsTab>('my')
  const [friendsSearch, setFriendsSearch] = useState('')
  const [addSearch, setAddSearch] = useState('')
  const [searchField, setSearchField] = useState<SearchField>('username')
  const [toast, setToast] = useState<{ message: string; color: string } | null>(null)
  const [openingChatId, setOpeningChatId] = useState<string | null>(null)

  const { data: conversations = [] } = useConversations()
  const openDirect = useOpenDirectConversation()

  const { entries, total, loading } = useFriends(friendsSearch)
  const { results, loading: searching } = useUserSearch(addSearch, searchField)
  const { mutate: addFriend, isPending: adding, variables: addingId } = useAddFriend()
  const { mutate: removeFriend, isPending: removing, variables: removingId } = useRemoveFriend()
  const { mutate: respondRequest, isPending: responding, variables: respondVars } = useRespondFriendRequest()

  const handleAdd = (uid: string) => {
    addFriend(uid, {
      onSuccess: () => setToast({ message: 'Friend request sent', color: 'success' }),
      onError: () => setToast({ message: 'Unable to send friend request', color: 'danger' }),
    })
  }

  const handleRemove = (uid: string) => {
    removeFriend(uid, {
      onSuccess: () => setToast({ message: 'Friend removed', color: 'success' }),
      onError: () => setToast({ message: 'Unable to remove friend', color: 'danger' }),
    })
  }

  const handleOpenChat = async (uid: string) => {
    if (openingChatId) return
    setOpeningChatId(uid)
    try {
      const conv = await openDirect(uid, conversations)
      history.push(conversationLink(conv.id))
    } catch (err) {
      console.error('[Friends] open conversation failed', err)
      setToast({ message: 'Unable to open conversation', color: 'danger' })
    } finally {
      setOpeningChatId(null)
    }
  }

  const handleRespond = (uid: string, response: FriendRequestResponse) => {
    respondRequest({ requesterId: uid, response }, {
      onSuccess: () => setToast({
        message: response === 'Accepted' ? 'Friend request accepted' : 'Friend request declined',
        color: 'success',
      }),
      onError: () => setToast({ message: 'Unable to update friend request', color: 'danger' }),
    })
  }

  return (
    <GeneralLayout title="Friends" onBack={() => history.goBack()}>
      <div className="friends">
        <FriendsTabs tab={tab} onChange={setTab} friendsCount={total} />

        {tab === 'my' ? (
          <MyFriendsList
            search={friendsSearch}
            onSearchChange={setFriendsSearch}
            entries={entries}
            loading={loading}
            onRemove={handleRemove}
            onRespond={handleRespond}
            onOpenChat={handleOpenChat}
            removingId={removing ? removingId : undefined}
            respondingId={responding ? respondVars?.requesterId : undefined}
            openingChatId={openingChatId ?? undefined}
          />
        ) : (
          <AddFriendsList
            search={addSearch}
            onSearchChange={setAddSearch}
            field={searchField}
            onFieldChange={setSearchField}
            results={results}
            loading={searching}
            onAdd={handleAdd}
            addingId={adding ? addingId : undefined}
          />
        )}
      </div>

      <IonToast
        isOpen={!!toast}
        message={toast?.message}
        duration={2500}
        color={toast?.color ?? 'danger'}
        position="top"
        onDidDismiss={() => setToast(null)}
      />
    </GeneralLayout>
  )
}

export default Friends
