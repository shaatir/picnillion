import { useEffect, useMemo, useRef, useState } from 'react'
import type { Neighborhood, Question } from '../types'
import { NeighborhoodMap } from './NeighborhoodMap'

type Props = {
  question: Question
  muted: boolean
  onToggleMute: () => void
  onSubmit: (value: string, secondsLeft: number | null, timedOut: boolean) => void
}

const READ_SECONDS = 2

export function QuestionScreen({ question, muted, onToggleMute, onSubmit }: Props) {
  const [draft, setDraft] = useState('')
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<Neighborhood | null>(null)
  const [readingLeft, setReadingLeft] = useState(READ_SECONDS)
  const [secondsLeft, setSecondsLeft] = useState(question.timerSec ?? 0)
  const draftRef = useRef('')
  const submittedRef = useRef(false)
  const pendingNeighborhoodRef = useRef(false)
  const onSubmitRef = useRef(onSubmit)
  const reading = readingLeft > 0
  const total = question.timerSec ?? 0

  useEffect(() => {
    onSubmitRef.current = onSubmit
  }, [onSubmit])

  useEffect(() => {
    const started = Date.now()
    const timer = window.setInterval(() => {
      const left = Math.max(0, READ_SECONDS - (Date.now() - started) / 1000)
      setReadingLeft(left)
      if (left <= 0) window.clearInterval(timer)
    }, 100)
    return () => window.clearInterval(timer)
  }, [question.id])

  useEffect(() => {
    if (reading || question.timerSec === null) return
    const started = Date.now()
    const timer = window.setInterval(() => {
      const elapsed = (Date.now() - started) / 1000
      const left = Math.max(0, question.timerSec! - elapsed)
      setSecondsLeft(left)
      if (left <= 0 && !submittedRef.current && !pendingNeighborhoodRef.current) {
        submittedRef.current = true
        window.clearInterval(timer)
        onSubmitRef.current(draftRef.current, 0, true)
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [question.id, question.timerSec, reading])

  const progress = useMemo(() => {
    if (!total) return 0
    return Math.max(0, Math.min(1, secondsLeft / total))
  }, [secondsLeft, total])

  function submit(value: string, secondsAtAnswer = secondsLeft) {
    const trimmed = value.trim()
    if (!trimmed || submittedRef.current || reading) return
    submittedRef.current = true
    onSubmit(trimmed, question.timerSec === null ? null : secondsAtAnswer, false)
  }

  function chooseNeighborhood(neighborhood: Neighborhood) {
    if (submittedRef.current || pendingNeighborhoodRef.current || reading) return
    const secondsAtAnswer = secondsLeft
    pendingNeighborhoodRef.current = true
    setSelectedNeighborhood(neighborhood)
    window.setTimeout(() => submit(neighborhood, secondsAtAnswer), 650)
  }

  const typed = question.kind === 'text' || question.kind === 'number'

  return (
    <div className="flex flex-col">
      <div className="question-meta mb-3 flex items-center justify-between text-[15px]">
        <span>
          question {question.id} of 9 · phase {question.phase}
        </span>
        <button type="button" className="mute-btn" onClick={onToggleMute}>
          {muted ? 'off' : 'on'}
        </button>
      </div>

      <div className="progress-pips mb-3" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={index < question.id ? 'is-on' : ''} />
        ))}
      </div>

      {reading ? (
        <div className="mb-3">
          <div className="question-meta mb-1 flex items-center justify-between text-[16px]">
            <span className="text-[var(--body)]">read the prompt</span>
            <span className="tabular text-[var(--gold)]">{Math.ceil(readingLeft)}</span>
          </div>
          <div className="meter">
            <span style={{ width: `${(readingLeft / READ_SECONDS) * 100}%` }} />
          </div>
        </div>
      ) : (
        question.timerSec !== null && (
          <div className="mb-3">
            <div className="question-meta mb-1 flex items-center justify-between text-[16px]">
              <span className="text-[var(--body)]">{question.phase === 2 ? 'speed basket' : 'warm-up'}</span>
              <span className="tabular text-[var(--gold)]">{secondsLeft.toFixed(1)}s</span>
            </div>
            <div className="meter">
              <span style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        )
      )}

      <div className="panel question-card relative z-10 px-4 py-4">
        <h2 className="question-title">{question.prompt}</h2>

        {typed && (
          <form
            className="mt-4"
            onSubmit={(event) => {
              event.preventDefault()
              submit(draft)
            }}
          >
            <input
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                draftRef.current = event.target.value
              }}
              placeholder={reading ? 'read first' : question.placeholder}
              className="field"
              autoComplete="off"
              inputMode={question.kind === 'number' ? 'numeric' : 'text'}
              disabled={reading}
            />
            <button className="primary-btn mt-3" type="submit" disabled={reading || !draft.trim()}>
              pack it
            </button>
          </form>
        )}

        {question.kind === 'map' && (
          <div className={reading ? 'pointer-events-none opacity-60' : ''}>
            <NeighborhoodMap selected={selectedNeighborhood} onSelect={chooseNeighborhood} />
          </div>
        )}

        {question.kind === 'choice' && question.chips && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {question.chips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="chip"
                disabled={reading}
                onClick={() => submit(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
