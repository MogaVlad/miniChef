// What a recipe looks like, the categories, and the checks on what goes to and comes back from the model.

export const CATEGORIES = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'soups', label: 'Soups' },
  { key: 'salads', label: 'Salads' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'desserts', label: 'Desserts' },
  { key: 'quick_and_easy', label: 'Quick & Easy' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'vegetarian', label: 'Vegetarian' },
] as const

export type CategoryKey = (typeof CATEGORIES)[number]['key']

export function isCategory(value: unknown): value is CategoryKey {
  return CATEGORIES.some(c => c.key === value)
}

export function categoryLabel(key: string): string {
  return CATEGORIES.find(c => c.key === key)?.label ?? key
}

export interface Recipe {
  name: string
  description: string
  prepTime: string
  ingredients: string[]
  prepDetails: string
  /** Which of the category's photos to show (see assets/categoryPhotos.ts). */
  photo?: number
}

export type Rejection = 'not_food' | 'wrong_category' | 'too_vague'

export type ModelAnswer = { status: 'ok'; recipes: Recipe[] } | { status: Rejection }

export const REJECTION_MESSAGES: Record<Rejection, string> = {
  not_food: 'Some of these are not food ingredients. Please enter real ingredients.',
  wrong_category: "These ingredients don't fit the category you chose. Try another category.",
  too_vague: 'Please name more specific ingredients.',
}

/** What the API sends back to the results page. */
export type RecipeResponse =
  | { source: 'ai' | 'saved' | 'fallback'; recipes: Recipe[]; recordedAt?: string; ingredients?: string[]; notice?: string }
  | { rejected: string; source: 'ai' | 'saved' }
  | { error: string }

export const MAX_INGREDIENTS = 20
export const MAX_INGREDIENT_LENGTH = 40

/** Splits "eggs, Flour ,eggs" into ["eggs", "Flour"], or explains what is wrong with it. */
export function readIngredients(input: unknown): { ingredients: string[] } | { error: string } {
  if (typeof input !== 'string') return { error: 'Please enter at least one ingredient.' }
  const seen = new Set<string>()
  const ingredients: string[] = []
  for (const part of input.split(/[,\n]/)) {
    const item = part.replace(/\s+/g, ' ').trim()
    if (!item || seen.has(item.toLowerCase())) continue
    seen.add(item.toLowerCase())
    ingredients.push(item)
  }
  if (ingredients.length === 0) return { error: 'Please enter at least one ingredient.' }
  if (ingredients.length > MAX_INGREDIENTS) return { error: `Please enter at most ${MAX_INGREDIENTS} ingredients.` }
  if (ingredients.some(i => i.length > MAX_INGREDIENT_LENGTH)) {
    return { error: 'Please separate your ingredients with commas.' }
  }
  return { ingredients }
}

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const parts = []
  if (hours) parts.push(`${hours} hour${hours === 1 ? '' : 's'}`)
  if (minutes || !hours) parts.push(`${minutes} minute${minutes === 1 ? '' : 's'}`)
  return parts.join(' ')
}

// Gemini sometimes puts real line breaks or tabs inside JSON strings, which JSON.parse rejects.
// This escapes control characters, but only inside string values.
export function escapeControlCharsInStrings(json: string): string {
  let out = ''
  let inString = false
  let escaped = false
  for (const ch of json) {
    const code = ch.charCodeAt(0)
    if (inString && !escaped && code < 0x20) {
      out += '\\u' + code.toString(16).padStart(4, '0')
      continue
    }
    if (escaped) escaped = false
    else if (inString && ch === '\\') escaped = true
    else if (ch === '"') inString = !inString
    out += ch
  }
  return out
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0

/** Turns the model's JSON into recipes. Throws if it doesn't have the shape the page needs. */
export function parseModelAnswer(text: string): ModelAnswer {
  const raw = JSON.parse(escapeControlCharsInStrings(text.trim()))
  if (raw?.status in REJECTION_MESSAGES) return { status: raw.status }
  if (raw?.status !== 'ok' || !Array.isArray(raw.recipes) || raw.recipes.length === 0) {
    throw new Error('The answer has no recipes')
  }

  const recipes = raw.recipes.map((r: any): Recipe => {
    const steps: { text: string; minutes: number }[] = Array.isArray(r?.steps) ? r.steps : []
    const complete =
      isText(r?.title) && isText(r.description) &&
      Array.isArray(r.ingredients) && r.ingredients.length > 0 && r.ingredients.every(isText) &&
      steps.length > 0 && steps.every(s => isText(s?.text) && Number.isInteger(s.minutes) && s.minutes > 0)
    if (!complete) throw new Error('A recipe in the answer is incomplete')

    return {
      name: r.title.trim(),
      description: r.description.trim(),
      // Added up here, so the total always matches the steps.
      prepTime: formatMinutes(steps.reduce((sum, s) => sum + s.minutes, 0)),
      ingredients: r.ingredients.map((i: string) => i.trim()),
      prepDetails: steps
        .map((s, i) => `${i + 1}. ${s.text.trim().replace(/^\d+[.)]\s*/, '').replace(/\.+$/, '')} (${s.minutes} min).`)
        .join('\n'),
    }
  })
  return { status: 'ok', recipes }
}
