// A tab opened before a new deploy still points at the old track file, which the server has removed.
// Browsers report that as a failed module import. Matches Chrome, Firefox and Safari wording.
export const isStaleBuildError = (error: unknown) =>
  error instanceof TypeError && /dynamically imported module|Importing a module script failed/i.test(error.message)
