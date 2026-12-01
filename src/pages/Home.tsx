import type { Domain } from '../lib/schema.ts'

const modes = [
  { href: '#exam', title: 'Mock Exam', text: 'Take a timed 60-question practice exam. Simulates the real exam conditions.' },
  { href: '#bank', title: 'Question Bank', text: '' },
  { href: '#drill', title: 'Domain Drill', text: 'Practice questions from specific domains. Focus on areas you need to improve.' },
  { href: '#walkthrough', title: 'Walkthroughs', text: 'Study guides for each domain. Review key concepts and common pitfalls.' },
  { href: '#lab', title: 'Labs', text: 'Hands-on exercises using the Claude Agent Software Development Kit and Claude Code.' },
  { href: '#progress', title: 'Progress', text: 'View your practice history, results, and readiness for the exam.' },
  { href: '#settings', title: 'Settings', text: 'Configure exam settings and question bank refresh preferences.' },
]

// The track's overview: its modes and its domains. Shown once a path is chosen. Modes are rows, not cards.
export function TrackHome({ domains, bank, questionCount }: {
  domains: Domain[]
  bank: { version: number; published_at: string }
  questionCount: number
}) {
  return (
    <div className="enter space-y-12">
      <section aria-labelledby="modes-heading">
        <h2 id="modes-heading" className="font-serif text-2xl font-medium">Get started with a mode</h2>
        <ul className="mt-4 border-t border-rule">
          {modes.map((m) => (
            <li key={m.href} className="border-b border-rule">
              <a href={m.href} className="block py-4 hover:bg-surface">
                <span className="block font-serif text-lg font-medium text-ink">{m.title}</span>
                <span className="mt-1 block text-sm text-muted">
                  {m.title === 'Question Bank' ? (
                    <>
                      {questionCount} questions in version {bank.version}, <span className="whitespace-nowrap">published {bank.published_at}.</span>
                    </>
                  ) : (
                    m.text
                  )}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="domains-heading">
        <h2 id="domains-heading" className="font-serif text-2xl font-medium">By Domain</h2>
        <ul className="mt-4 border-t border-rule">
          {domains.map((d) => (
            <li key={d.id} className="border-b border-rule">
              <a href={`#drill?domain=${d.id}`} className="block py-3 hover:bg-surface">
                <span className="block font-medium text-ink">{d.id}: {d.name}</span>
                <span className="block text-sm text-muted">{d.weight}% of the exam. Start drilling.</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
