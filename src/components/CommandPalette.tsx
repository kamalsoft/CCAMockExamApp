import { useEffect, useState } from 'react'

export type PaletteItem = { label: string; href: string; group: string }

// Ctrl+K (or Cmd+K) opens a search of sections and domains. Enter goes to the highlighted item.
export function CommandPalette({ items }: { items: PaletteItem[] }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const shown = items.filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
        setQuery('')
        setIndex(0)
      } else if (open && e.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  const go = (item: PaletteItem | undefined) => {
    if (!item) return
    window.location.hash = item.href
    setOpen(false)
  }

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center bg-ink/30 px-4 pt-24" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Go to a section or domain"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-md border border-line-strong bg-surface"
      >
        <input
          type="search"
          autoFocus
          aria-label="Search sections and domains"
          aria-controls="palette-results"
          aria-activedescendant={shown[index] ? `palette-${index}` : undefined}
          placeholder="Go to a section or domain"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setIndex((i) => Math.min(i + 1, shown.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setIndex((i) => Math.max(i - 1, 0))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              go(shown[index])
            }
          }}
          className="w-full rounded-t-md border-b border-rule bg-surface px-4 py-3 focus:outline-none"
        />
        <ul id="palette-results" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto py-2">
          {shown.length === 0 && <li className="px-4 py-2 text-sm text-muted">Nothing matches. Try another word.</li>}
          {shown.map((item, i) => (
            <li
              key={item.href}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === index}
              onMouseEnter={() => setIndex(i)}
              onClick={() => go(item)}
              className={`flex cursor-pointer justify-between px-4 py-2 text-sm ${i === index ? 'bg-accent-soft text-ink' : 'text-ink-soft'}`}
            >
              <span>{item.label}</span>
              <span className="text-muted">{item.group}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
