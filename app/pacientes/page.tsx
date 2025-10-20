"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { Header } from "@/components/layout/header"
import { PacientesList } from "@/components/pacientes/pacientes-list"

export default function PacientesPage() {
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setLoading(false)
      } else {
        router.push("/login")
      }
    })

    return () => unsubscribe()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse w-8 h-8 bg-brand-green rounded-full"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-medium text-gray-800">Gestão de Pacientes</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie os pacientes cadastrados na plataforma</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
          <PacientesList />
        </div>
      </main>
    </div>
  )
}
