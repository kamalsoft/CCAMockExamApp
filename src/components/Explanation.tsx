import { conceptAnchor, useContent } from '../content.ts'
import type { Question } from '../lib/schema.ts'

// Correct reasoning first, then a short note on each distractor.
export function Explanation({ question }: { question: Question }) {
  const content = useContent()
  const optionText = (key: string) => question.options.find((o) => o.key === key)?.text
  return (
    <div className="mt-4 rounded border border-rule bg-paper p-4 text-sm">
      <p>
        <strong>Correct: {question.answer.join(', ')}.</strong> {question.explanation.correct}
      </p>
      <ul className="mt-3 space-y-2">
        {Object.entries(question.explanation.distractors).map(([key, why]) => (
          <li key={key}>
            <strong>{key}.</strong> <span className="text-muted">{optionText(key)}</span> {why}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-muted">
        Concepts:{' '}
        {question.concepts.map((c, i) => {
          const anchor = conceptAnchor(content, question.domain, c)
          return (
            <span key={c}>
              {i > 0 && ', '}
              {anchor ? (
                <a className="text-accent underline" href={`#${anchor}`}>{c}</a>
              ) : (
                c
              )}
            </span>
          )
        })}
      </p>
    </div>
  )
}
