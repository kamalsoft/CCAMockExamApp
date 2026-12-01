import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadContent, ContentContext, clearReloadFlag, reloadForNewBuild } from '../content.ts'
import { isStaleBuildError } from '../lib/stale-build.ts'
import { Bank } from './Bank.tsx'
import { Drill } from './Drill.tsx'
import { Exam } from './Exam.tsx'
import { Lab } from './Lab.tsx'
import { Progress } from './Progress.tsx'
import { Help } from './Help.tsx'
import SettingsPage from './Settings.tsx'
import { TrackHome } from './Home.tsx'
import { Walkthrough } from './Walkthrough.tsx'
import { emptyProgress, localStorageRepository, recordAttempt, type Attempt, type DrillSnapshot } from '../lib/progress.ts'
import type { Route } from '../lib/route.ts'
import type { ContentIndex } from '../lib/content-index.ts'
import type { Track } from '../lib/schema.ts'
import { LayoutFrame } from '../layouts/Layouts.tsx'
import { ReadinessPanel } from './ReadinessPanel.tsx'
import { CommandPalette, type PaletteItem } from '../components/CommandPalette.tsx'
import { layoutStore, type LayoutId } from '../lib/layout.ts'

const pages = [
  { id: 'drill', label: 'Domain drill' },
  { id: 'exam', label: 'Mock exam' },
  { id: 'walkthrough', label: 'Walkthroughs' },
  { id: 'lab', label: 'Labs' },
  { id: 'progress', label: 'Progress' },
  { id: 'bank', label: 'Question Bank' },
  { id: 'settings', label: 'Settings' },
  { id: 'help', label: 'Help' },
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
  const [layoutId, setLayoutId] = useState<LayoutId>(() => layoutStore().get())
  const chooseLayout = (id: LayoutId) => {
    layoutStore().set(id)
    setLayoutId(id)
  }
  const [loadError, setLoadError] = useState(false)
  useEffect(() => {
    let current = true
    loadContent(track.id).then(
      (loaded) => {
        clearReloadFlag()
        if (current) setContent(loaded)
      },
      (error: unknown) => {
        console.error(`Could not load ${track.id} content`, error)
        if (isStaleBuildError(error) && reloadForNewBuild()) return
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
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6" aria-busy="true">
        <p className="sr-only" role="status">Loading {track.name}</p>
        <div className="space-y-4" aria-hidden="true">
          <div className="h-9 w-2/3 animate-pulse rounded bg-rule" />
          <div className="h-4 w-full animate-pulse rounded bg-rule" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-rule" />
          <div className="mt-8 h-14 w-full animate-pulse rounded bg-rule" />
          <div className="h-14 w-full animate-pulse rounded bg-rule" />
        </div>
      </main>
    )
  }

  const mockBanner = track.mock ? (
    <p role="note" className="mb-6 rounded-md border border-caution-line bg-caution-soft p-3 text-sm text-caution">
      Mock content: placeholder questions and walkthroughs for testing the layout. They are not from the official exam guide.
    </p>
  ) : null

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
      {route.page === 'help' && <Help />}
      {route.page === 'settings' && (
        <SettingsPage bank={content.bank} layoutId={layoutId} onLayoutChange={chooseLayout} />
      )}
    </>
  )

  const navItems = route.page === 'track' ? null : pages.map((p) => ({ id: p.id, label: p.label }))
  const paletteItems: PaletteItem[] = [
    { label: 'Overview', href: 'track', group: 'Go to' },
    ...pages.map((p) => ({ label: p.label, href: p.id, group: 'Section' })),
    ...content.domains.map((d) => ({ label: `${d.id}: ${d.name}`, href: `drill?domain=${d.id}`, group: 'Domain' })),
  ]

  return (
    <ContentContext.Provider value={content}>
      <CommandPalette items={paletteItems} />
      <LayoutFrame
        id={layoutId}
        title={`${track.name} Mock Exam`}
        name={name}
        activeId={route.page === 'track' ? null : route.page}
        pages={navItems}
        banner={mockBanner}
        panel={<ReadinessPanel progress={progress} domains={content.domains} />}
        onChangeTrack={onChangeTrack}
        onSignOut={onSignOut}
      >
        {body}
      </LayoutFrame>
    </ContentContext.Provider>
  )
}
