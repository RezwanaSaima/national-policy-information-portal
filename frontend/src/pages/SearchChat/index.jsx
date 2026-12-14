import { useState, useCallback, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { AppShell } from '@/components/layout'
import { useUIStore } from '@/store'
import { useChat } from '@/hooks/useChat'
import { ChatHeader } from './components/ChatHeader'
import { MessageList } from './components/MessageList'
import { ChatInput } from './components/ChatInput'
import { SourceSidebar } from './components/SourceSidebar'

export default function SearchChat() {
  const { language } = useUIStore()
  const { turns, ask, reset, isLoading } = useChat()
  const location = useLocation()

  const [selectedMinistry, setSelectedMinistry] = useState(
    location.state?.selectedMinistry ?? 'all'
  )
  const [selectedCategory, setSelectedCategory] = useState('all')

  // If navigated here via ministry detail's Q&A shortcut, apply the pre-selected ministry.
  // Also support prefillQuestion (ask immediately on mount).
  useEffect(() => {
    const { selectedMinistry: sm, prefillQuestion: pq } = location.state ?? {}
    if (sm) setSelectedMinistry(sm)
    if (pq && sm) {
      ask(pq, { language, ministry: sm, category: 'all' })
    }
    // Run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // { turnId: number|null, sourceIndex: number|null }
  const [citationState, setCitationState] = useState({ turnId: null, sourceIndex: null })

  const handleCitationClick = useCallback((turnId, sourceIndex) => {
    setCitationState(prev =>
      // Toggle off if clicking the same source
      prev.turnId === turnId && prev.sourceIndex === sourceIndex
        ? { turnId: null, sourceIndex: null }
        : { turnId, sourceIndex },
    )
  }, [])

  const handleSubmit = useCallback((question) => {
    setCitationState({ turnId: null, sourceIndex: null })
    ask(question, { language, ministry: selectedMinistry, category: selectedCategory })
  }, [ask, language, selectedMinistry, selectedCategory])

  const handleFollowUp = useCallback((question) => {
    setCitationState({ turnId: null, sourceIndex: null })
    ask(question, { language, ministry: selectedMinistry, category: selectedCategory })
  }, [ask, language, selectedMinistry, selectedCategory])

  const handleReset = useCallback(() => {
    setCitationState({ turnId: null, sourceIndex: null })
    reset()
  }, [reset])

  return (
    <AppShell
      sourcePanel={
        <SourceSidebar
          turns={turns}
          activeTurnId={citationState.turnId}
          activeSourceIndex={citationState.sourceIndex}
        />
      }
    >
      {/*
        Internal layout: ChatHeader (shrink-0) → message scroll (flex-1) → ChatInput (shrink-0)
        h-full fills MainContent's flex-allocated height; overflow-hidden prevents double scroll.
      */}
      <div className="flex flex-col h-full overflow-hidden">

        <ChatHeader
          selectedMinistry={selectedMinistry}
          onMinistryChange={setSelectedMinistry}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onNewConversation={handleReset}
          turnCount={turns.length}
        />

        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <MessageList
            turns={turns}
            onFollowUp={handleFollowUp}
            onSuggest={handleSubmit}
            onCitationClick={handleCitationClick}
            citationState={citationState}
          />
        </div>

        <ChatInput
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />

      </div>
    </AppShell>
  )
}
