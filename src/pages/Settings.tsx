import { useState } from 'react'
import { button } from '../components/QuestionCard.tsx'
import refreshStatus from '../../content/refresh-status.json'
import schedule from '../../content/schedule.json'
import { RefreshStatusSchema } from '../lib/refresh.ts'
import { describeSchedule, nextRunAt, ScheduleSchema } from '../lib/schedule.ts'
import { LAYOUT_CATEGORIES, LAYOUTS, type LayoutId } from '../lib/layout.ts'
import { ACCENTS, applyTheme, BASE_MODES, STATUS_PALETTES, themeStore, type Theme } from '../lib/theme.ts'
import { useToast } from '../components/useToast.ts'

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
  const [theme, setTheme] = useState<Theme>(() => themeStore().get())
  const toast = useToast()
  const choose = (next: Theme) => {
    themeStore().set(next)
    applyTheme(document.documentElement, next, window.matchMedia('(prefers-color-scheme: dark)').matches)
    setTheme(next)
    toast.show('Appearance saved')
  }
  const next = nextRunAt(current, now)

  return (
    <div className="space-y-12">
      <section aria-labelledby="appearance-heading">
        <h2 id="appearance-heading" className="font-serif text-2xl font-medium">Appearance</h2>
        <p className="mt-2 text-sm text-muted">Choose the colours of the app. Each choice applies at once and is kept on this device.</p>

        <div className="mt-4">
          <label htmlFor="mode-select" className="block text-sm font-medium">Mode</label>
          <select
            id="mode-select"
            value={theme.base}
            onChange={(e) => choose({ ...theme, base: e.target.value as Theme['base'] })}
            className="mt-1 w-full max-w-xs rounded-md border border-line-strong bg-surface px-3 py-2"
          >
            {BASE_MODES.map((mode) => (
              <option key={mode.id} value={mode.id}>{mode.name}</option>
            ))}
          </select>
          <p className="mt-2 text-sm text-muted">{BASE_MODES.find((m) => m.id === theme.base)?.description}</p>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-medium">Accent colour</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {ACCENTS.map((accent) => (
              <label key={accent.id} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="accent"
                  value={accent.id}
                  checked={theme.accent === accent.id}
                  onChange={() => choose({ ...theme, accent: accent.id })}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`inline-block size-6 rounded-full border ${theme.accent === accent.id ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : 'border-rule'}`}
                  style={{ backgroundColor: accent.light[0] }}
                />
                {accent.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6">
          <label htmlFor="status-select" className="block text-sm font-medium">Correct and incorrect colours</label>
          <select
            id="status-select"
            value={theme.status}
            onChange={(e) => choose({ ...theme, status: e.target.value as Theme['status'] })}
            className="mt-1 w-full max-w-xs rounded-md border border-line-strong bg-surface px-3 py-2"
          >
            {STATUS_PALETTES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <p className="mt-2 text-sm text-muted">{STATUS_PALETTES.find((s) => s.id === theme.status)?.description}</p>
        </div>
      </section>

      <section aria-labelledby="layout-heading">
        <h2 id="layout-heading" className="font-serif text-2xl font-medium">Layout</h2>
        <p className="mt-2 text-sm text-muted">Choose how the sections of the app are arranged. The choice applies to every path.</p>
        <div className="mt-4">
          <label htmlFor="layout-select" className="block text-sm font-medium">Layout</label>
          <select
            id="layout-select"
            value={layoutId}
            onChange={(e) => {
              onLayoutChange(e.target.value as LayoutId)
              toast.show(`Layout set to ${LAYOUTS.find((l) => l.id === e.target.value)?.name}`)
            }}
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
