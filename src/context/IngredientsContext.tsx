'use client'

import React, { createContext, useContext, useState } from 'react'

interface IngredientsValue {
  ingredients: string
  setIngredients: (value: string) => void
  modalOpen: boolean
  setModalOpen: (open: boolean) => void
}

const IngredientsContext = createContext<IngredientsValue | null>(null)

export function IngredientsContextProvider({ children }: { children: React.ReactNode }) {
  const [ingredients, setIngredients] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <IngredientsContext.Provider value={{ ingredients, setIngredients, modalOpen, setModalOpen }}>
      {children}
    </IngredientsContext.Provider>
  )
}

export function useIngredientsContext() {
  const ctx = useContext(IngredientsContext)
  if (!ctx) throw new Error('useIngredientsContext must be used within IngredientsContextProvider')
  return ctx
}
