import type { Track } from '../lib/schema.ts'

// The common home page: who is signed in, and the paths to study. Paths are listed as rows, not cards.
export function Start({ name, tracks, onSelect, onSignOut }: {
  name: string
  tracks: Track[]
  onSelect: (trackId: string) => void
  onSignOut: () => void
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-4">
        <h2 className="font-serif text-2xl font-medium">Choose your path, {name}</h2>
        <button type="button" onClick={onSignOut} className="text-sm text-muted hover:text-fail">
          Sign out
        </button>
      </div>

      <ul>
        {tracks.map((t) => (
          <li key={t.id} className="border-b border-rule">
            {t.status === 'live' ? (
              <button
                type="button"
                onClick={() => onSelect(t.id)}
                className="block w-full py-5 text-left hover:bg-accent-soft/50"
              >
                <h3 className="font-serif text-xl font-medium text-ink">{t.name}</h3>
                <span className="mt-1 block text-sm text-muted">{t.summary}</span>
              </button>
            ) : (
              <div className="py-5 text-muted">
                <h3 className="font-serif text-xl font-medium">{t.name}</h3>
                <p className="mt-1 text-sm">{t.summary}</p>
                <p className="mt-2 text-sm font-medium">Content coming soon</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
