'use client'

import { useIngredientsContext } from "@/context/IngredientsContext";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RECIPE_EXAMPLES, resultsHref } from "@/lib/examples";
import { categoryLabel, readIngredients } from "@/lib/recipes";
import banner from "../assets/banner.jpg";

const PROMPTS = [
  'Try: chicken, rice, lemon',
  'Try: eggs, spinach, parmesan',
  'Try: tomatoes, basil, garlic',
];

const SUGGESTIONS = ['eggs', 'flour', 'tomatoes', 'onion', 'garlic', 'chicken'];

export default function Header() {
  const { setIngredients, setModalOpen } = useIngredientsContext();
  const [error, setError] = useState('');
  const [ing, setIng] = useState('');
  const [phIdx, setPhIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setPhIdx(i => (i + 1) % PROMPTS.length), 3000);
    return () => clearInterval(id);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const read = readIngredients(ing);
    if ('error' in read) {
      setError(read.error);
      return;
    }
    setError('');
    setIngredients(read.ingredients.join(', '));
    setModalOpen(true);
  }

  function addChip(item: string) {
    const parts = ing.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.includes(item)) return;
    setError('');
    setIng((parts.length ? ing.replace(/,\s*$/, '') + ', ' : '') + item);
  }

  const showPlaceholder = ing.length === 0;

  return (
    <header className='relative min-h-[calc(100svh-64px)] flex overflow-hidden'>
      {/* Background photo */}
      <Image src={banner} alt='' fill sizes='100vw' className='object-cover' priority />

      {/* Phones need more shade, because the text covers the whole photo */}
      <div className='absolute inset-0 bg-black/40 md:hidden' />

      {/* Left-to-right dark gradient */}
      <div
        className='absolute inset-0'
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.45) 35%, rgba(0,0,0,0.15) 65%, rgba(0,0,0,0) 100%)',
        }}
      />

      <section className='relative w-full flex px-4 sm:px-8 md:px-16 py-10'>
        <section className='container mx-auto flex gap-4 md:gap-6 flex-col justify-center max-w-5xl'>
          <h1 className='text-3xl sm:text-5xl md:text-6xl text-white font-semibold tracking-tight'>
            A chef in every meal
          </h1>
          <p className='text-lg sm:text-2xl text-white/90 max-w-md leading-relaxed'>
            Tell us what you have, pick a category, and AI writes the recipes.
          </p>

          {/* Search card */}
          <form onSubmit={handleSubmit} noValidate className='flex flex-col sm:flex-row w-full md:w-4/5 max-w-2xl rounded-xl shadow-2xl overflow-hidden mt-2'>
            <div className='relative flex-1 bg-white'>
              <input
                onChange={e => { setIng(e.target.value); setError(''); }}
                aria-label='Your ingredients, separated by commas'
                aria-invalid={!!error}
                value={ing}
                placeholder=''
                className='outline-none px-4 sm:px-5 py-3 sm:py-4 w-full text-black text-base bg-transparent'
                type='text'
              />
              {showPlaceholder && (
                <div className='ph-rotator'>
                  {PROMPTS.map((p, i) => (
                    <span key={i} className={i === phIdx ? 'is-active' : ''}>
                      {p}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button
              type='submit'
              className='bg-main hover:bg-[#d44e1e] transition-colors py-3 sm:py-4 px-6 sm:px-8 text-white font-semibold whitespace-nowrap'
            >
              Create recipes
            </button>
          </form>
          {error && <p role='alert' className='self-start bg-white text-red-700 font-semibold rounded px-3 py-1.5'>{error}</p>}

          {/* Quick-add chips */}
          <div className='flex flex-wrap gap-2 mt-1'>
            <span className='text-white/80 text-sm self-center mr-1'>Quick add:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type='button'
                onClick={() => addChip(s)}
                className='chip text-sm text-white border border-white/40 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm'
              >
                + {s}
              </button>
            ))}
          </div>

          {/* Saved answers: they open at once and don't use the AI */}
          {RECIPE_EXAMPLES.length > 0 && (
            <div className='flex flex-wrap items-center gap-x-4 gap-y-1 md:w-4/5 max-w-2xl'>
              <span className='text-white/80 text-sm'>Or open an example:</span>
              {RECIPE_EXAMPLES.map(e => (
                <Link
                  key={e.category}
                  href={resultsHref(e.ingredients, e.category)}
                  title={e.ingredients.join(', ')}
                  className='text-sm text-white font-semibold underline underline-offset-4 decoration-white/50 hover:decoration-white py-1'
                >
                  {categoryLabel(e.category)}
                </Link>
              ))}
            </div>
          )}
        </section>
      </section>
    </header>
  );
}