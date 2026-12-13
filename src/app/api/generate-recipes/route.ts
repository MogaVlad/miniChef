import { NextRequest, NextResponse } from 'next/server'
import { exampleFor, findExample } from '@/lib/examples'
import { askGemini } from '@/lib/gemini'
import { allowRequest } from '@/lib/rateLimit'
import { isCategory, readIngredients, REJECTION_MESSAGES, type CategoryKey, type RecipeResponse } from '@/lib/recipes'

export const maxDuration = 60

const reply = (body: RecipeResponse, status = 200) => NextResponse.json(body, { status })

/** When the AI can't answer, show the category's saved example and say that it isn't theirs. */
function fallback(category: CategoryKey, reason: string) {
  const example = exampleFor(category)
  if (!example) return reply({ error: `${reason} Please try again later.` }, 503)
  return reply({
    source: 'fallback',
    recipes: example.recipes,
    recordedAt: example.recordedAt,
    ingredients: example.ingredients,
    notice: reason,
  })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const read = readIngredients(body?.ingredients)
  if ('error' in read) return reply(read, 400)
  const category = body?.category
  if (!isCategory(category)) return reply({ error: 'Please choose a category.' }, 400)

  const example = body?.fresh === true ? undefined : findExample(read.ingredients, category)
  if (example) {
    return example.status === 'ok'
      ? reply({ source: 'saved', recipes: example.recipes, recordedAt: example.recordedAt })
      : reply({ source: 'saved', rejected: REJECTION_MESSAGES[example.status] })
  }

  const apiKey = process.env.GEMINI_KEY
  if (!apiKey) return fallback(category, "The AI isn't connected here.")

  const visitor = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
  if (!allowRequest(visitor)) return fallback(category, "You've reached the limit of 8 requests in 10 minutes.")

  try {
    const { answer } = await askGemini(read.ingredients, category, apiKey)
    return answer.status === 'ok'
      ? reply({ source: 'ai', recipes: answer.recipes })
      : reply({ source: 'ai', rejected: REJECTION_MESSAGES[answer.status] })
  } catch (err: any) {
    console.error('Recipe generation failed:', err?.message || err)
    return fallback(category, 'The AI is busy right now.')
  }
}
