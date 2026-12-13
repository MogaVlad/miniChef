'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useSavedRecipes } from '@/context/SavedRecipesContext'
import { recipePhoto } from '@/assets/categoryPhotos'
import type { Recipe } from '@/lib/recipes'

export default function ResultElement({ recipe, category }: { recipe: Recipe; category: string }) {
  const { user } = useAuth()
  const { saveRecipe, isRecipeSaved } = useSavedRecipes()
  const [open, setOpen] = useState(false)
  const saved = isRecipeSaved(recipe.name, category)

  function handleSave() {
    if (!user || saved) return
    const { name, prepTime, ingredients, prepDetails, photo } = recipe
    saveRecipe({ name, prepTime, ingredients, prepDetails, photo, category, isGenerated: true })
  }

  return (
    <article className={`flex flex-col sm:flex-row gap-4 sm:gap-6 p-4 sm:p-5 bg-white shadow-md rounded-lg border-2 ${open ? 'border-main' : 'border-transparent'}`}>
      <Image
        className='w-full h-[200px] sm:w-[220px] sm:h-[220px] object-cover rounded shrink-0'
        src={recipePhoto(category, recipe.photo)}
        alt=''
      />
      <div className='flex flex-col gap-3 w-full min-w-0'>
        <div className='flex flex-wrap justify-between items-baseline gap-x-4 gap-y-1'>
          <h2 className='text-2xl sm:text-3xl font-semibold'>{recipe.name}</h2>
          <p className='text-main font-semibold whitespace-nowrap'>{recipe.prepTime}</p>
        </div>
        <p className='text-gray-600'>{recipe.description}</p>

        <h3 className='font-semibold'>Ingredients</h3>
        <ul className='list-disc pl-5 grid sm:grid-cols-2 gap-x-8 gap-y-1 text-gray-700'>
          {recipe.ingredients.map((item, i) => <li key={i}>{item}</li>)}
        </ul>

        {open && (
          <>
            <h3 className='font-semibold'>Preparation</h3>
            <p className='max-w-3xl text-gray-700 whitespace-pre-line leading-relaxed'>{recipe.prepDetails}</p>
          </>
        )}

        <div className='flex flex-wrap gap-3 mt-auto pt-2 sm:self-end items-center'>
          {!user ? (
            <Link
              href='/login'
              className='border-2 px-4 sm:px-6 py-2 rounded font-semibold text-sm sm:text-base text-main border-main hover:bg-main hover:text-white transition-colors'
            >
              Log in to save
            </Link>
          ) : (
            <button
              onClick={handleSave}
              disabled={saved}
              className={`border-2 px-4 sm:px-6 py-2 rounded font-semibold text-sm sm:text-base transition-colors ${
                saved
                  ? 'bg-gray-200 text-gray-600 border-gray-200 cursor-default'
                  : 'bg-white text-main border-main hover:bg-main hover:text-white'
              }`}
            >
              {saved ? 'Saved ✓' : 'Save recipe'}
            </button>
          )}
          <button
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            className={`border-2 border-main px-4 sm:px-6 py-2 rounded font-semibold text-sm sm:text-base ${open ? 'bg-white text-main' : 'bg-main text-white'}`}
          >
            {open ? 'Close' : 'Preparation'}
          </button>
        </div>
      </div>
    </article>
  )
}
