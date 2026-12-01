import { describe, expect, it } from 'vitest'
import { accountStore, PROFILE_KEY, PROFILES_KEY, TRACK_KEY } from '../../src/lib/account.ts'
import { parseRoute } from '../../src/lib/route.ts'

const memoryStorage = () => {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  }
}

describe('accountStore', () => {
  it('starts signed out, with no profiles and no chosen track', () => {
    const account = accountStore(memoryStorage())
    expect(account.current()).toBeNull()
    expect(account.profiles()).toEqual([])
    expect(account.selectedTrack()).toBeNull()
  })

  it('creating a profile signs in and keeps the name on this device', () => {
    const storage = memoryStorage()
    accountStore(storage).create('Ada')
    expect(accountStore(storage).current()).toBe('Ada')
    expect(accountStore(storage).profiles()).toEqual(['Ada'])
  })

  it('creating a profile with an existing name signs in without duplicating it', () => {
    const storage = memoryStorage()
    const account = accountStore(storage)
    account.create('Ada')
    account.signOut()
    account.create('Ada')
    expect(account.profiles()).toEqual(['Ada'])
    expect(account.current()).toBe('Ada')
  })

  it('signing out keeps the profile, so the learner can sign back in', () => {
    const storage = memoryStorage()
    const account = accountStore(storage)
    account.create('Ada')
    account.signOut()
    expect(account.current()).toBeNull()
    expect(account.profiles()).toEqual(['Ada'])
    account.signIn('Ada')
    expect(account.current()).toBe('Ada')
  })

  it('ignores stored profile data that is corrupt', () => {
    const storage = memoryStorage()
    storage.setItem(PROFILES_KEY, '{not json')
    expect(accountStore(storage).profiles()).toEqual([])
    storage.setItem(PROFILES_KEY, JSON.stringify([1, 'Ada']))
    expect(accountStore(storage).profiles()).toEqual(['Ada'])
  })

  it('keeps the chosen track', () => {
    const storage = memoryStorage()
    accountStore(storage).selectTrack('architect')
    expect(storage.getItem(TRACK_KEY)).toBe('architect')
    expect(accountStore(storage).selectedTrack()).toBe('architect')
  })

  it('does not throw when storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }
    const account = accountStore(blocked)
    expect(() => account.create('Ada')).not.toThrow()
    expect(() => account.signOut()).not.toThrow()
    expect(account.current()).toBeNull()
    expect(PROFILE_KEY).toBe('cca-profile-v1')
  })
})

describe('track routes', () => {
  it('#track opens the chosen track overview, and #home opens the common home page', () => {
    expect(parseRoute('#track')).toEqual({ page: 'track' })
    expect(parseRoute('#home')).toEqual({ page: 'home' })
    expect(parseRoute('')).toEqual({ page: 'home' })
  })
})
