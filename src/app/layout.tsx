import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

import NavBar from '@/components/NavBar'
import Footer from '@/components/Footer'
import { AuthProvider } from '@/context/AuthContext'
import { SavedRecipesProvider } from '@/context/SavedRecipesContext'
import { CommunityProvider } from '@/context/CommunityContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL('https://minichef-ai.vercel.app'),
  title: { default: 'miniChef - AI recipes from your ingredients', template: '%s | miniChef' },
  description: 'Enter the ingredients you have, pick a category, and AI writes three step-by-step recipes. Includes saved examples and a demo account.',
  openGraph: {
    type: 'website',
    siteName: 'miniChef',
    title: 'miniChef - Live Demo',
    description: 'Turn your ingredients into step-by-step recipes. Includes saved examples and a demo account.',
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <SavedRecipesProvider>
            <CommunityProvider>
              <NavBar/>
              {children}
              <Footer/>
            </CommunityProvider>
          </SavedRecipesProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
