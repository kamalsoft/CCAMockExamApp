// Help for learners: how to use the app, common questions, and the documents the content relies on.
const steps = [
  'Sign in: create a profile, or sign in to one already on this device. A profile is a name on this device, not an account.',
  'Choose a path. A path marked "Content coming soon" cannot be opened yet. Change path any time from the sidebar.',
  'Study in any section: Domain drill, Mock exam, Walkthroughs, Labs, Progress, Question Bank or Settings.',
  'Keyboard: press 1 to 5 to choose an answer, Enter to submit or continue, and Ctrl+K (or Cmd+K) to search for any section.',
  'Make it yours in Settings: choose a layout, and an appearance (mode, accent colour and correct and incorrect colours).',
]

const questions = [
  ['Is this the official exam?', 'No. Certrun offers original practice questions that follow the domains of the official exam guide. For the exam itself, follow the official guide.'],
  ['Why does a path say "Mock content"?', 'That path has placeholder questions and walkthroughs, so the layout and every section can be tested. The content is not from the official exam guide.'],
  ['Why does a path say "Content coming soon"?', 'Its content has not been written yet, because the official exam guide has not been checked.'],
  ['Is my progress saved? Can I use another device?', 'Progress is saved in this browser, on this device only. It is not synced between devices.'],
  ['Who can see my answers?', 'No one. Certrun does not send your answers or any other learner data anywhere.'],
  ['Why does a drill say no question matches?', 'No question fits the domains and difficulty you chose. Choose at least one domain, or set Difficulty to Any.'],
  ['How is readiness worked out?', 'It uses the same conditions as the Progress page: three full mock exams, a passing score on each, every domain at or above the target, every lab complete, and every walkthrough read. It is an estimate, not a guarantee.'],
  ['Can I use the app offline?', 'Yes, once it has loaded at least once. Certrun then keeps the app and its content on this device.'],
  ['How do I reset my progress?', 'Open Progress, choose Reset all progress, and confirm.'],
]

const documents = [
  'The official exam guide for each path. A path does not go live until its guide is recorded in its blueprint, with the date it was checked.',
  'A source and the date it was checked for every claim in the walkthroughs and questions.',
  'A reviewer name and a review date for every question shown. Placeholder questions are marked as not reviewed.',
  'No learner data leaves the device. Profiles, progress and settings are stored in this browser only.',
]

const heading = 'font-serif text-2xl font-medium'

export function Help() {
  return (
    <div className="space-y-12">
      <section aria-labelledby="help-use-heading">
        <h2 id="help-use-heading" className={heading}>How to use Certrun</h2>
        <ol className="mt-4 list-decimal space-y-3 border-t border-rule pt-4 pl-5">
          {steps.map((step) => (
            <li key={step} className="text-ink-soft">{step}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="help-faq-heading">
        <h2 id="help-faq-heading" className={heading}>Frequently asked questions</h2>
        <ul className="mt-4 border-t border-rule">
          {questions.map(([question, answer]) => (
            <li key={question} className="border-b border-rule">
              <details className="group py-3">
                <summary className="cursor-pointer font-medium text-ink hover:text-accent">{question}</summary>
                <p className="mt-2 text-sm text-ink-soft">{answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="help-docs-heading">
        <h2 id="help-docs-heading" className={heading}>Required documents and sources</h2>
        <p className="mt-2 text-sm text-muted">The content depends on these documents. The full list is in the repository under docs/required-documents.md.</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-ink-soft">
          {documents.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
