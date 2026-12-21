import { useEffect, useMemo, useState } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { QUESTIONS } from './data/questions'
import { Landing } from './components/Landing'
import { QuestionScreen } from './components/QuestionScreen'
import { RarityReveal } from './components/RarityReveal'
import { SpeedIntro } from './components/SpeedIntro'
import { Results } from './components/Results'
import { Basket } from './components/Basket'
import { PicnicBackdrop } from './components/PicnicBackdrop'
import { scoreQuestion, tierForPoints } from './lib/scoring'
import { playDropSound } from './lib/sound'
import { clearGame, loadGame, saveGame } from './lib/storage'
import type { PackedAnswer, Screen } from './types'

export default function App() {
  const saved = useMemo(() => loadGame(), [])
  const reduceMotion = useReducedMotion() ?? false
  const [screen, setScreen] = useState<Screen>(saved?.screen ?? 'landing')
  const [questionIndex, setQuestionIndex] = useState(saved?.questionIndex ?? 0)
  const [answers, setAnswers] = useState<PackedAnswer[]>(saved?.answers ?? [])
  const [muted, setMuted] = useState(saved?.muted ?? false)
  const [reveal, setReveal] = useState<PackedAnswer | null>(
    saved?.screen === 'reveal' ? (saved.answers[saved.answers.length - 1] ?? null) : null,
  )
  const [squash, setSquash] = useState(false)
  const [shaking, setShaking] = useState(false)

  const question = QUESTIONS[questionIndex]

  useEffect(() => {
    saveGame({ screen, questionIndex, answers, muted })
  }, [screen, questionIndex, answers, muted])

  function startGame() {
    clearGame()
    setAnswers([])
    setQuestionIndex(0)
    setReveal(null)
    setScreen('question')
  }

  function finishReveal() {
    if (!reveal) return
    const packed = reveal
    setReveal(null)
    if (packed.questionId === 3) {
      setScreen('speed')
      setQuestionIndex(3)
      return
    }
    if (packed.questionId === 9) {
      setShaking(true)
      window.setTimeout(() => {
        setShaking(false)
        setScreen('results')
      }, reduceMotion ? 0 : 500)
      return
    }
    setQuestionIndex(packed.questionId)
    setScreen('question')
  }

  function handleSubmit(value: string, secondsLeft: number | null, timedOut: boolean) {
    if (!question || reveal) return
    const points = scoreQuestion(question.id, value, secondsLeft, timedOut)
    const packed: PackedAnswer = {
      questionId: question.id,
      value: value.trim(),
      points,
      tier: tierForPoints(points),
      secondsLeft,
    }
    const nextAnswers = [...answers.filter((answer) => answer.questionId !== question.id), packed]
    setAnswers(nextAnswers)
    setReveal(packed)
    setScreen('reveal')
    setSquash(true)
    playDropSound(muted, packed.tier === 'golden')
    if (packed.points === 100 && !reduceMotion) {
      confetti({
        particleCount: 42,
        spread: 46,
        startVelocity: 24,
        ticks: 80,
        gravity: 1.15,
        scalar: 0.75,
        origin: { x: 0.5, y: 0.72 },
        zIndex: 1,
        colors: ['#E5A024', '#F74C25', '#2D7A4F', '#F7F6F2'],
      })
    }
    window.setTimeout(() => setSquash(false), reduceMotion ? 0 : 280)
  }

  const screenKey =
    screen === 'question' ? `question-${question?.id ?? 0}` : screen === 'reveal' ? `reveal-${reveal?.questionId ?? 0}` : screen

  return (
    <div className="app-frame">
      <div className="scanlines" aria-hidden="true" />
      {screen !== 'reveal' && <PicnicBackdrop />}
      <div className={`app-shell ${screen === 'reveal' ? 'is-reveal' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={screenKey}
            className="flex flex-1 flex-col"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
          >
            {screen === 'landing' && <Landing onStart={startGame} />}

            {screen === 'speed' && <SpeedIntro onContinue={() => setScreen('question')} />}

            {screen === 'question' && question && (
              <div className="question-stage">
                <QuestionScreen
                  key={question.id}
                  question={question}
                  muted={muted}
                  onToggleMute={() => setMuted((value) => !value)}
                  onSubmit={handleSubmit}
                />
                <div className="question-basket-dock">
                  <Basket packed={answers} squash={squash} shaking={shaking} />
                </div>
              </div>
            )}

            {screen === 'reveal' && reveal && (
              <div className="question-stage">
                <RarityReveal
                  answer={reveal}
                  packed={answers}
                  reduceMotion={reduceMotion}
                  onContinue={finishReveal}
                />
              </div>
            )}

            {screen === 'results' && (
              <Results
                answers={answers}
                onPlayAgain={() => {
                  clearGame()
                  setAnswers([])
                  setQuestionIndex(0)
                  setReveal(null)
                  setScreen('landing')
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
