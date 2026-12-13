import { beforeEach, expect, it, vi } from 'vitest'
import { checkPassword, readAccounts, upgradeOldAccounts, withPassword } from '@/lib/localAccounts'
import { validateRecipeContent } from '@/lib/moderation'

beforeEach(() => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  })
})

const person = { id: '1', email: 'a@example.com', firstName: 'A', lastName: 'B', createdAt: '' }

it('checks a password without storing it', async () => {
  const account = await withPassword(person, 'Secret1!')
  expect(JSON.stringify(account)).not.toContain('Secret1!')
  expect(await checkPassword(account, 'Secret1!')).toBe(true)
  expect(await checkPassword(account, 'secret1!')).toBe(false)
  expect(await checkPassword(person, '')).toBe(false)
})

it('replaces passwords that earlier versions stored', async () => {
  localStorage.setItem('mock_auth_users', JSON.stringify([{ ...person, password: 'Secret1!' }]))
  await upgradeOldAccounts()
  expect(localStorage.getItem('mock_auth_users')).not.toContain('Secret1!')
  expect(await checkPassword(readAccounts()[0], 'Secret1!')).toBe(true)
})

it('blocks whole bad words only', () => {
  const recipe = (name: string) => validateRecipeContent({ name, ingredients: ['bass'], prepDetails: 'Cook.' }).valid
  expect(recipe('Glass noodle salad')).toBe(true)
  expect(recipe('Stupid soup')).toBe(false)
})
