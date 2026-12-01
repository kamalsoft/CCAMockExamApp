// A local profile: a name kept in this browser's localStorage. There is no password and no server,
// so a profile is a label on this device, not a login.
export const PROFILE_KEY = 'cca-profile-v1'
export const PROFILES_KEY = 'cca-profiles-v1'
export const TRACK_KEY = 'cca-track-v1'

type StorageLike = { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

export function accountStore(custom?: StorageLike) {
  // Looked up lazily: even reading localStorage throws when site data is blocked.
  const storage = () => custom ?? (globalThis as unknown as { localStorage: StorageLike }).localStorage
  const read = (key: string) => {
    try {
      return storage().getItem(key)
    } catch {
      return null
    }
  }
  const write = (key: string, value: string) => {
    try {
      storage().setItem(key, value)
    } catch {
      // Storage blocked: the choice lasts until the page reloads.
    }
  }
  const profiles = (): string[] => {
    try {
      const parsed: unknown = JSON.parse(read(PROFILES_KEY) ?? '[]')
      return Array.isArray(parsed) ? parsed.filter((n): n is string => typeof n === 'string') : []
    } catch {
      return []
    }
  }
  return {
    profiles,
    /** The signed-in profile name, or null when nobody is signed in. */
    current: (): string | null => read(PROFILE_KEY) || null,
    /** Creates a profile if the name is new, then signs in. The name must already be trimmed and non-empty. */
    create(name: string) {
      const names = profiles()
      if (!names.includes(name)) write(PROFILES_KEY, JSON.stringify([...names, name]))
      write(PROFILE_KEY, name)
    },
    signIn: (name: string) => write(PROFILE_KEY, name),
    signOut() {
      try {
        storage().removeItem(PROFILE_KEY)
      } catch {
        // Nothing stored, nothing to clear.
      }
    },
    selectedTrack: (): string | null => read(TRACK_KEY) || null,
    selectTrack: (trackId: string) => write(TRACK_KEY, trackId),
  }
}
