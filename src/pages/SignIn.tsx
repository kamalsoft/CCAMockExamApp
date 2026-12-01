import { useState, type FormEvent } from 'react'
import { button, secondary } from '../components/QuestionCard.tsx'
import type { accountStore } from '../lib/account.ts'

type Account = ReturnType<typeof accountStore>

// Shown until someone is signed in. Sign in to an existing profile on this device, or create one.
export function SignIn({ account, onSignedIn }: { account: Account; onSignedIn: (name: string) => void }) {
  const [draft, setDraft] = useState('')
  const existing = account.profiles()

  const create = (e: FormEvent) => {
    e.preventDefault()
    const name = draft.trim()
    if (!name) return
    account.create(name)
    onSignedIn(name)
  }

  const signIn = (name: string) => {
    account.signIn(name)
    onSignedIn(name)
  }

  return (
    <div className="space-y-10">
      <h2 className="font-serif text-xl font-medium">Sign in to continue</h2>

      {existing.length > 0 && (
        <section aria-labelledby="sign-in-heading" className="space-y-3">
          <h3 id="sign-in-heading" className="text-sm font-medium text-muted">Sign in to a profile on this device</h3>
          <div className="flex flex-wrap gap-2">
            {existing.map((name) => (
              <button key={name} type="button" onClick={() => signIn(name)} className={secondary}>
                Sign in as {name}
              </button>
            ))}
          </div>
        </section>
      )}

      <form onSubmit={create} className="space-y-3 border-t border-rule pt-8">
        <label htmlFor="name" className="block text-sm font-medium">What should we call you?</label>
        <input
          id="name"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 focus:border-accent focus:outline-none"
          autoFocus
        />
        <button type="submit" className={button} disabled={!draft.trim()}>
          Continue
        </button>
      </form>
    </div>
  )
}
