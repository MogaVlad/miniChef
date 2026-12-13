// Accounts for when Supabase isn't set up, such as in the online demo. They exist only in the
// visitor's own browser. Passwords are never stored, only a salted PBKDF2 hash.

export const DEMO_USER_ID = 'demo'

export interface LocalAccount {
  id: string
  email: string
  firstName: string
  lastName: string
  createdAt: string
  salt?: string
  hash?: string
}

const ACCOUNTS_KEY = 'mock_auth_users'
const SESSION_KEY = 'mock_auth_session'
const ITERATIONS = 210_000

const toHex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

async function hashPassword(password: string, salt: string): Promise<string> {
  const encode = (s: string) => new TextEncoder().encode(s)
  const key = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encode(salt), iterations: ITERATIONS }, key, 256)
  return toHex(new Uint8Array(bits))
}

export async function withPassword<T extends object>(account: T, password: string): Promise<T & { salt: string; hash: string }> {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  return { ...account, salt, hash: await hashPassword(password, salt) }
}

export async function checkPassword(account: LocalAccount, password: string): Promise<boolean> {
  return !!account.salt && !!account.hash && (await hashPassword(password, account.salt)) === account.hash
}

export function readAccounts(): LocalAccount[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
  } catch { return [] }
}

export function writeAccounts(accounts: LocalAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

/** Earlier versions kept the password itself. Replace it with a hash. */
export async function upgradeOldAccounts() {
  const accounts = readAccounts() as (LocalAccount & { password?: string })[]
  if (!accounts.some(a => a.password !== undefined)) return
  writeAccounts(await Promise.all(accounts.map(({ password, ...account }) =>
    password === undefined ? account : withPassword(account, password))))
}

export function readSession(): LocalAccount | undefined {
  const id = localStorage.getItem(SESSION_KEY)
  return id ? readAccounts().find(a => a.id === id) : undefined
}

export function writeSession(id: string | null) {
  if (id) localStorage.setItem(SESSION_KEY, id)
  else localStorage.removeItem(SESSION_KEY)
}

export function createDemoAccount(): LocalAccount {
  const demo: LocalAccount = {
    id: DEMO_USER_ID,
    email: 'demo@example.com',
    firstName: 'Demo',
    lastName: 'Cook',
    createdAt: new Date().toISOString(),
  }
  const accounts = readAccounts()
  const existing = accounts.find(a => a.id === DEMO_USER_ID)
  if (existing) return existing
  writeAccounts([...accounts, demo])
  return demo
}
