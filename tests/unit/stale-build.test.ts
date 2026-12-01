import { describe, expect, it } from 'vitest'
import { isStaleBuildError } from '../../src/lib/stale-build.ts'

describe('isStaleBuildError', () => {
  it('recognises a failed module import from each browser family', () => {
    expect(isStaleBuildError(new TypeError('Failed to fetch dynamically imported module: /assets/architect-x.js'))).toBe(true)
    expect(isStaleBuildError(new TypeError('error loading dynamically imported module'))).toBe(true)
    expect(isStaleBuildError(new TypeError('Importing a module script failed.'))).toBe(true)
  })

  it('ignores other errors, so real failures still show the message', () => {
    expect(isStaleBuildError(new Error('Failed to fetch dynamically imported module'))).toBe(false)
    expect(isStaleBuildError(new TypeError('Cannot read properties of undefined'))).toBe(false)
    expect(isStaleBuildError('dynamically imported module')).toBe(false)
  })
})
