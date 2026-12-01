import { readiness } from '../lib/readiness.ts'
import type { Domain } from '../lib/schema.ts'
import type { Progress } from '../lib/progress.ts'

// The readiness summary shown beside the content by the support pane. The same conditions as the Progress page.
export function ReadinessPanel({ progress, domains }: { progress: Progress; domains: Domain[] }) {
  const { ready, conditions } = readiness(progress, domains)
  const open = conditions.filter((c) => !c.met)
  return (
    <section aria-labelledby="readiness-panel-heading">
      <h2 id="readiness-panel-heading" className="text-sm font-medium text-muted">Readiness</h2>
      <p className={`mt-1 font-serif text-xl ${ready ? 'text-pass' : 'text-ink'}`}>{ready ? 'Ready' : 'Not ready yet'}</p>
      {open.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {open.map((c) => (
            <li key={c.id}>
              <span className="block font-medium">{c.label}</span>
              <span className="block text-muted">{c.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
