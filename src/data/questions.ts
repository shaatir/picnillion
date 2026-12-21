import type { Neighborhood, Question, Rank } from '../types'

export const QUESTIONS: Question[] = [
  {
    id: 1,
    phase: 1,
    kind: 'text',
    prompt: "what's your fav thing about your office?",
    placeholder: 'type one answer',
    timerSec: 25,
  },
  {
    id: 2,
    phase: 1,
    kind: 'text',
    prompt: "what's the hardest part of your job?",
    placeholder: 'type one answer',
    timerSec: 25,
  },
  {
    id: 3,
    phase: 1,
    kind: 'text',
    prompt: "what's your best accomplishment at work?",
    placeholder: 'type one answer',
    timerSec: 25,
  },
  {
    id: 4,
    phase: 2,
    kind: 'map',
    prompt: 'quick! tap your sf neighborhood',
    timerSec: 10,
  },
  {
    id: 5,
    phase: 2,
    kind: 'number',
    prompt: 'how many hungry humans are you keeping alive in the office?',
    placeholder: 'type a number',
    timerSec: 10,
  },
  {
    id: 6,
    phase: 2,
    kind: 'number',
    prompt: 'how many days a week is the office actually packed?',
    placeholder: 'type a number',
    timerSec: 10,
  },
  {
    id: 7,
    phase: 2,
    kind: 'text',
    prompt: "what's your fav meal to order to the office?",
    placeholder: 'type one answer',
    timerSec: 10,
  },
  {
    id: 8,
    phase: 2,
    kind: 'choice',
    prompt: 'be honest — how much do you enjoy chasing food vendors & late drivers?',
    chips: ['love it', 'tolerate it', 'rather eat a dry salad', 'make it stop'],
    timerSec: 10,
  },
  {
    id: 9,
    phase: 3,
    kind: 'text',
    prompt: "last one: if your ceo gave you a surprise friday off and $500 to treat yourself, what's the first thing you'd do?",
    placeholder: 'type one answer',
    timerSec: null,
  },
]

export const RANKS: Rank[] = [
  { min: 760, max: 900, name: 'One in a Basket', title: 'The 11:02 AM Miracle Worker' },
  { min: 620, max: 759, name: 'Golden Blanket', title: 'Logistics Legend' },
  { min: 480, max: 619, name: 'Top Basket', title: 'Chief Vibe & Carb Officer' },
  { min: 340, max: 479, name: 'Warm Sourdough', title: 'Calm Under Catering Fire' },
  { min: 200, max: 339, name: 'Classic Spread', title: 'Master of the Backup Plan' },
  { min: 0, max: 199, name: 'Desk Salad Survivor', title: 'Needs That Friday Off ASAP' },
]

export const NEIGHBORHOODS: Neighborhood[] = [
  'soma',
  'fidi',
  'mission bay',
  'jackson sq',
  'dogpatch',
  'south sf',
  'other sf',
]

export const TIER_META = {
  miss: { points: 0, dish: 'empty napkin', label: 'empty napkin', emoji: '🧻' },
  common: { points: 10, dish: 'sad desk salad', label: 'sad desk salad', emoji: '🥗' },
  trap: { points: 15, dish: 'overpriced artisanal toast', label: 'too clever', emoji: '🍞' },
  solid: { points: 30, dish: 'warm sourdough roll', label: 'warm sourdough', emoji: '🥖' },
  rare: { points: 60, dish: 'mission burrito', label: 'mission burrito', emoji: '🌯' },
  deep: { points: 85, dish: 'ramen bowl', label: 'ramen bowl', emoji: '🍜' },
  golden: { points: 100, dish: 'golden picnic box', label: 'golden picnic box', emoji: '🧺' },
} as const

export const TIER_ORDER: Array<keyof typeof TIER_META> = [
  'golden',
  'deep',
  'rare',
  'solid',
  'trap',
  'common',
  'miss',
]
