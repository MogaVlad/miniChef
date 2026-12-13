import type { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = { title: 'Terms & Privacy' }

const SECTIONS = [
  {
    title: 'What miniChef is',
    text: 'A personal, non-commercial project by Moga Vlad-Mihai. It is not a company or a paid service, and it may change or go offline at any time.',
  },
  {
    title: 'About the recipes',
    text: 'The recipes are written by AI and nobody has tested them. Check them before you cook, above all for allergies, food safety and cooking temperatures. You use them at your own risk.',
  },
  {
    title: 'What happens to your ingredients',
    text: "The ingredients and category you enter are sent to Google's Gemini API, which writes the recipes. Don't type personal information there. Your IP address is kept in the server's memory for a short time, only to limit how many requests one visitor can make.",
  },
  {
    title: 'Your account',
    text: "In the online demo, your account, saved recipes, posts and likes stay in your own browser. Nobody else can see them, and clearing the site's data deletes them. Your password is stored only as a salted hash. A copy of miniChef that is connected to a Supabase database keeps this data there instead.",
  },
  {
    title: 'Cookies',
    text: "miniChef sets no analytics or advertising cookies. It uses your browser's local storage to keep you logged in and to remember your recipes.",
  },
]

export default function TermsPage() {
  return (
    <main className='bg-white text-black'>
      <section className='bg-main text-white py-10 md:py-12'>
        <div className='container mx-auto px-6 text-center'>
          <h1 className='text-3xl md:text-4xl font-semibold mb-2'>Terms & Privacy</h1>
          <p className='text-base md:text-lg max-w-2xl mx-auto'>What to expect from miniChef, and what happens to what you type.</p>
        </div>
      </section>
      <div className='container mx-auto px-6 py-12 md:py-16 max-w-3xl flex flex-col gap-8'>
        {SECTIONS.map(({ title, text }) => (
          <section key={title}>
            <h2 className='text-xl md:text-2xl font-semibold mb-2'>{title}</h2>
            <p className='text-gray-700 leading-relaxed'>{text}</p>
          </section>
        ))}
        <p className='text-sm text-gray-500'>Last updated: December 2026</p>
      </div>
    </main>
  )
}
