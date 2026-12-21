import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import { TIER_META } from '../data/questions'
import { cloudMarkup, grassTuftMarkup, sunMarkup, treeMarkup } from '../lib/pixelArt'
import type { PackedAnswer, Tier } from '../types'
import { Basket } from './Basket'
import { DishArt } from './DishArt'

type Props = {
  answer: PackedAnswer
  packed: PackedAnswer[]
  reduceMotion: boolean
  onContinue: () => void
}

const STOPS: Array<{ tier: Tier; short: string; sky: string; grass: string; hill: string }> = [
  { tier: 'miss', short: 'napkin', sky: '#7ec8ff', grass: '#6fbf55', hill: '#4e9a45' },
  { tier: 'common', short: 'salad', sky: '#67b4ff', grass: '#5eae4a', hill: '#3f8a3c' },
  { tier: 'trap', short: 'toast', sky: '#ffd27a', grass: '#8fbf4e', hill: '#6a9a38' },
  { tier: 'solid', short: 'roll', sky: '#ffb15c', grass: '#7eaa42', hill: '#5c8434' },
  { tier: 'rare', short: 'burrito', sky: '#ff8d52', grass: '#5d8a3c', hill: '#3f6a30' },
  { tier: 'deep', short: 'ramen', sky: '#4a5aa8', grass: '#2f5c3a', hill: '#234830' },
  { tier: 'golden', short: 'golden', sky: '#1b1848', grass: '#1e3a2c', hill: '#163024' },
]

const SLIDE_MS: Record<Tier, number> = {
  miss: 900,
  common: 1200,
  trap: 1450,
  solid: 1700,
  rare: 2000,
  deep: 2300,
  golden: 2600,
}

const ZONE = 280
const START = 150

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)]
}

function mix(from: string, to: string, amount: number): string {
  const a = hexToRgb(from)
  const b = hexToRgb(to)
  const channel = (index: number) => Math.round(a[index] + (b[index] - a[index]) * amount)
  return `rgb(${channel(0)} ${channel(1)} ${channel(2)})`
}

function stopIndex(tier: Tier): number {
  const index = STOPS.findIndex((item) => item.tier === tier)
  return index < 0 ? 0 : index
}

