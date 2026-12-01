import { useEffect, useRef, useState } from 'react'
import { isAnswerTarget } from '../lib/keys.ts'
import { Explanation } from '../components/Explanation.tsx'
import { button, QuestionCard, secondary } from '../components/QuestionCard.tsx'
import { Results } from '../components/Results.tsx'
import { isCorrect, selectQuestions, type Difficulty, type Responses } from '../lib/drill.ts'
import { makeAttempt, type Attempt, type DrillSnapshot } from '../lib/progress.ts'
import type { Domain, Question } from '../lib/schema.ts'

type Props = { domains: Domain[]; questions: Question[] }
type Settings = { domainIds: string[]; difficulty: Difficulty; explainImmediately: boolean }


export function Drill({ domains, questions, saved, domainId, onSave, onComplete }: Props & {
  saved: DrillSnapshot | null
  domainId?: string
  onSave: (drill: DrillSnapshot | null) => void
  onComplete: (attempt: Attempt) => void
}) {
  const [settings, setSettings] = useState<Settings>({ domainIds: [], difficulty: 'any', explainImmediately: true })
  // A domain link (#drill?domain=dN) selects that domain in the setup screen.
  const [appliedDomain, setAppliedDomain] = useState<string | undefined>(undefined)
  if (domainId !== appliedDomain) {
    setAppliedDomain(domainId)
    if (domainId) setSettings((s) => ({ ...s, domainIds: [domainId] }))
  }
  const [set, setSet] = useState<Question[] | null>(null)
  const [responses, setResponses] = useState<Responses>({})
  const [startedAt, setStartedAt] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)

  if (!set) {
    const resume = () => {
      if (!saved) return
      const restored = saved.questionIds.flatMap((id) => questions.filter((q) => q.id === id))
      // The bank changed since the pause and a question is gone, so the drill can't be restored.
      if (restored.length !== saved.questionIds.length) {
        setNotice('The paused drill used questions that are no longer in the bank, so it was discarded.')
        return onSave(null)
      }
      setSet(restored)
      setResponses(saved.responses)
      setStartedAt(saved.startedAt)
      setSettings({ ...settings, explainImmediately: saved.explainImmediately })
    }
    return (
      <Setup
        domains={domains}
        questions={questions}
        settings={settings}
        onChange={setSettings}
        saved={saved}
        notice={notice}
        onResume={resume}
        onDiscard={() => onSave(null)}
        onStart={() => {
          // Starting a new drill replaces a paused one.
          setNotice(null)
          if (saved) onSave(null)
          setResponses({})
          setStartedAt(Date.now())
          setSet(selectQuestions(questions, settings.domainIds, settings.difficulty))
        }}
      />
    )
  }
  const pause = () => {
    onSave({ questionIds: set.map((q) => q.id), responses, startedAt, explainImmediately: settings.explainImmediately })
    setSet(null)
  }
  const answer = (id: string, selected: string[]) => {
    const next = { ...responses, [id]: selected }
    setResponses(next)
    if (Object.keys(next).length === set.length) {
      onComplete(makeAttempt('drill', set, next, startedAt, false))
      onSave(null)
    }
  }
  const index = Object.keys(responses).length
  if (index < set.length) {
    return (
      <QuestionView
        key={set[index].id}
        question={set[index]}
        position={`Question ${index + 1} of ${set.length}`}
        domainName={domains.find((d) => d.id === set[index].domain)?.name}
        explainImmediately={settings.explainImmediately}
        onAnswer={(selected) => answer(set[index].id, selected)}
        onPause={pause}
      />
    )
  }
  return (
    <Results
      domains={domains}
      questions={set}
      responses={responses}
      restartLabel="New drill"
      onRestart={() => setSet(null)}
    >
      <a href="#track" className="text-sm text-muted hover:text-accent">Back to overview</a>
    </Results>
  )
}

