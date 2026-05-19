import { useEffect, useRef } from 'react'
import { useHistory, useLocation } from 'react-router-dom'
import useOpenDirectConversation from './useOpenDirectConversation'
import type { EnrichedConversation } from './useConversations'

interface Options {
  conversations: EnrichedConversation[]
  isLoading: boolean
  onOpen: (conversation: EnrichedConversation) => void
  basePath: string
  paramName?: string
}

const useConversationDeepLink = ({
  conversations,
  isLoading,
  onOpen,
  basePath,
  paramName = 'with',
}: Options) => {
  const location = useLocation()
  const history = useHistory()
  const openDirect = useOpenDirectConversation()
  const handledRef = useRef<string | null>(null)

  useEffect(() => {
    if (isLoading) return

    const params = new URLSearchParams(location.search)
    const targetUid = params.get(paramName)
    if (!targetUid) return
    if (handledRef.current === targetUid) return
    handledRef.current = targetUid

    let cancelled = false
    ;(async () => {
      try {
        const conv = await openDirect(targetUid, conversations)
        if (!cancelled) onOpen(conv)
      } catch (err) {
        console.error('[useConversationDeepLink] open failed', err)
        handledRef.current = null
      } finally {
        if (!cancelled) history.replace(basePath)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [
    location.search,
    paramName,
    isLoading,
    conversations,
    openDirect,
    onOpen,
    history,
    basePath,
  ])
}

export default useConversationDeepLink
