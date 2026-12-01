import { useEffect, useId, useRef } from 'react'
import { isAnswerTarget, optionForKey } from '../lib/keys.ts'
import type { Question } from '../lib/schema.ts'

export const button = 'rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-strong disabled:cursor-not-allowed disabled:bg-line-strong'
export const secondary = 'rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-paper disabled:text-muted'

// Scenario, question and answer inputs: radios for single answers, checkboxes for multi.
export function QuestionCard({ question, selected, onChange, disabled = false }: {
  question: Question
  selected: string[]
  onChange: (selected: string[]) => void
  disabled?: boolean
}) {
  // Unique per card: drill and exam stay mounted together and may show the same question.
  const group = useId()
  const multi = question.type === 'multi'
  const toggle = (key: string) =>
    onChange(multi ? (selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key]) : [key])

  // Digit keys answer this card while it is shown. Drill and exam stay mounted together, so hidden cards ignore keys.
  const wrapper = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (disabled) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !isAnswerTarget(e.target)) return
      if (!wrapper.current || wrapper.current.offsetParent === null) return
      const key = optionForKey(e.key, question.options)
      if (!key) return
      e.preventDefault()
      onChange(multi ? (selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key]) : [key])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [disabled, question, selected, onChange, multi])

  return (
    <div ref={wrapper}>
      {question.scenario && <p className="mt-3">{question.scenario}</p>}
      <fieldset className="mt-4" disabled={disabled}>
        <legend className="font-semibold">{question.question}</legend>
        {question.options.map((o) => (
          <label key={o.key} className="mt-2 flex items-start gap-2">
            <input
              type={multi ? 'checkbox' : 'radio'}
              name={group}
              className="mt-1"
              checked={selected.includes(o.key)}
              onChange={() => toggle(o.key)}
            />
            <span>
              <strong>{o.key}.</strong> {o.text}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  )
}
