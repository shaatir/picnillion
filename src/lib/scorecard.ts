import type { MealScope, ScorecardInput, ScorecardResult, Vendor } from '../types'

export const MEAL_SCOPE_OPTIONS: { value: MealScope; label: string }[] = [
  { value: 'lunch', label: 'Lunch only' },
  { value: 'lunch_dinner', label: 'Lunch & Dinner' },
  { value: 'all_three', label: 'Breakfast, Lunch & Dinner' },
  { value: 'none', label: "We don't subsidize so we don't order" },
  { value: 'complicated', label: "It's complicated" },
]

export const VENDOR_OPTIONS: { value: Vendor; label: string }[] = [
  { value: 'catering', label: 'SF Drop-Off Catering (ZeroCater/buffets)' },
  { value: 'platform', label: 'Group Platform w/ Fees (Sharebite/ezCater)' },
  { value: 'ondemand', label: 'On-Demand Apps (DoorDash/Uber Eats)' },
]

const MEAL_RATES: Record<
  Exclude<MealScope, 'none' | 'complicated'>,
  { cateringBase: number; picnicAvg: number; mealsPerDay: number }
> = {
  lunch: { cateringBase: 28, picnicAvg: 16, mealsPerDay: 1 },
  lunch_dinner: { cateringBase: 58, picnicAvg: 34, mealsPerDay: 2 },
  all_three: { cateringBase: 74, picnicAvg: 44, mealsPerDay: 3 },
}

const VENDOR_MULTIPLIER: Record<Vendor, number> = {
  catering: 1.2,
  platform: 0.86,
  ondemand: 0.85,
}

export const SCORECARD_DEFAULTS = {
  employees: 50,
  days: 3,
  mealScope: 'lunch' as MealScope,
  vendor: 'catering' as Vendor,
}

export function clampEmployees(value: number): number {
  if (!Number.isFinite(value)) return SCORECARD_DEFAULTS.employees
  return Math.min(2000, Math.max(10, Math.round(value)))
}

export function clampDays(value: number): number {
  if (!Number.isFinite(value)) return SCORECARD_DEFAULTS.days
  return Math.min(7, Math.max(1, Math.round(value)))
}

export function employeesFromQ5(answer: string | undefined): number {
  if (!answer) return SCORECARD_DEFAULTS.employees
  if (answer === '250+') return 250
  const parsed = Number(answer)
  return clampEmployees(parsed)
}

export function daysFromQ6(answer: string | undefined): number {
  if (!answer) return SCORECARD_DEFAULTS.days
  return clampDays(Number(answer))
}

export function calculateScorecard(input: ScorecardInput): ScorecardResult {
  const employees = clampEmployees(input.employees)
  const days = clampDays(input.days)
  const weeksPerMonth = 4.33
  const workdaysPerMonth = days * weeksPerMonth
  const vendorMultiplier = VENDOR_MULTIPLIER[input.vendor]

  if (input.mealScope === 'none') {
    const activeBuyers = Math.round(employees * 0.6)
    const monthlyFeeBurn = activeBuyers * workdaysPerMonth * 6.5
    return {
      currentMonthly: monthlyFeeBurn,
      picnicMonthly: 0,
      annualSavings: monthlyFeeBurn * 12,
      hoursSavedMo: Math.round(days * 1.5),
      caseId: 'B',
    }
  }

  if (input.mealScope === 'complicated') {
    const companyMo = employees * (workdaysPerMonth * 0.4) * (28 * vendorMultiplier)
    const picnicCoMo = employees * (workdaysPerMonth * 0.4) * 16
    const empFeeMo = Math.round(employees * 0.6) * (workdaysPerMonth * 0.6) * 6.5
    return {
      currentMonthly: companyMo + empFeeMo,
      picnicMonthly: picnicCoMo,
      annualSavings: (Math.max(0, companyMo - picnicCoMo) + empFeeMo) * 12,
      hoursSavedMo: Math.round(days * 2),
      caseId: 'C',
    }
  }

  const rates = MEAL_RATES[input.mealScope]
  const currentMonthly = employees * workdaysPerMonth * (rates.cateringBase * vendorMultiplier)
  const picnicMonthly = employees * workdaysPerMonth * rates.picnicAvg
  return {
    currentMonthly,
    picnicMonthly,
    annualSavings: Math.max(0, currentMonthly - picnicMonthly) * 12,
    hoursSavedMo: Math.round(days * 2.5 * rates.mealsPerDay),
    caseId: 'A',
  }
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.round(value))
}

export function mealScopeLabel(value: MealScope): string {
  return MEAL_SCOPE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export function vendorLabel(value: Vendor): string {
  return VENDOR_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export function savingsBrief(input: ScorecardInput): string[] {
  const employees = clampEmployees(input.employees)
  const days = clampDays(input.days)
  const setup = input.mealScope === 'none' ? 'not used' : vendorLabel(input.vendor)
  const lines = [
    `${employees} employees, ${days} day${days === 1 ? '' : 's'} a week, ${mealScopeLabel(input.mealScope)}.`,
    `current setup: ${setup}.`,
    'a work month is counted as 4.33 weeks.',
  ]

  if (input.mealScope === 'none') {
    lines.push('about 60% of employees still pay delivery fees, estimated at $6.50 per buyer per workday.')
    lines.push('this sheet treats Picnic monthly cost as $0 because the office is not ordering.')
    lines.push(`hours saved are ${days} days times 1.5 hours.`)
    return lines
  }

  if (input.mealScope === 'complicated') {
    const multiplier = VENDOR_MULTIPLIER[input.vendor]
    lines.push(`the company covers lunch on about 40% of workdays, at $28 times the ${multiplier} setup rate.`)
    lines.push('employees cover delivery fees on the rest, estimated at $6.50 for about 60% of people.')
    lines.push('Picnic replaces the company lunch portion at $16 per person.')
    lines.push(`hours saved are ${days} days times 2 hours.`)
    return lines
  }

  const rates = MEAL_RATES[input.mealScope]
  const multiplier = VENDOR_MULTIPLIER[input.vendor]
  lines.push(
    `current cost uses $${rates.cateringBase} per person per day, times the ${multiplier} rate for this setup.`,
  )
  lines.push(`Picnic uses $${rates.picnicAvg} per person per day for the same meal scope.`)
  lines.push('annual savings are the monthly gap times 12.')
  lines.push(`hours saved are ${days} days times 2.5 hours times ${rates.mealsPerDay} meal${rates.mealsPerDay === 1 ? '' : 's'}.`)
  return lines
}
