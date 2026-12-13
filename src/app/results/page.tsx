import type { Metadata } from 'next'
import { Suspense } from 'react'
import Results from './Results'

export const metadata: Metadata = { title: 'Your recipes' }

export default function ResultsPage() {
  return (
    <Suspense>
      <Results />
    </Suspense>
  )
}
