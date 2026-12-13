// Records the saved recipes the demo shows. It asks the real model with the app's own prompt:
//   npm run record              records the ones that are missing
//   npm run record -- --all     records all of them again
// It needs GEMINI_KEY in .env and makes one request for each example. Without a key, it can ask a
// running copy of the app instead: npm run record -- --from=http://localhost:3000
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { askGemini } from '../src/lib/gemini.ts'
import { REJECTION_MESSAGES, type CategoryKey, type ModelAnswer, type Rejection } from '../src/lib/recipes.ts'

const FILE = new URL('../src/data/saved-recipes.json', import.meta.url)

const REQUESTS: [CategoryKey, string[]][] = [
  ['breakfast', ['eggs', 'milk', 'flour', 'blueberries']],
  ['soups', ['tomatoes', 'garlic', 'basil', 'cream']],
  ['salads', ['spinach', 'cherry tomatoes', 'feta', 'olives']],
  ['dinner', ['chicken', 'rice', 'lemon']],
  ['desserts', ['dark chocolate', 'raspberries', 'butter', 'eggs']],
  ['quick_and_easy', ['bread', 'avocado', 'eggs']],
  ['lunch', ['tortillas', 'turkey', 'cheese', 'lettuce']],
  ['vegetarian', ['chickpeas', 'sweet potato', 'avocado', 'rice']],
  // Two requests the model should refuse.
  ['soups', ['tomatoes', 'bricks']],
  ['vegetarian', ['beef', 'carrots']],
]

const from = process.argv.find(a => a.startsWith('--from='))?.slice('--from='.length)
const apiKey = process.env.GEMINI_KEY
if (!from && !apiKey) throw new Error('GEMINI_KEY is missing from .env')

async function askApp(ingredients: string[], category: CategoryKey): Promise<ModelAnswer> {
  const res = await fetch(new URL('/api/generate-recipes', from), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients: ingredients.join(', '), category, fresh: true }),
  })
  const body = await res.json()
  if (body.source !== 'ai') throw new Error(`The AI didn't answer (${body.notice ?? body.error})`)
  if (body.recipes) return { status: 'ok', recipes: body.recipes }
  const [status] = Object.entries(REJECTION_MESSAGES).find(([, message]) => message === body.rejected)!
  return { status: status as Rejection }
}

const all = process.argv.includes('--all')
const before: any[] = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : []
const after: any[] = []

for (const [category, ingredients] of REQUESTS) {
  const known = before.find(e => e.category === category && e.ingredients.join() === ingredients.join())
  if (known && !all) {
    after.push(known)
    continue
  }
  const answer = from ? await askApp(ingredients, category) : (await askGemini(ingredients, category, apiKey!)).answer
  after.push({
    category,
    ingredients,
    recordedAt: new Date().toISOString().slice(0, 10),
    status: answer.status,
    recipes: answer.status === 'ok' ? answer.recipes : [],
  })
  console.log(category, ingredients.join(', '), '->', answer.status)
  // Save after each one, so a later failure doesn't lose it.
  writeFileSync(FILE, JSON.stringify(after, null, 2) + '\n')
}
writeFileSync(FILE, JSON.stringify(after, null, 2) + '\n')
