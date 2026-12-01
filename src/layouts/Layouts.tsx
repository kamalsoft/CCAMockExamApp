import { useEffect, useState, type ReactNode } from 'react'
import { secondary } from '../components/QuestionCard.tsx'
import { type LayoutId } from '../lib/layout.ts'

export type NavItem = { id: string; label: string }

// Everything a layout needs from the track view. `pages` is null on the track overview, which has no section nav.
export type FrameProps = {
  title: string
  name: string
  activeId: string | null
  pages: NavItem[] | null
  banner: ReactNode
  // Shown by layouts that have a side panel, such as the support pane.
  panel: ReactNode
  onChangeTrack: () => void
  onSignOut: () => void
  children: ReactNode
}

const link = (item: NavItem, active: boolean, classes: string) => (
  <a
    key={item.id}
    href={`#${item.id}`}
    aria-current={active ? 'page' : undefined}
    className={`${classes} ${active ? 'text-ink font-medium' : 'text-muted hover:text-ink'}`}
  >
    {item.label}
  </a>
)

function Account({ name, onChangeTrack, onSignOut }: Pick<FrameProps, 'name' | 'onChangeTrack' | 'onSignOut'>) {
  return (
    <p className="text-sm text-muted">
      Signed in as {name}.{' '}
      <button type="button" onClick={onChangeTrack} className="text-accent underline underline-offset-4 hover:text-accent-strong">
        Change path
      </button>{' '}
      <button type="button" onClick={onSignOut} className="text-muted underline underline-offset-4 hover:text-fail">
        Sign out
      </button>
    </p>
  )
}

const Heading = ({ title, banner, children }: { title: string; banner: ReactNode; children?: ReactNode }) => (
  <>
    <h1 className="font-serif text-3xl font-medium">{title}</h1>
    {children}
    <div className="mt-6">{banner}</div>
  </>
)

