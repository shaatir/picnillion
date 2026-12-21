import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateScorecard, employeesFromQ5, savingsBrief } from './scorecard.ts'

test('case A lunch catering matches the brief formula', () => {
  const result = calculateScorecard({
    employees: 50,
    days: 3,
    mealScope: 'lunch',
    vendor: 'catering',
  })
  const workdays = 3 * 4.33
  const current = 50 * workdays * (28 * 1.2)
  const picnic = 50 * workdays * 16
  assert.equal(result.currentMonthly, current)
  assert.equal(result.picnicMonthly, picnic)
  assert.equal(result.annualSavings, Math.max(0, current - picnic) * 12)
  assert.equal(result.hoursSavedMo, Math.round(3 * 2.5 * 1))
})

test('case B and C match the brief formulas', () => {
  const none = calculateScorecard({
    employees: 50,
    days: 3,
    mealScope: 'none',
    vendor: 'catering',
  })
  const workdays = 3 * 4.33
  const feeBurn = Math.round(50 * 0.6) * workdays * 6.5
  assert.equal(none.annualSavings, feeBurn * 12)
  assert.equal(none.hoursSavedMo, Math.round(3 * 1.5))

  const hybrid = calculateScorecard({
    employees: 50,
    days: 3,
    mealScope: 'complicated',
    vendor: 'platform',
  })
  const companyMo = 50 * (workdays * 0.4) * (28 * 0.86)
  const picnicCoMo = 50 * (workdays * 0.4) * 16
  const empFeeMo = Math.round(50 * 0.6) * (workdays * 0.6) * 6.5
  assert.equal(hybrid.annualSavings, (Math.max(0, companyMo - picnicCoMo) + empFeeMo) * 12)
  assert.equal(hybrid.hoursSavedMo, Math.round(3 * 2))
})

test('q5 prefills employees and 250+ maps to 250', () => {
  assert.equal(employeesFromQ5('75'), 75)
  assert.equal(employeesFromQ5('250+'), 250)
  assert.equal(employeesFromQ5(undefined), 50)
})

test('savings brief names the edited assumptions and Picnic rates', () => {
  const brief = savingsBrief({
    employees: 80,
    days: 5,
    mealScope: 'lunch_dinner',
    vendor: 'platform',
  })
  assert.match(brief.join('\n'), /80 employees, 5 days a week, Lunch & Dinner/)
  assert.match(brief.join('\n'), /\$58 per person per day, times the 0.86 rate/)
  assert.match(brief.join('\n'), /Picnic uses \$34 per person per day/)
})
