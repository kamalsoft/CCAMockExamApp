import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadContent, ContentContext } from '../content.ts'
import { Bank } from './Bank.tsx'
import { Drill } from './Drill.tsx'
import { Exam } from './Exam.tsx'
import { Lab } from './Lab.tsx'
import { Progress } from './Progress.tsx'
import SettingsPage from './Settings.tsx'
import { TrackHome } from './Home.tsx'
import { Walkthrough } from './Walkthrough.tsx'
import { emptyProgress, localStorageRepository, recordAttempt, type Attempt, type DrillSnapshot } from '../lib/progress.ts'
import type { Route } from '../lib/route.ts'
import type { ContentIndex } from '../lib/content-index.ts'
import type { Track } from '../lib/schema.ts'

const pages = [
  { id: 'drill', label: 'Domain drill' },
  { id: 'exam', label: 'Mock exam' },
  { id: 'walkthrough', label: 'Walkthroughs' },
  { id: 'lab', label: 'Labs' },
  { id: 'progress', label: 'Progress' },
  { id: 'bank', label: 'Question Bank' },
  { id: 'settings', label: 'Settings' },
] as const

// The chosen track's content and its saved progress. Remounted per track, so progress never mixes between tracks.
export function TrackView({ track, route, name, onChangeTrack, onSignOut }: {
  track: Track
  route: Route
  name: string
  onChangeTrack: () => void
  onSignOut: () => void
}) {
  const [content, setContent] = useState<ContentIndex | null>(null)
  const [loadError, setLoadError] = useState(false)
  useEffect(() => {
    let current = true
    loadContent(track.id).then(
      (loaded) => {
        if (current) setContent(loaded)
      },
      (error: unknown) => {
        console.error(`Could not load ${track.id} content`, error)
        if (current) setLoadError(true)
      },
    )
    return () => {
      current = false
    }
  }, [track.id])

  const repository = useMemo(() => localStorageRepository(track.id), [track.id])
  const [progress, setProgress] = useState(() => repository.load())
  useEffect(() => repository.save(progress), [progress, repository])

  // Stable callbacks, so pages can list them as effect dependencies without re-running.
  const onComplete = useCallback((attempt: Attempt) => setProgress((p) => recordAttempt(p, attempt)), [])
  const onSaveDrill = useCallback((drill: DrillSnapshot | null) => setProgress((p) => ({ ...p, drill })), [])
  const onSeen = useCallback(
    (domainId: string) => setProgress((p) => ({ ...p, walkthroughsSeen: { ...p.walkthroughsSeen, [domainId]: new Date().toISOString() } })),
    [],
  )
  const onLabChange = useCallback(
    (domainId: string, done: boolean) => setProgress((p) => ({ ...p, labsCompleted: { ...p.labsCompleted, [domainId]: done } })),
    [],
  )

  if (loadError) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p role="alert" className="rounded-md border border-fail bg-fail-soft p-4 text-fail">
          The {track.name} content could not be loaded. Reload the page, or choose another path.
        </p>
      </main>
    )
  }
  if (!content) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-muted">Loading {track.name}…</p>
      </main>
    )
  }

  const mockBanner = track.mock ? (
    <p role="note" className="mb-6 rounded-md border border-caution-line bg-caution-soft p-3 text-sm text-caution">
      Mock content: placeholder questions and walkthroughs for testing the layout. They are not from the official exam guide.
    </p>
  ) : null

  const sidebar = (
    <aside className="border-rule px-4 py-5 sm:px-6 lg:w-64 lg:shrink-0 lg:border-r lg:py-10">
      <p className="font-serif text-lg font-medium leading-tight">Claude Partner Academy Practice</p>
      <p className="mt-1 text-sm text-muted">Signed in as {name}</p>
      <p className="mt-2 flex gap-4 text-sm">
        <button type="button" onClick={onChangeTrack} className="text-accent underline underline-offset-4 hover:text-accent-strong">Change path</button>
        <button type="button" onClick={onSignOut} className="text-muted underline underline-offset-4 hover:text-fail">Sign out</button>
      </p>
      {route.page !== 'track' && (
        <nav aria-label="Modes" className="-mx-1 mt-6 flex gap-1 overflow-x-auto lg:mx-0 lg:flex-col lg:overflow-visible">
          {pages.map((p) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              aria-current={route.page === p.id ? 'page' : undefined}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm lg:border-b-0 lg:border-l-2 ${
                route.page === p.id ? 'border-accent font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {p.label}
            </a>
          ))}
        </nav>
      )}
    </aside>
  )

  const body = (
    <>
      {route.page === 'track' && (
        <TrackHome domains={content.domains} bank={content.bank} questionCount={content.questions.length} />
      )}
      {/* Drill and exam stay mounted so switching pages never loses a running exam or its timer. */}
      <div hidden={route.page !== 'drill'}>
        <Drill
          domains={content.domains}
          questions={content.questions}
          saved={progress.drill}
          domainId={route.page === 'drill' ? route.domainId : undefined}
          onSave={onSaveDrill}
          onComplete={onComplete}
        />
      </div>
      <div hidden={route.page !== 'exam'}>
        <Exam domains={content.domains} questions={content.questions} onComplete={onComplete} />
      </div>
      {route.page === 'walkthrough' && (
        <Walkthrough
          walkthroughs={content.walkthroughs}
          domains={content.domains}
          domainId={route.domainId}
          anchor={route.anchor}
          onSeen={onSeen}
        />
      )}
      {route.page === 'lab' && (
        <Lab
          labs={content.labs}
          domains={content.domains}
          domainId={route.domainId}
          completed={progress.labsCompleted}
          onCompletedChange={onLabChange}
        />
      )}
      {route.page === 'progress' && (
        <Progress
          progress={progress}
          domains={content.domains}
          bank={content.bank}
          questions={content.questions}
          onReset={() => setProgress(emptyProgress())}
        />
      )}
      {route.page === 'bank' && (
        <Bank domains={content.domains} questions={content.questions} bank={content.bank} />
      )}
      {route.page === 'settings' && <SettingsPage bank={content.bank} />}
    </>
  )

  return (
    <ContentContext.Provider value={content}>
      <div className="lg:flex lg:min-h-screen">
        {sidebar}
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:max-w-3xl lg:py-12">
          <h1 className="font-serif text-3xl font-medium">{track.name} Mock Exam</h1>
          <div className="mt-6">{mockBanner}</div>
          {body}
        </main>
      </div>
    </ContentContext.Provider>
  )
}
