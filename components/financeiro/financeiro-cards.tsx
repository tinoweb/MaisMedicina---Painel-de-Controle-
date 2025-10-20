"use client"

import { useState, useEffect } from "react"
import { collection, getDocs } from "firebase/firestore"
import { DollarSign, ShoppingCart, TrendingUp, Calendar } from "lucide-react"
import { initFirestore } from "@/lib/firestore"
import { formatCurrency } from "@/lib/utils"

interface FinanceiroStats {
  vendasSemana: number
  vendasMes: number
  ganhosTotais: number
  ganhoMensal: number
}

export function FinanceiroCards() {
  const [stats, setStats] = useState<FinanceiroStats>({
    vendasSemana: 0,
    vendasMes: 0,
    ganhosTotais: 0,
    ganhoMensal: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFinanceiroStats()
  }, [])

  const fetchFinanceiroStats = async () => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const gestoresRef = collection(db, "gestores")
      const snapshot = await getDocs(gestoresRef)

      let vendasSemana = 0
      let vendasMes = 0
      let ganhosTotais = 0
      let ganhoMensal = 0

      snapshot.forEach((doc) => {
        const data = doc.data()
        vendasSemana += data.vendasSemana || 0
        vendasMes += data.vendasMes || 0
        ganhosTotais += data.ganhosTotais || 0
        ganhoMensal += data.ganhoMensal || 0
      })

      setStats({
        vendasSemana,
        vendasMes,
        ganhosTotais,
        ganhoMensal,
      })

      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar estatísticas financeiras:", err)
      setError("Falha ao carregar estatísticas financeiras")
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Vendas da Semana</p>
            {loading ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <h3 className="text-2xl font-bold mt-1">{stats.vendasSemana}</h3>
            )}
          </div>
          <div className="p-3 rounded-full bg-blue-50">
            <ShoppingCart className="h-6 w-6 text-blue-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Vendas do Mês</p>
            {loading ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <h3 className="text-2xl font-bold mt-1">{stats.vendasMes}</h3>
            )}
          </div>
          <div className="p-3 rounded-full bg-green-50">
            <Calendar className="h-6 w-6 text-green-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Ganhos do Mês</p>
            {loading ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <h3 className="text-2xl font-bold mt-1">{formatCurrency(stats.ganhoMensal)}</h3>
            )}
          </div>
          <div className="p-3 rounded-full bg-purple-50">
            <TrendingUp className="h-6 w-6 text-purple-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Ganhos Totais</p>
            {loading ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <h3 className="text-2xl font-bold mt-1">{formatCurrency(stats.ganhosTotais)}</h3>
            )}
          </div>
          <div className="p-3 rounded-full bg-yellow-50">
            <DollarSign className="h-6 w-6 text-yellow-500" />
          </div>
        </div>
      </div>
    </div>
  )
}
