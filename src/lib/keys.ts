// Keyboard answering. Digits 1 to 5 choose the matching option; Enter submits or continues in the drill.

export const OPTION_KEYS = ['1', '2', '3', '4', '5']

// The option a digit key chooses, or null when the key is not an option of this question.
export function optionForKey(key: string, options: { key: string }[]): string | null {
  const index = OPTION_KEYS.indexOf(key)
  return index >= 0 && index < options.length ? options[index].key : null
}

// Typing into a text field, a select or a button must not answer the question.
export function isAnswerTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return true
  if (target.isContentEditable) return false
  if (target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return false
  if (target.tagName === 'INPUT') return ['radio', 'checkbox'].includes((target as HTMLInputElement).type)
  return target.tagName !== 'BUTTON' && target.tagName !== 'A'
}