export function RarityReveal({ answer, packed, reduceMotion, onContinue }: Props) {
  const meta = TIER_META[answer.tier]
  const target = stopIndex(answer.tier)
  const travel = useMotionValue(reduceMotion ? target : 0)
  const [landed, setLanded] = useState(reduceMotion)
  const [viewW, setViewW] = useState(390)
  const [zone, setZone] = useState(reduceMotion ? target : 0)
  const [bounce, setBounce] = useState(false)
  const [sparks, setSparks] = useState<Array<{ id: number; x: number; y: number }>>([])
  const continueRef = useRef(onContinue)
  const rootRef = useRef<HTMLDivElement>(null)
  const sparkId = useRef(0)

  const basketX = useTransform(travel, (value) => START + value * ZONE)
  const cameraX = useTransform(basketX, (value) => Math.max(0, value - viewW * 0.46))
  const skyX = useTransform(cameraX, (value) => value * -0.16)
  const hillX = useTransform(cameraX, (value) => value * -0.38)
  const treeX = useTransform(cameraX, (value) => value * -0.62)
  const groundX = useTransform(cameraX, (value) => value * -1)
  const grassX = useTransform(cameraX, (value) => value * -1.22)
  const worldWidth = START + (STOPS.length - 1) * ZONE + 220

  const trees = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => ({
        id: index,
        left: 40 + index * 150,
        kind: index > 10 ? 'lantern' : index % 2 === 0 ? 'oak' : 'pine',
        scale: index > 9 ? 1.15 : 1,
      })),
    [],
  )

  useEffect(() => {
    continueRef.current = onContinue
  }, [onContinue])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const update = () => setViewW(node.clientWidth || 390)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useMotionValueEvent(travel, 'change', (value) => {
    setZone(value)
  })

  useEffect(() => {
    if (reduceMotion) {
      travel.set(target)
      return
    }
    const controls = animate(travel, target, {
      duration: SLIDE_MS[answer.tier] / 1000,
      ease: [0.42, 0.08, 0.18, 1],
      onComplete: () => setLanded(true),
    })
    return () => controls.stop()
  }, [answer.tier, reduceMotion, target, travel])

  useEffect(() => {
    if (!landed) return
    const timer = window.setTimeout(() => continueRef.current(), 1500)
    return () => window.clearTimeout(timer)
  }, [landed])

  const zoneIndex = Math.min(STOPS.length - 2, Math.floor(zone))
  const blend = Math.min(1, Math.max(0, zone - zoneIndex))
  const sky = mix(STOPS[zoneIndex].sky, STOPS[zoneIndex + 1].sky, blend)
  const grass = mix(STOPS[zoneIndex].grass, STOPS[zoneIndex + 1].grass, blend)
  const hill = mix(STOPS[zoneIndex].hill, STOPS[zoneIndex + 1].hill, blend)
  const night = zone > 4.2

  function react(clientX: number, clientY: number) {
    const node = rootRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    setBounce(true)
    window.setTimeout(() => setBounce(false), 280)
    if (reduceMotion) return
    const next = Array.from({ length: 6 }, () => {
      sparkId.current += 1
      return {
        id: sparkId.current,
        x: clientX - rect.left + (Math.random() * 24 - 12),
        y: clientY - rect.top + (Math.random() * 18 - 9),
      }
    })
    setSparks((current) => [...current.slice(-12), ...next])
    window.setTimeout(() => {
      setSparks((current) => current.filter((spark) => !next.some((item) => item.id === spark.id)))
    }, 700)
  }

  return (
    <div
      ref={rootRef}
      className={`journey ${landed ? 'is-landed' : 'is-sliding'} ${night ? 'is-night' : ''}`}
      data-reveal={landed ? 'landed' : 'sliding'}
      style={{ ['--sky' as string]: sky, ['--grass' as string]: grass, ['--hill' as string]: hill }}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest('button')) return
        react(event.clientX, event.clientY)
      }}
    >
      <div className="journey-sky" />
      <motion.div className="journey-layer journey-sun" style={{ x: skyX }}>
        <svg viewBox="0 0 12 8" shapeRendering="crispEdges" dangerouslySetInnerHTML={{ __html: sunMarkup() }} />
      </motion.div>
      <motion.div className="journey-layer journey-clouds" style={{ x: skyX }}>
        <span className="drift-cloud cloud-one">
          <svg viewBox="0 0 14 5" shapeRendering="crispEdges" dangerouslySetInnerHTML={{ __html: cloudMarkup() }} />
        </span>
        <span className="drift-cloud cloud-two">
          <svg viewBox="0 0 14 5" shapeRendering="crispEdges" dangerouslySetInnerHTML={{ __html: cloudMarkup() }} />
        </span>
        <span className="drift-cloud cloud-three">
          <svg viewBox="0 0 14 5" shapeRendering="crispEdges" dangerouslySetInnerHTML={{ __html: cloudMarkup() }} />
        </span>
      </motion.div>
      <motion.div className="journey-layer journey-hills" style={{ x: hillX, width: worldWidth }}>
        <div className="hill-band" />
      </motion.div>
      <motion.div className="journey-layer journey-trees" style={{ x: treeX, width: worldWidth }}>
        {trees.map((tree) => (
          <span
            key={tree.id}
            className="journey-tree"
            style={{ left: tree.left, transform: `scale(${tree.scale})` }}
            dangerouslySetInnerHTML={{
              __html: `<svg viewBox="0 0 12 9" shape-rendering="crispEdges">${treeMarkup(tree.kind as 'oak' | 'pine' | 'lantern')}</svg>`,
            }}
          />
        ))}
      </motion.div>
      <motion.div className="journey-layer journey-ground" style={{ x: groundX, width: worldWidth }}>
        <div className="ground-grass" />
        <div className="ground-blanket" />
        {STOPS.map((item, index) => (
          <div
            key={item.tier}
            className={`journey-sign ${landed && item.tier === answer.tier ? 'is-landed' : ''}`}
            style={{ left: START + index * ZONE }}
          >
            <span className="sign-post" />
            <span className="sign-board">
              <span>{item.short}</span>
              <span>{TIER_META[item.tier].points}</span>
            </span>
          </div>
        ))}
        <motion.div className="journey-basket" style={{ x: basketX }}>
          <Basket packed={packed} squash={landed || bounce} steam={landed && answer.points >= 60} />
        </motion.div>
      </motion.div>
      <motion.div className="journey-layer journey-foreground" style={{ x: grassX, width: worldWidth * 1.2 }}>
        {Array.from({ length: 18 }, (_, index) => (
          <span
            key={index}
            className="grass-tuft"
            style={{ left: index * 70 }}
            dangerouslySetInnerHTML={{
              __html: `<svg viewBox="0 0 8 4" shape-rendering="crispEdges">${grassTuftMarkup()}</svg>`,
            }}
          />
        ))}
      </motion.div>

      {sparks.map((spark) => (
        <span key={spark.id} className="tap-spark" style={{ left: spark.x, top: spark.y }} />
      ))}
      {landed && answer.points >= 60 && !reduceMotion && (
        <div className={`celebrate celebrate-${answer.tier}`} aria-hidden="true">
          {Array.from({ length: answer.points >= 100 ? 16 : 8 }, (_, index) => (
            <span key={index} style={{ left: `${8 + index * 6}%`, animationDelay: `${index * 40}ms` }} />
          ))}
        </div>
      )}

      <div className="journey-hud">
        <p className="journey-kicker">how far does it go?</p>
        <p className="journey-answer">your answer: {answer.value || 'no answer'}</p>
        <div className="journey-ticks" aria-hidden="true">
          {STOPS.map((item, index) => (
            <span key={item.tier} className={zone + 0.15 >= index ? 'is-on' : ''} />
          ))}
        </div>
      </div>

      <div className={`journey-result ${landed ? 'is-visible' : ''}`} aria-live="polite">
        {landed ? (
          <motion.div
            initial={reduceMotion ? false : { scale: 0.7, y: 16, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 18 }}
          >
            <div className="journey-level">
              <DishArt tier={answer.tier} size={42} />
              <p>{meta.label}</p>
            </div>
            <p className="journey-points">+{answer.points} pts</p>
          </motion.div>
        ) : (
          <p className="journey-wait">the basket is still going…</p>
        )}
      </div>

      <button type="button" className="ghost-btn journey-skip" onClick={onContinue}>
        skip
      </button>
    </div>
  )
}
