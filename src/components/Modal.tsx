'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { categoryPhotos } from '@/assets/categoryPhotos'
import { useIngredientsContext } from '@/context/IngredientsContext'
import { CATEGORIES, readIngredients, type CategoryKey } from '@/lib/recipes'
import { resultsHref } from '@/lib/examples'

/** Step two of the search: pick a category for the ingredients. */
export default function Modal() {
  const { ingredients, modalOpen, setModalOpen } = useIngredientsContext()
  const [selected, setSelected] = useState<CategoryKey | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (modalOpen) dialog.current?.showModal()
    else dialog.current?.close()
  }, [modalOpen])

  function create() {
    const read = readIngredients(ingredients)
    if (!selected || 'error' in read) return
    setModalOpen(false)
    router.push(resultsHref(read.ingredients, selected))
  }

  return (
    <dialog
      ref={dialog}
      onClose={() => setModalOpen(false)}
      onClick={e => { if (e.target === dialog.current) setModalOpen(false) }}
      aria-labelledby='category-title'
      className='m-auto w-[calc(100%-2rem)] max-w-5xl max-h-[92vh] rounded-lg bg-white text-black p-0 backdrop:bg-black/50'
    >
      <div className='relative flex flex-col items-center p-4 sm:p-8'>
        <button
          onClick={() => setModalOpen(false)}
          aria-label='Close'
          className='absolute right-3 top-2 w-10 h-10 text-2xl text-gray-600 hover:text-main'
        >
          &times;
        </button>
        <h2 id='category-title' className='text-2xl sm:text-4xl font-semibold text-center'>Select your category</h2>
        <p className='text-gray-600 mt-2 mb-5 text-center break-words max-w-full'>For: {ingredients}</p>

        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 w-full max-w-4xl'>
          {CATEGORIES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setSelected(key)}
              aria-pressed={selected === key}
              className={`relative group overflow-hidden rounded border-4 aspect-[4/3] md:aspect-square ${selected === key ? 'border-main' : 'border-white'}`}
            >
              <Image
                className='object-cover transition-all duration-300 group-hover:brightness-75'
                src={categoryPhotos[key][0]}
                alt=''
                fill
                sizes='(min-width: 768px) 220px, 45vw'
              />
              <span className={`absolute bottom-3 inset-x-3 py-1.5 rounded-md text-white text-center transition-colors ${selected === key ? 'bg-[#B63C10]' : 'bg-black/70'}`}>
                {label}
              </span>
            </button>
          ))}
        </div>

        <button
          onClick={create}
          disabled={!selected}
          className='mt-6 bg-main disabled:bg-gray-400 text-white font-semibold rounded px-6 sm:px-8 py-2.5 text-base sm:text-lg disabled:cursor-not-allowed'
        >
          {selected ? 'Create recipes' : 'Select a category first'}
        </button>
      </div>
    </dialog>
  )
}