// The section list in a sheet that opens from the bottom of the screen. It closes on Escape and after a choice.
function SectionSheet({ pages, activeId }: { pages: NavItem[]; activeId: string | null }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [activeId])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls="section-sheet" onClick={() => setOpen(true)} className={secondary}>
        Sections
      </button>
      {open && (
        <div className="fixed inset-0 z-20 flex items-end bg-ink/30" onClick={() => setOpen(false)}>
          <div
            id="section-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Sections"
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-lg border-t border-rule bg-surface p-4 sm:mx-auto sm:max-w-md"
          >
            <nav aria-label="Modes">
              {pages.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={activeId === item.id ? 'page' : undefined}
                  className={`block border-b border-rule py-3 ${activeId === item.id ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <button type="button" onClick={() => setOpen(false)} className={`${secondary} mt-4 w-full`}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}

// Each layout places the same parts differently: the title, the account line, the section nav and the content.
export function LayoutFrame({ id, ...p }: FrameProps & { id: LayoutId }) {
  switch (id) {
    case 'list-detail':
      return (
        <div className="lg:flex lg:min-h-screen">
          <aside
            className={`border-rule px-4 py-5 sm:px-6 lg:w-72 lg:shrink-0 lg:border-r lg:py-10 ${p.activeId ? 'hidden lg:block' : ''}`}
          >
            <p className="font-serif text-lg font-medium leading-tight">Claude Partner Academy Practice</p>
            <div className="mt-2"><Account {...p} /></div>
            {p.pages && (
              <nav aria-label="Modes" className="mt-6 flex flex-col">
                {p.pages.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={p.activeId === item.id ? 'page' : undefined}
                    className={`border-b border-rule py-2 text-sm ${p.activeId === item.id ? 'font-medium text-accent' : 'text-muted hover:text-ink'}`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
          </aside>
          <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:max-w-3xl lg:py-12">
            <Heading title={p.title} banner={p.banner} />
            <div className="mt-6">{p.children}</div>
          </main>
        </div>
      )

    case 'bottom-sheet':
      return (
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
          <Heading title={p.title} banner={p.banner}>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <Account {...p} />
              {p.pages && <SectionSheet pages={p.pages} activeId={p.activeId} />}
            </div>
          </Heading>
          <div className="mt-6">{p.children}</div>
        </main>
      )

    case 'sidebar':
      return (
        <div className="lg:flex lg:min-h-screen">
          <aside className="border-rule px-4 py-5 sm:px-6 lg:w-64 lg:shrink-0 lg:border-r lg:py-10">
            <p className="font-serif text-lg font-medium leading-tight">Claude Partner Academy Practice</p>
            <div className="mt-2"><Account {...p} /></div>
            {p.pages && (
              <nav aria-label="Modes" className="-mx-1 mt-6 flex gap-1 overflow-x-auto lg:mx-0 lg:flex-col lg:overflow-visible">
                {p.pages.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={p.activeId === item.id ? 'page' : undefined}
                    className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm lg:border-b-0 lg:border-l-2 ${
                      p.activeId === item.id ? 'border-accent font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
          </aside>
          <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:max-w-3xl lg:py-12">
            <Heading title={p.title} banner={p.banner} />
            <div className="mt-6">{p.children}</div>
          </main>
        </div>
      )

    case 'right-sidebar':
      return (
        <div className="lg:flex lg:min-h-screen">
          <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:max-w-3xl lg:py-12">
            <Heading title={p.title} banner={p.banner} />
            <div className="mt-6">{p.children}</div>
          </main>
          <aside className="border-rule px-4 py-5 sm:px-6 lg:w-72 lg:shrink-0 lg:border-l lg:py-10">
            <p className="font-serif text-lg font-medium leading-tight">Claude Partner Academy Practice</p>
            <div className="mt-2"><Account {...p} /></div>
            <div className="mt-6">{p.panel}</div>
            {p.pages && (
              <nav aria-label="Modes" className="mt-6 flex flex-col gap-1">
                {p.pages.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={p.activeId === item.id ? 'page' : undefined}
                    className={`border-r-2 px-3 py-2 text-sm ${
                      p.activeId === item.id ? 'border-accent font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
          </aside>
        </div>
      )

    case 'left-rail':
      return (
        <div className="lg:flex lg:min-h-screen">
          <aside className="border-rule px-4 py-6 lg:w-44 lg:shrink-0 lg:border-r">
            <Account {...p} />
            {p.pages && (
              <nav aria-label="Modes" className="mt-6 flex flex-col">
                {p.pages.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={p.activeId === item.id ? 'page' : undefined}
                    className={`border-b border-rule py-2 text-sm ${
                      p.activeId === item.id ? 'font-medium text-accent' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
          </aside>
          <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:py-12">
            <Heading title={p.title} banner={p.banner} />
            <div className="mt-6">{p.children}</div>
          </main>
        </div>
      )

    case 'top-tabs':
      return (
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
          <Heading title={p.title} banner={p.banner}>
            <div className="mt-2"><Account {...p} /></div>
          </Heading>
          {p.pages && (
            <nav aria-label="Modes" className="-mx-1 mt-6 flex gap-1 overflow-x-auto border-b border-rule">
              {p.pages.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={p.activeId === item.id ? 'page' : undefined}
                  className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm ${
                    p.activeId === item.id ? 'border-accent font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
          <div className="mt-6">{p.children}</div>
        </main>
      )

    case 'centered-tabs':
      return (
        <main className="mx-auto max-w-2xl px-4 py-10 text-center sm:px-6">
          <h1 className="font-serif text-3xl font-medium">{p.title}</h1>
          <div className="mt-2 flex justify-center"><Account {...p} /></div>
          {p.pages && (
            <nav aria-label="Modes" className="mt-6 flex flex-wrap justify-center gap-x-2 gap-y-1">
              {p.pages.map((item) => link(item, p.activeId === item.id, 'rounded-md px-3 py-1.5 text-sm bg-surface border border-rule'))}
            </nav>
          )}
          <div className="mt-8 text-left">
            <div className="mb-6">{p.banner}</div>
            {p.children}
          </div>
        </main>
      )

    case 'sticky-bar':
      return (
        <div>
          <div className="sticky top-0 z-10 border-b border-rule bg-paper/95 backdrop-blur">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
              <span className="font-serif text-lg font-medium">{p.title}</span>
              <Account {...p} />
            </div>
            {p.pages && (
              <nav aria-label="Modes" className="mx-auto flex max-w-3xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
                {p.pages.map((item) =>
                  link(item, p.activeId === item.id, `whitespace-nowrap rounded-md px-3 py-1 text-sm ${p.activeId === item.id ? 'bg-accent-soft' : ''}`),
                )}
              </nav>
            )}
          </div>
          <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <div className="mb-6">{p.banner}</div>
            {p.children}
          </main>
        </div>
      )

    case 'bottom-bar':
      return (
        <div className="pb-20">
          <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
            <Heading title={p.title} banner={p.banner}>
              <div className="mt-2"><Account {...p} /></div>
            </Heading>
            <div className="mt-6">{p.children}</div>
          </main>
          {p.pages && (
            <nav aria-label="Modes" className="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-surface">
              <div className="mx-auto flex max-w-3xl justify-between gap-1 overflow-x-auto px-2 py-2">
                {p.pages.map((item) =>
                  link(item, p.activeId === item.id, `whitespace-nowrap rounded-md px-2 py-1.5 text-xs sm:text-sm ${p.activeId === item.id ? 'bg-accent-soft' : ''}`),
                )}
              </div>
            </nav>
          )}
        </div>
      )

    case 'tiles':
      return (
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
          <Heading title={p.title} banner={p.banner}>
            <div className="mt-2"><Account {...p} /></div>
          </Heading>
          {p.pages && (
            <nav aria-label="Modes" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {p.pages.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={p.activeId === item.id ? 'page' : undefined}
                  className={`rounded-md border px-3 py-4 text-sm ${
                    p.activeId === item.id ? 'border-accent bg-accent-soft font-medium text-ink' : 'border-rule bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
          <div className="mt-8">{p.children}</div>
        </main>
      )

    case 'section-menu':
      return (
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
          <Heading title={p.title} banner={p.banner}>
            <div className="mt-2"><Account {...p} /></div>
          </Heading>
          {p.pages && (
            <div className="mt-6">
              <label htmlFor="section-select" className="block text-sm font-medium">Section</label>
              <select
                id="section-select"
                value={p.activeId ?? ''}
                onChange={(e) => {
                  window.location.hash = `#${e.target.value}`
                }}
                className="mt-1 w-full max-w-xs rounded-md border border-line-strong bg-surface px-3 py-2"
              >
                {p.pages.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </div>
          )}
          <div className="mt-8">{p.children}</div>
        </main>
      )

    case 'stacked':
      return (
        <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
          <Heading title={p.title} banner={p.banner}>
            <div className="mt-2"><Account {...p} /></div>
          </Heading>
          {p.pages && (
            <nav aria-label="Modes" className="mt-6 border-t border-rule">
              {p.pages.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={p.activeId === item.id ? 'page' : undefined}
                  className={`block border-b border-rule py-2 text-sm ${
                    p.activeId === item.id ? 'font-medium text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
          <div className="mt-8 border-t border-rule pt-8">{p.children}</div>
        </main>
      )
  }
}
