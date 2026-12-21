import { useMemo, useState } from 'react'
import { estimatedTopPercent, rankForScore, totalScore } from '../lib/scoring'
import { LIVE_URL, buildShareCard, copyText, whatsappShareUrl } from '../lib/share'
import type { PackedAnswer } from '../types'
import { Basket } from './Basket'
import { DishArt } from './DishArt'
import { Scorecard } from './Scorecard'
import { SpecialInvite } from './SpecialInvite'

export function Results({ answers, onPlayAgain }: { answers: PackedAnswer[]; onPlayAgain: () => void }) {
  const score = totalScore(answers)
  const rank = rankForScore(score)
  const [copied, setCopied] = useState(false)
  const shareCard = useMemo(() => buildShareCard(answers, score, LIVE_URL), [answers, score])
  const whatsappHref = whatsappShareUrl(shareCard)

  return (
    <div className="flex flex-1 flex-col pb-4">
      <p className="end-scroll-hint">scroll to bottom for your special invite</p>

      <section className="panel mt-3 px-4 py-5 text-center">
        <div className="flex justify-center">
          <Basket packed={answers} squash={false} steam size="lg" />
        </div>
        <p className="kicker mt-3">{rank.name}</p>
        <h2 className="pixel-title mt-3 text-[28px] tabular">{score}</h2>
        <p className="mt-2 text-[16px] text-[var(--body)]">out of 900 · top {estimatedTopPercent(score)}% in sf</p>
        <p className="mt-2 text-[18px]">{rank.title}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1">
          {answers.map((answer) => (
            <DishArt key={answer.questionId} tier={answer.tier} size={28} />
          ))}
        </div>
      </section>

      <section className="panel mt-4 px-4 py-4">
        <p className="kicker">whatsapp invite</p>
        <p className="mt-2 whitespace-pre-wrap text-[16px] leading-6 text-[var(--body)]">{shareCard}</p>
        <button
          type="button"
          className="primary-btn mt-3"
          onClick={async () => {
            const ok = await copyText(shareCard)
            setCopied(ok)
          }}
        >
          {copied ? 'invite copied' : 'copy invite'}
        </button>
        <a
          className="ghost-btn mt-2 inline-flex items-center justify-center no-underline"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          share on whatsapp
        </a>
      </section>

      <Scorecard answers={answers} />

      <SpecialInvite />

      <button type="button" className="ghost-btn mt-4" onClick={onPlayAgain}>
        pack another basket
      </button>
    </div>
  )
}