function Setup({ domains, questions, settings, onChange, saved, notice, onResume, onDiscard, onStart }: Props & {
  settings: Settings
  onChange: (s: Settings) => void
  saved: DrillSnapshot | null
  notice: string | null
  onResume: () => void
  onDiscard: () => void
  onStart: () => void
}) {
  const matching = selectQuestions(questions, settings.domainIds, settings.difficulty).length
  const toggleDomain = (id: string) =>
    onChange({
      ...settings,
      domainIds: settings.domainIds.includes(id)
        ? settings.domainIds.filter((d) => d !== id)
        : [...settings.domainIds, id],
    })

  return (
    <section aria-labelledby="setup-heading">
      <div className="flex items-center justify-between">
        <h2 id="setup-heading" className="text-xl font-semibold">Domain drill</h2>
        <a href="#track" className="text-sm text-muted hover:text-accent">Back to overview</a>
      </div>
      <fieldset className="mt-4">
        <legend className="font-medium">Domains</legend>
        {domains.map((d) => {
          const count = questions.filter((q) => q.domain === d.id).length
          return (
            <label key={d.id} className="mt-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.domainIds.includes(d.id)}
                disabled={count === 0}
                onChange={() => toggleDomain(d.id)}
              />
              <span className={count === 0 ? 'text-muted' : ''}>
                {d.name} ({count} {count === 1 ? 'question' : 'questions'})
              </span>
            </label>
          )
        })}
      </fieldset>

      <label className="mt-4 block">
        <span className="font-medium">Difficulty</span>
        <select
          className="ml-2 rounded border border-line-strong px-2 py-1"
          value={settings.difficulty}
          onChange={(e) => onChange({ ...settings, difficulty: e.target.value as Difficulty })}
        >
          <option value="any">Any</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </label>

      <label className="mt-4 flex items-center gap-2">
        <input
          type="checkbox"
          checked={settings.explainImmediately}
          onChange={(e) => onChange({ ...settings, explainImmediately: e.target.checked })}
        />
        Show the explanation right after each answer (otherwise at the end)
      </label>

      {notice && <p role="status" className="mt-4 text-fail">{notice}</p>}
      {saved && (
        <div role="status" className="mt-4 rounded border border-line-strong p-4">
          <p>
            You have a paused drill: {Object.keys(saved.responses).length} of {saved.questionIds.length} answered.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={button} onClick={onResume}>Resume drill</button>
            <button type="button" className={secondary} onClick={onDiscard}>Discard paused drill</button>
          </div>
        </div>
      )}

      <p className="mt-4 text-muted" aria-live="polite">
        {matching} {matching === 1 ? 'question matches' : 'questions match'}
      </p>
      {matching === 0 && (
        <p className="mt-2 text-sm text-ink-soft">
          No question matches these settings. Choose at least one domain
          {settings.difficulty !== 'any' ? ', or set Difficulty to Any' : ''}.
          {settings.difficulty !== 'any' && (
            <>
              {' '}
              <button type="button" className="text-accent underline underline-offset-4" onClick={() => onChange({ ...settings, difficulty: 'any' })}>
                Set difficulty to Any
              </button>
            </>
          )}
        </p>
      )}
      <button type="button" className={`${button} mt-2`} disabled={matching === 0} onClick={onStart}>
        Start drill
      </button>
      {saved && <p className="mt-2 text-sm text-muted">Starting a new drill replaces the paused one.</p>}
    </section>
  )
}

function QuestionView({ question, position, domainName, explainImmediately, onAnswer, onPause }: {
  question: Question
  position: string
  domainName?: string
  explainImmediately: boolean
  onAnswer: (selected: string[]) => void
  onPause: () => void
}) {
  const [selected, setSelected] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [hintShown, setHintShown] = useState(false)
  const submit = () => (explainImmediately ? setSubmitted(true) : onAnswer(selected))
  // Enter submits the answer, and continues to the next question once the explanation is shown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (!isAnswerTarget(e.target) || (e.target instanceof HTMLElement && e.target.tagName === 'BUTTON')) return
      if (!submitted && selected.length > 0) {
        e.preventDefault()
        submit()
      } else if (submitted) {
        e.preventDefault()
        onAnswer(selected)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // submit is rebuilt each render, so this listener follows the latest answer and question.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, selected, onAnswer, explainImmediately])
  // Each new question is a new element, so move focus to it rather than dropping it to the page.
  const top = useRef<HTMLElement>(null)
  useEffect(() => {
    top.current?.focus()
  }, [])

  return (
    <section ref={top} tabIndex={-1} className="focus:outline-none">
      <p className="text-sm text-muted">
        {position}, {domainName}, {question.difficulty}
      </p>
      <QuestionCard question={question} selected={selected} onChange={setSelected} disabled={submitted} />

      {question.hint ? (
        <div className="mt-4">
          <button type="button" className={secondary} aria-expanded={hintShown} onClick={() => setHintShown(!hintShown)}>
            {hintShown ? 'Hide hint' : 'Show hint'}
          </button>
          {hintShown && <p className="mt-2 text-sm text-ink-soft">{question.hint}</p>}
        </div>
      ) : (
        <div className="mt-4">
          <button type="button" className={secondary + ' opacity-50 cursor-not-allowed'} disabled>
            Hint coming soon
          </button>
        </div>
      )}

      {!submitted && (
        <button type="button" className={`${button} mt-4`} disabled={selected.length === 0} onClick={submit}>
          Submit answer
        </button>
      )}
      {submitted && (
        <div role="status">
          <p className={`mt-4 font-semibold ${isCorrect(question, selected) ? 'text-pass' : 'text-fail'}`}>
            {isCorrect(question, selected) ? 'Correct' : 'Incorrect'}
          </p>
          <Explanation question={question} />
          <button type="button" className={`${button} mt-4`} onClick={() => onAnswer(selected)}>
            Next
          </button>
        </div>
      )}
      <button type="button" className={`${secondary} mt-4 block`} onClick={onPause}>
        Pause drill
      </button>
    </section>
  )
}
