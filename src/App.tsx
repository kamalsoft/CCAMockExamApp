import { useState, useSyncExternalStore } from 'react'
import tracksFile from '../content/tracks.json'
import { hasContent } from './content.ts'
import { accountStore } from './lib/account.ts'
import { parseRoute } from './lib/route.ts'
import { TracksSchema } from './lib/schema.ts'
import { SignIn } from './pages/SignIn.tsx'
import { Start } from './pages/Start.tsx'
import { TrackView } from './pages/TrackView.tsx'

const { tracks } = TracksSchema.parse(tracksFile)
const account = accountStore()

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function App() {
  const route = parseRoute(useSyncExternalStore(subscribe, () => window.location.hash))
  const [name, setName] = useState(() => account.current())
  const [trackId, setTrackId] = useState(() => account.selectedTrack())

  const selectTrack = (id: string) => {
    account.selectTrack(id)
    setTrackId(id)
    window.location.hash = '#track'
  }
  const signOut = () => {
    account.signOut()
    setName(null)
  }

  // Nobody signed in: the app shows sign-in for every route.
  if (!name) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <h1 className="font-serif text-3xl font-medium">Claude Partner Academy Practice</h1>
        <div className="mt-8">
          <SignIn account={account} onSignedIn={setName} />
        </div>
      </main>
    )
  }

  const track = tracks.find((t) => t.id === trackId)
  // No path chosen (or one without content yet): the common home page.
  if (route.page === 'home' || !track || !hasContent(track.id)) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="font-serif text-3xl font-medium">Claude Partner Academy Practice</h1>
        <div className="mt-8">
          <Start name={name} tracks={tracks} onSelect={selectTrack} onSignOut={signOut} />
        </div>
      </main>
    )
  }

  return (
    <TrackView
      key={track.id}
      track={track}
      route={route}
      name={name}
      onChangeTrack={() => {
        window.location.hash = '#home'
      }}
      onSignOut={signOut}
    />
  )
}

export default App
