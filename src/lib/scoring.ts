import { RANKS, TIER_META } from '../data/questions'
import type { PackedAnswer, Rank, Tier } from '../types'

const Q1_TRAP_WORDS = new Set(['snack', 'snacks', 'coffee', 'coffees', 'dog', 'dogs'])

const COMMON_ANSWERS: Record<number, string[]> = {
  1: [
    'the people',
    'people',
    'my team',
    'the team',
    'coworkers',
    'colleagues',
    'the view',
    'view',
    'free food',
    'lunch',
    'the office',
    'flexibility',
  ],
  2: [
    'the budget',
    'budget',
    'vendors',
    'vendor chaos',
    'last minute changes',
    'keeping everyone happy',
    'time',
    'meetings',
    'the people',
  ],
  3: ['pulled off a huge event', 'saved the lunch rush', 'fixed a crisis quietly', 'made the team feel seen'],
  9: ['sleep', 'sleep in', 'spa day', 'a nap', 'vacation', 'travel', 'napa', 'napa wine trip'],
}

export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function tierForPoints(points: number): Tier {
  if (points >= 100) return 'golden'
  if (points >= 85) return 'deep'
  if (points >= 60) return 'rare'
  if (points >= 30) return 'solid'
  if (points >= 15) return 'trap'
  if (points >= 10) return 'common'
  return 'miss'
}

export function dishEmoji(tier: Tier): string {
  return TIER_META[tier].emoji
}

export function isQ1Trap(value: string): boolean {
  const normalized = normalizeAnswer(value)
  if (!normalized) return false
  const words = normalized.split(' ')
  const filler = new Set(['the', 'a', 'our', 'my', 'free', 'good', 'office', 'and', 'of'])
  const meaningful = words.filter((word) => !filler.has(word))
  return meaningful.length > 0 && meaningful.every((word) => Q1_TRAP_WORDS.has(word))
}

function isCommonAnswer(questionId: number, value: string): boolean {
  const normalized = normalizeAnswer(value)
  const common = COMMON_ANSWERS[questionId] ?? []
  return common.some((answer) => normalized === answer || normalized === `the ${answer}`)
}

function rarityPoints(value: string): number {
  const normalized = normalizeAnswer(value)
  if (!normalized) return 0
  const words = normalized.split(' ')
  const unique = new Set(words).size
  if (normalized.length >= 42 || words.length >= 8) return 100
  if (normalized.length >= 28 || words.length >= 5 || unique >= 5) return 85
  if (words.length >= 3 || normalized.length >= 16) return 60
  if (words.length === 2) return 30
  return 10
}

export function scorePhase1(questionId: number, value: string, timedOut: boolean): number {
  const normalized = normalizeAnswer(value)
  if (!normalized) return timedOut ? 0 : 0
  if (questionId === 1 && isQ1Trap(normalized)) return 15
  if (questionId !== 3 && isCommonAnswer(questionId, normalized)) return 10
  if (questionId === 3) {
    const rarity = rarityPoints(normalized)
    if (rarity >= 85) return 100
    if (rarity >= 30) return 85
    return 60
  }
  if (questionId === 9) {
    const rarity = rarityPoints(normalized)
    return Math.max(30, rarity)
  }
  return rarityPoints(normalized)
}

export function scoreSpeed(secondsLeft: number | null, timedOut: boolean): number {
  if (timedOut || secondsLeft === null || secondsLeft <= 0) return 0
  if (secondsLeft > 7) return 100
  if (secondsLeft >= 5) return 85
  if (secondsLeft >= 3) return 60
  return 30
}

export function scoreQuestion(
  questionId: number,
  value: string,
  secondsLeft: number | null,
  timedOut: boolean,
): number {
  if (questionId >= 4 && questionId <= 8) {
    if (!normalizeAnswer(value)) return 0
    return scoreSpeed(secondsLeft, timedOut)
  }
  return scorePhase1(questionId, value, timedOut)
}

export function commentForAnswer(questionId: number, value: string, tier: Tier): string {
  if (tier === 'miss') return 'the napkin stayed empty. the timer won that round.'
  if (tier === 'trap') return 'too clever. half the office typed that.'
  if (tier === 'common') return 'a safe pick. the desk salad understands.'
  if (tier === 'solid') return 'warm, reliable, very office-manager.'
  if (tier === 'rare') return 'that one packed a real lunch.'
  if (tier === 'deep') return 'rare enough to steam up the basket.'
  if (questionId === 9) return 'you earned every penny of that friday.'
  if (normalizeAnswer(value).split(' ').length >= 6) return 'specific, strange, and golden.'
  return 'golden. the picnic noticed.'
}

export function totalScore(answers: PackedAnswer[]): number {
  return answers.reduce((sum, answer) => sum + answer.points, 0)
}

export function rankForScore(score: number): Rank {
  return RANKS.find((rank) => score >= rank.min && score <= rank.max) ?? RANKS[RANKS.length - 1]
}

export function estimatedTopPercent(score: number): number {
  const clamped = Math.max(0, Math.min(900, score))
  return Math.max(1, Math.round(((900 - clamped) / 900) * 70 + 1))
}

export function dailyGameNumber(date = new Date()): number {
  const start = Date.UTC(2026, 0, 1)
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.max(1, Math.floor((today - start) / 86_400_000) + 1)
}

export function maxPossibleScore(): number {
  return 900
}
