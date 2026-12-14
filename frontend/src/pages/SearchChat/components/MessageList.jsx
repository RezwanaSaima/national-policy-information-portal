import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { UserMessage } from './UserMessage'
import { GovernmentAnswer } from './GovernmentAnswer'
import { EmptyState } from './EmptyState'

export function MessageList({ turns, onFollowUp, onSuggest, onCitationClick, citationState }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    if (!turns.length) return
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns.length, turns[turns.length - 1]?.isLoading])

  if (!turns.length) {
    return <EmptyState onSuggest={onSuggest} />
  }

  return (
    <div className="px-4 lg:px-6 py-6 space-y-5">
      <AnimatePresence initial={false}>
        {turns.map((turn, i) => {
          const isActiveTurn     = citationState?.turnId === turn.id
          const activeSourceIndex = isActiveTurn ? citationState.sourceIndex : null

          return (
            <motion.div
              key={turn.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              <UserMessage turn={turn} number={i + 1} />
              <GovernmentAnswer
                turn={turn}
                onFollowUp={onFollowUp}
                onCitationClick={(sourceIndex) => onCitationClick?.(turn.id, sourceIndex)}
                activeSourceIndex={activeSourceIndex}
              />
            </motion.div>
          )
        })}
      </AnimatePresence>
      <div ref={bottomRef} style={{ height: 1 }} aria-hidden="true" />
    </div>
  )
}
