import type { PackedAnswer, Screen } from '../types'

const KEY = 'baskillion-v2'

export type SavedGame = {
  screen: Screen
  questionIndex: number
  answers: PackedAnswer[]
  muted: boolean
}

export function loadGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    return JSON.parse(raw) as SavedGame
  } catch {
    return null
  }
}

export function saveGame(game: SavedGame): void {
  localStorage.setItem(KEY, JSON.stringify(game))
}

export function clearGame(): void {
  localStorage.removeItem(KEY)
  localStorage.removeItem('baskillion-v1')
}
