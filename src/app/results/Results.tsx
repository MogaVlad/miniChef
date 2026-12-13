'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import ResultElement from '@/components/ResultElement'
import { formatDate } from '@/lib/formatDate'
import { categoryLabel, type RecipeResponse } from '@/lib/recipes'

const NO_ANSWER: RecipeResponse = { error: "We couldn't reach the recipe service. Please try again." }

export default function Results() {
  const params = useSearchParams()
  const category = params.get('selectedCategory') ?? ''
  const ingredients = params.get('ingredients') ?? ''

  // A new key starts over with a new request.
  return <Answer key={`${category}|${ingredients}`} category={category} ingredients={ingredients} />
}

function Answer({ category, ingredients }: { category: string; ingredients: string }) {
  // "fresh" skips the saved answer and asks the AI again.
  const [fresh, setFresh] = useState(false)
  const [answer, setAnswer] = useState<RecipeResponse | null>(null)

  useEffect(() => {
    const request = new AbortController()
    fetch('/api/generate-recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients, category, fresh }),
      signal: request.signal,
    })
      .then(res => res.json())
      .then(setAnswer)
      .catch(() => { if (!request.signal.aborted) setAnswer(NO_ANSWER) })
    return () => request.abort()
  }, [ingredients, category, fresh])

  function askAgain() {
    setAnswer(null)
    setFresh(true)
  }

  return (
    <main className='bg-gray-200 text-black'>
      <div className='container mx-auto flex flex-col items-center gap-6 px-4 py-8 md:py-12 min-h-[calc(100vh-60px-100px)]'>
        <div className='w-full bg-main rounded-lg py-6 md:py-8 px-4 md:px-6 text-center shadow-md'>
          <h1 className='text-2xl sm:text-3xl md:text-4xl font-semibold text-white'>
            {category ? `Your recipes: ${categoryLabel(category)}` : 'Your recipes'}
          </h1>
          {ingredients && <p className='text-white mt-2 text-base md:text-lg break-words'>Based on: {ingredients}</p>}
        </div>

        {!answer && (
          <div className='flex flex-col items-center gap-4 py-12' role='status' aria-live='polite'>
            <div className='w-14 h-14 md:w-16 md:h-16 border-4 border-gray-300 border-t-main rounded-full animate-spin' />
            <p className='text-gray-700 text-base md:text-lg'>Cooking up your recipes… this can take up to 20 seconds.</p>
          </div>
        )}

        {answer && 'error' in answer && <Message title='Something went wrong' text={answer.error} />}
        {answer && 'rejected' in answer && <Message title="We can't cook with that" text={answer.rejected} />}

        {answer && 'recipes' in answer && (
          <>
            {answer.source === 'saved' && (
              <Note>
                <p>
                  <b>Saved example.</b> The AI wrote these recipes for this exact list{answer.recordedAt && ` on ${formatDate(answer.recordedAt)}`}.
                </p>
                <button onClick={askAgain} className='self-start sm:self-auto text-[#B63C10] font-semibold underline whitespace-nowrap'>
                  Ask the AI for new ones
                </button>
              </Note>
            )}
            {answer.source === 'fallback' && (
              <Note>
                <p>
                  <b>{answer.notice}</b> These are not for your ingredients. They are a saved example made with: {answer.ingredients?.join(', ')}.
                </p>
              </Note>
            )}
            <div className='flex flex-col gap-6 md:gap-8 w-full'>
              {answer.recipes.map((recipe, i) => (
                <ResultElement key={recipe.name} recipe={{ ...recipe, photo: recipe.photo ?? i }} category={category} />
              ))}
            </div>
            <p className='text-sm text-gray-600 text-center'>
              AI wrote these recipes and nobody has tested them. The photos show the category, not the exact dish.
            </p>
          </>
        )}

        {answer && (
          <Link href='/' className='text-gray-700 hover:text-main font-semibold'>
            ‹ Try other ingredients
          </Link>
        )}
      </div>
    </main>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div role='status' className='w-full flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-white border-l-4 border-main rounded px-4 py-3 text-gray-800'>
      {children}
    </div>
  )
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div role='alert' className='flex flex-col gap-3 w-full items-center text-center bg-white shadow-md rounded-lg px-4 py-10'>
      <h2 className='text-xl md:text-2xl font-semibold text-gray-800'>{title}</h2>
      <p className='text-base md:text-lg text-gray-600 max-w-xl'>{text}</p>
    </div>
  )
}
