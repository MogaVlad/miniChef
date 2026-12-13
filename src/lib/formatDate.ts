/** "13 December 2026". The language and time zone are fixed, so the server and the browser agree. */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}
