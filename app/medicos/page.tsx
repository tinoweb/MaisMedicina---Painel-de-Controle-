"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { Plus } from "lucide-react"
import { MedicosList } from "@/components/medicos/medicos-list"
import { Button } from "@/components/ui/button"
import { AddMedicoModal } from "@/components/medicos/add-medico-modal"
import { Header } from "@/components/layout/header"

export default function MedicosPage() {
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-medium text-gray-800">Gestão de Médicos</h1>
          <Button onClick={() => setIsModalOpen(true)} className="bg-brand-green hover:bg-brand-green/90 text-white">
            <Plus className="mr-2 h-4 w-4" /> Adicionar Médico
          </Button>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
          <MedicosList />
        </div>
      </main>

      <AddMedicoModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
