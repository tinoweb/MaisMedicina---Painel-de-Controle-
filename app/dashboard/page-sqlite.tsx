"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"

interface Usuario {
  id: string
  email: string
  nome: string
  tipo: string
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Verificar se o usuário está autenticado
    const token = localStorage.getItem("authToken")
    const usuarioData = localStorage.getItem("usuario")

    if (!token || !usuarioData) {
      router.push("/login")
      return
    }

    try {
      const usuarioParsed = JSON.parse(usuarioData)
      
      // Verificar se é admin
      if (usuarioParsed.tipo !== "admin") {
        localStorage.removeItem("authToken")
        localStorage.removeItem("usuario")
        router.push("/login")
        return
      }

      setUsuario(usuarioParsed)
      setLoading(false)
    } catch (error) {
      console.error("Erro ao parsear usuário:", error)
      localStorage.removeItem("authToken")
      localStorage.removeItem("usuario")
      router.push("/login")
    }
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
        <AdminDashboard />
      </main>
    </div>
  )
}
