import { describe, expect, it } from 'vitest'
import { escapeControlCharsInStrings, formatMinutes, parseModelAnswer, readIngredients } from '@/lib/recipes'

describe('readIngredients', () => {
  it('splits, trims and removes repeats', () => {
    expect(readIngredients(' eggs, Flour ,eggs,, salt & pepper')).toEqual({ ingredients: ['eggs', 'Flour', 'salt & pepper'] })
  })
  it('refuses nothing, too much and very long text', () => {
    for (const bad of [undefined, 5, '', ' , ', 'x'.repeat(41), Array.from({ length: 21 }, (_, i) => `item ${i}`).join()]) {
      expect(readIngredients(bad)).toHaveProperty('error')
    }
  })
})

it('writes times the way people say them', () => {
  expect([5, 60, 61, 125].map(formatMinutes)).toEqual(['5 minutes', '1 hour', '1 hour 1 minute', '2 hours 5 minutes'])
})

it('repairs line breaks inside strings and leaves the rest alone', () => {
  const broken = '{\n"a": "one\ntwo \\"three\\"\t"}'
  expect(JSON.parse(escapeControlCharsInStrings(broken))).toEqual({ a: 'one\ntwo "three"\t' })
})

describe('parseModelAnswer', () => {
  const recipe = {
    title: 'Soup', description: 'A soup.', ingredients: ['500 g tomatoes'],
    steps: [{ text: '1. Chop the tomatoes.', minutes: 10 }, { text: 'Simmer', minutes: 55 }],
  }
  const answer = (recipes: unknown) => JSON.stringify({ status: 'ok', recipes })

  it('numbers the steps and adds up the time', () => {
    const parsed = parseModelAnswer(answer([recipe]))
    expect(parsed).toEqual({
      status: 'ok',
      recipes: [{
        name: 'Soup', description: 'A soup.', prepTime: '1 hour 5 minutes', ingredients: ['500 g tomatoes'],
        prepDetails: '1. Chop the tomatoes (10 min).\n2. Simmer (55 min).',
      }],
    })
  })
  it('passes on a refusal', () => {
    expect(parseModelAnswer('{"status":"not_food","recipes":[]}')).toEqual({ status: 'not_food' })
  })
  it('refuses broken or incomplete answers', () => {
    const bad = ['nonsense', 'null', '[]', '{}', answer([]), answer([null]), answer([{ ...recipe, steps: [] }]),
      answer([{ ...recipe, ingredients: 'tomatoes' }]), answer([{ ...recipe, steps: [{ text: 'Chop', minutes: -1 }] }])]
    for (const text of bad) expect(() => parseModelAnswer(text), text).toThrow()
  })
})
