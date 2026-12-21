export type Screen = 'landing' | 'question' | 'speed' | 'reveal' | 'results'

export type Phase = 1 | 2 | 3

export type Tier = 'miss' | 'common' | 'trap' | 'solid' | 'rare' | 'deep' | 'golden'

export type Neighborhood =
  | 'soma'
  | 'fidi'
  | 'mission bay'
  | 'jackson sq'
  | 'dogpatch'
  | 'south sf'
  | 'other sf'

export type QuestionKind = 'text' | 'number' | 'choice' | 'map'

export type Question = {
  id: number
  phase: Phase
  kind: QuestionKind
  prompt: string
  placeholder?: string
  chips?: string[]
  timerSec: number | null
}

export type PackedAnswer = {
  questionId: number
  value: string
  points: number
  tier: Tier
  secondsLeft: number | null
}

export type Rank = {
  min: number
  max: number
  name: string
  title: string
}

export type MealScope = 'lunch' | 'lunch_dinner' | 'all_three' | 'none' | 'complicated'

export type Vendor = 'catering' | 'platform' | 'ondemand'

export type ScorecardInput = {
  employees: number
  days: number
  mealScope: MealScope
  vendor: Vendor
}

export type ScorecardResult = {
  currentMonthly: number
  picnicMonthly: number
  annualSavings: number
  hoursSavedMo: number
  caseId: 'A' | 'B' | 'C'
}
