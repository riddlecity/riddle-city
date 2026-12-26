// components/ManualAnswerForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface ManualAnswerFormProps {
  riddleId: string
  groupId: string
  isLastRiddle: boolean
}

export default function ManualAnswerForm({ 
  riddleId, 
  groupId, 
  isLastRiddle 
}: ManualAnswerFormProps) {
  const [answer, setAnswer] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [isCorrect, setIsCorrect] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!answer.trim()) {
      setError('Please enter an answer')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      // Always defer to the server for the correct/incorrect decision (it's
      // the single source of truth for answer-normalization rules, e.g. the
      // "." <-> "" equivalence) - checking locally first with duplicated
      // logic risked disagreeing with the server and briefly showing
      // "Incorrect answer" right before a correct submission advanced the
      // group anyway.
      const response = await fetch('/api/submit-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAnswer: answer.trim(),
          currentRiddleId: riddleId,
          isManualAnswer: true
        }),
      })

      const data = await response.json()

      // 🚨 NEW: Handle riddle mismatch - auto redirect
      if (response.status === 409 && data.error === 'RIDDLE_MISMATCH') {
        setError('Redirecting to correct riddle...')
        // Redirect to the correct riddle page
        router.push(`/riddle/${data.correctRiddleId}`)
        return
      }

      if (response.ok) {
        if (data.correct) {
          setIsCorrect(true)
          setError('')
          
          // Trigger manual sync for all group members
          window.dispatchEvent(new Event('riddleSyncTrigger'));
          
          // Wait a moment to show success, then redirect
          setTimeout(() => {
            if (data.completed) {
              // Use the group ID directly, not track ID
              router.push(`/adventure-complete/${groupId}`)
            } else if (data.nextRiddleId) {
              router.push(`/riddle/${data.nextRiddleId}`)
            }
          }, 1500)
        } else {
          setError('Incorrect answer. Try again!')
          setAnswer('') // Clear the input for retry
        }
      } else {
        setError(data.message || data.error || 'Something went wrong. Please try again.')
      }
    } catch (error) {
      console.error('Submit answer error:', error)
      setError('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isCorrect) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-green-600/20 border border-green-500/50 rounded-xl p-6 text-center">
          <div className="text-4xl mb-3">🎉</div>
          <h3 className="text-xl font-bold text-green-300 mb-2">Correct!</h3>
          <p className="text-green-200 text-sm">
            {isLastRiddle ? 'Adventure complete! Redirecting...' : 'Moving to next riddle...'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-sm mx-auto">
      <div className="flex gap-2">
        <input
          type="text"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Your answer"
          aria-label="Your answer"
          className="flex-1 min-w-0 h-12 px-5 bg-white/10 border border-white/20 rounded-full text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/60 focus:bg-white/15 transition-all"
          disabled={isSubmitting}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
        />
        <button
          type="submit"
          disabled={isSubmitting || !answer.trim()}
          className="shrink-0 h-12 px-5 bg-gradient-to-r from-red-600 to-pink-600 text-white text-sm font-semibold rounded-full shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Checking…' : 'Submit'}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-red-300 text-sm font-medium">{error}</p>
      )}
    </form>
  )
}