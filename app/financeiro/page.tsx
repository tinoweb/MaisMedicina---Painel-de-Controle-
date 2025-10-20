"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { Header } from "@/components/layout/header"
import { FinanceiroCards } from "@/components/financeiro/financeiro-cards"
import { FinanceiroTable } from "@/components/financeiro/financeiro-table"
import { FinanceiroChart } from "@/components/financeiro/financeiro-chart"

export default function FinanceiroPage() {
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
          <h1 className="text-xl font-medium text-gray-800">Visão Financeira</h1>
          <p className="text-sm text-gray-500 mt-1">Acompanhe os resultados financeiros da plataforma</p>
        </div>

        <FinanceiroCards />

        <div className="mt-8 bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
          <FinanceiroTable />
        </div>

        <div className="mt-8 bg-white rounded-lg border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-medium mb-4">Evolução de Ganhos Mensais</h2>
          <div className="h-[400px]">
            <FinanceiroChart />
          </div>
        </div>
      </main>
    </div>
  )
}
