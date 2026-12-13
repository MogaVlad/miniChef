import saved from '../data/saved-recipes.json'
import { isCategory, type CategoryKey, type Recipe, type Rejection } from './recipes'

/** A real answer from the model, recorded with `npm run record`. */
export interface Example {
  ingredients: string[]
  category: CategoryKey
  recordedAt: string
  status: 'ok' | Rejection
  recipes: Recipe[]
}

export const EXAMPLES: Example[] = (saved as any[]).filter(e => isCategory(e.category))

/** The examples that have recipes, one for each category. */
export const RECIPE_EXAMPLES = EXAMPLES.filter(e => e.status === 'ok')

const sameList = (a: string[], b: string[]) => {
  const key = (list: string[]) => list.map(i => i.toLowerCase()).sort().join('|')
  return key(a) === key(b)
}

/** The saved answer for exactly this request, if there is one. Order and capitals don't matter. */
export function findExample(ingredients: string[], category: CategoryKey): Example | undefined {
  return EXAMPLES.find(e => e.category === category && sameList(e.ingredients, ingredients))
}

export function exampleFor(category: CategoryKey): Example | undefined {
  return RECIPE_EXAMPLES.find(e => e.category === category)
}

export function resultsHref(ingredients: string[], category: CategoryKey): string {
  return '/results?' + new URLSearchParams({ ingredients: ingredients.join(', '), selectedCategory: category })
}
