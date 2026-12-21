import { useMemo, useState } from 'react'
import {
  MEAL_SCOPE_OPTIONS,
  SCORECARD_DEFAULTS,
  VENDOR_OPTIONS,
  calculateScorecard,
  clampDays,
  clampEmployees,
  daysFromQ6,
  employeesFromQ5,
  formatMoney,
} from '../lib/scorecard'
import { downloadBlob } from '../lib/share'
import { renderSavingsPdf } from '../lib/savingsPdf'
import type { MealScope, PackedAnswer, Vendor } from '../types'

function answerFor(answers: PackedAnswer[], id: number): string | undefined {
  return answers.find((answer) => answer.questionId === id)?.value
}

export function Scorecard({ answers }: { answers: PackedAnswer[] }) {
  const [employees, setEmployees] = useState(() => employeesFromQ5(answerFor(answers, 5)))
  const [days, setDays] = useState(() => daysFromQ6(answerFor(answers, 6)))
  const [mealScope, setMealScope] = useState<MealScope>(SCORECARD_DEFAULTS.mealScope)
  const [vendor, setVendor] = useState<Vendor>(SCORECARD_DEFAULTS.vendor)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)

  const input = useMemo(() => ({ employees, days, mealScope, vendor }), [employees, days, mealScope, vendor])
  const result = useMemo(() => calculateScorecard(input), [input])
  const vendorDisabled = mealScope === 'none'

  async function downloadPdf() {
    setSaving(true)
    setSaveError(false)
    try {
      const blob = await renderSavingsPdf(input, result)
      downloadBlob(blob, 'picnic-lunch-savings.pdf')
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="panel mt-4 px-4 py-5">
      <p className="kicker">picnic by atoms</p>
      <h3 className="pixel-title mt-3 text-[16px] leading-6">sf lunch scorecard</h3>
      <p className="mt-3 text-[16px] leading-6 text-[var(--body)]">
        pre-filled from your answers. meal scope starts at lunch only. edit anything and the math updates live.
      </p>

      <div className="mt-4 grid gap-3">
        <label className="text-[16px] text-[var(--body)]">
          employees
          <input
            type="number"
            min={10}
            max={2000}
            value={employees}
            onChange={(event) => setEmployees(clampEmployees(Number(event.target.value)))}
            className="field tabular"
          />
        </label>

        <label className="text-[16px] text-[var(--body)]">
          days / week
          <select
            value={days}
            onChange={(event) => setDays(clampDays(Number(event.target.value)))}
            className="field"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <option key={day} value={day}>
                {day} day{day === 1 ? '' : 's'} / week
              </option>
            ))}
          </select>
        </label>

        <label className="text-[16px] text-[var(--body)]">
          meal scope
          <select
            value={mealScope}
            onChange={(event) => setMealScope(event.target.value as MealScope)}
            className="field"
          >
            {MEAL_SCOPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[16px] text-[var(--body)]">
          current setup
          <select
            value={vendor}
            disabled={vendorDisabled}
            onChange={(event) => setVendor(event.target.value as Vendor)}
            className="field"
          >
            {VENDOR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="score-stats mt-4">
        <div>
          <p>current monthly</p>
          <p className="tabular">{formatMoney(result.currentMonthly)}</p>
        </div>
        <div>
          <p>annual savings</p>
          <p className="tabular">{formatMoney(result.annualSavings)}</p>
        </div>
        <div>
          <p>picnic monthly</p>
          <p className="tabular">{formatMoney(result.picnicMonthly)}</p>
        </div>
        <div>
          <p>hours saved / mo</p>
          <p className="tabular">{result.hoursSavedMo}</p>
        </div>
      </div>

      <button type="button" className="primary-btn mt-4" disabled={saving} onClick={downloadPdf}>
        {saving ? 'saving pdf…' : 'download savings pdf'}
      </button>
      {saveError ? (
        <p className="mt-2 text-[15px] text-[var(--gold)]">the pdf did not save. try again.</p>
      ) : (
        <p className="mt-2 text-[15px] leading-5 text-[var(--caption)]">
          the pdf uses the numbers on this scorecard and the picnic by atoms logo.
        </p>
      )}
    </section>
  )
}
