'use client'

import React, { useState } from 'react'

const FAQ_ITEMS = [
  {
    question: 'How does miniChef write recipes?',
    answer:
      "You type the ingredients you have and pick a category. Google's Gemini model checks that the ingredients are real food and fit the category, then writes three recipes with quantities and timed steps.",
  },
  {
    question: 'What is a saved example?',
    answer:
      'A real answer from the AI that was recorded earlier. The examples on the home page open at once, and one is shown when the AI is busy. The page always tells you when you are reading a saved example.',
  },
  {
    question: 'Why was my request refused?',
    answer:
      'Either something on your list is not food, or the ingredients contradict the category, such as beef in Vegetarian. Change the list or pick another category.',
  },
  {
    question: 'How many recipes can I ask for?',
    answer:
      'Up to 8 requests every 10 minutes. The limit keeps the AI available for everyone.',
  },
  {
    question: 'How do I save or share a recipe?',
    answer:
      'Log in, then press "Save recipe" on any recipe. Your saved recipes are under My Recipes, where you can also share them with the community. To try it without signing up, use the demo account on the login page.',
  },
  {
    question: 'Are the recipes safe to follow?',
    answer:
      'They are written by AI and nobody has tested them. Check them before you cook, above all for allergies and for the cooking temperature of meat and eggs.',
  },
]

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className='border-b border-gray-200'>
      <button
        onClick={() => setOpen(!open)}
        className='w-full flex justify-between items-center py-5 text-left'
      >
        <span className='text-lg font-medium'>{question}</span>
        <span className='text-2xl text-main ml-4'>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <p className='pb-5 text-gray-600 leading-relaxed'>{answer}</p>
      )}
    </div>
  )
}

export default function HelpPage() {
  return (
    <main className='min-h-screen'>
      <section className='bg-main text-white py-12'>
        <div className='container mx-auto px-6 text-center'>
          <h1 className='text-4xl font-semibold mb-2'>Help & Support</h1>
          <p className='text-xl max-w-2xl mx-auto'>
            How miniChef works, and where to report a problem.
          </p>
        </div>
      </section>

      <section className='bg-white py-16'>
        <div className='container mx-auto px-6 max-w-3xl'>
          <h2 className='text-3xl font-semibold mb-8 text-center'>Frequently Asked Questions</h2>
          <div>
            {FAQ_ITEMS.map((item, i) => (
              <FaqItem key={i} question={item.question} answer={item.answer} />
            ))}
          </div>
        </div>
      </section>

      <section className='bg-gray-100 py-12 md:py-16'>
        <div className='container mx-auto px-6 max-w-3xl text-center'>
          <h2 className='text-2xl md:text-3xl font-semibold mb-4'>Found a problem?</h2>
          <p className='text-lg text-gray-600 mb-8'>
            miniChef is a personal project. Questions and bug reports are welcome on GitHub.
          </p>
          <a
            href='https://github.com/MogaVlad/miniChef/issues'
            className='inline-block bg-main text-white font-semibold py-3 px-10 rounded border-2 border-main hover:bg-white hover:text-main transition-colors'
          >
            Open an issue
          </a>
        </div>
      </section>
    </main>
  )
}
