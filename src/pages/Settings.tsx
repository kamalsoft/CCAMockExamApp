import { useState } from 'react'
import { button } from '../components/QuestionCard.tsx'
import refreshStatus from '../../content/refresh-status.json'
import schedule from '../../content/schedule.json'
import { RefreshStatusSchema } from '../lib/refresh.ts'
import { describeSchedule, nextRunAt, ScheduleSchema } from '../lib/schedule.ts'
import { LAYOUT_CATEGORIES, LAYOUTS, type LayoutId } from '../lib/layout.ts'

const workflowUrl = 'https://github.com/kamalsoft/CCAMockExamApp/actions/workflows/refresh-bank.yml'

// The schedule and the last publish come from content/ at build time. Changing the schedule is a
// pull request, and "Run a refresh" opens GitHub's Run workflow page, where the run history is.
// Settings also chooses the layout of every page. The choice is kept on this device.
export default function SettingsPage({ bank, layoutId, onLayoutChange }: {
  bank: { version: number; published_at: string }
  layoutId: LayoutId
  onLayoutChange: (id: LayoutId) => void
}) {
  const current = ScheduleSchema.parse(schedule)
  const last = RefreshStatusSchema.parse(refreshStatus)
  const [now] = useState(() => new Date())
  const next = nextRunAt(current, now)

  return (
    <div className="space-y-12">
      <section aria-labelledby="layout-heading">
        <h2 id="layout-heading" className="font-serif text-2xl font-medium">Layout</h2>
        <p className="mt-2 text-sm text-muted">Choose how the sections of the app are arranged. The choice applies to every path.</p>
        <div className="mt-4">
          <label htmlFor="layout-select" className="block text-sm font-medium">Layout</label>
          <select
            id="layout-select"
            value={layoutId}
            onChange={(e) => onLayoutChange(e.target.value as LayoutId)}
            className="mt-1 w-full max-w-xs rounded-md border border-line-strong bg-surface px-3 py-2"
          >
            {LAYOUT_CATEGORIES.map((category) => (
              <optgroup key={category} label={category}>
                {LAYOUTS.filter((l) => l.category === category).map((layout) => (
                  <option key={layout.id} value={layout.id}>{layout.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="mt-2 text-sm text-muted">{LAYOUTS.find((l) => l.id === layoutId)?.description}</p>
        </div>
      </section>

    <section aria-labelledby="settings-heading">
      <h2 id="settings-heading" className="font-serif text-2xl font-medium">Question bank refresh</h2>
      <p className="mt-2 text-sm text-muted">
        The question bank is version {bank.version}, published {bank.published_at}. A refresh adds reviewed
        questions in a pull request. The app shows them after that pull request is merged and the site is redeployed.
      </p>

      <dl className="mt-4 space-y-2 text-sm">
        <div>
          <dt className="font-medium">Schedule</dt>
          <dd>{describeSchedule(current)}</dd>
        </div>
        <div>
          <dt className="font-medium">Next scheduled check</dt>
          <dd>{next.toUTCString()} ({next.toLocaleString()} your time)</dd>
        </div>
        <div>
          <dt className="font-medium">Last published</dt>
          <dd>{last.lastPublishedAt ? new Date(last.lastPublishedAt).toLocaleString() : 'Never'}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap gap-2">
        <a href={workflowUrl} className={button}>Run a refresh on GitHub</a>
        {last.runUrl && (
          <a href={last.runUrl} className="rounded border border-line-strong px-4 py-2 font-medium hover:bg-paper">
            Log of the last publish
          </a>
        )}
      </div>
      <p className="mt-4 text-sm text-muted">
        Changing the schedule means editing content/schedule.json in a pull request.
      </p>
    </section>
    </div>
  )
}
