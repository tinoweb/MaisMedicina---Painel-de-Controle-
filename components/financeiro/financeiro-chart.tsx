"use client"

import { useState, useEffect } from "react"
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore"
import { initFirestore } from "@/lib/firestore"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface Gestor {
  id?: string
  nome: string
  ganhoMensal: number
}

export function FinanceiroChart() {
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchChartData()
  }, [])

  const fetchChartData = async () => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const gestoresRef = collection(db, "gestores")
      const q = query(gestoresRef, orderBy("ganhoMensal", "desc"), limit(10))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setChartData([])
        setLoading(false)
        return
      }

      const chartData: any[] = []
      snapshot.forEach((doc) => {
        const data = doc.data() as Gestor
        if (data.nome && data.ganhoMensal) {
          chartData.push({
            nome: data.nome,
            ganhoMensal: data.ganhoMensal,
          })
        }
      })

      setChartData(chartData)
      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar dados do gráfico:", err)
      setError("Falha ao carregar dados do gráfico")
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-pulse w-8 h-8 bg-brand-green rounded-full"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  if (chartData.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-500">Nenhum dado disponível para o gráfico</p>
      </div>
    )
  }

  return (
    <ChartContainer
      config={{
        ganhoMensal: {
          label: "Ganho Mensal",
          color: "hsl(var(--chart-1))",
        },
      }}
      className="h-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="nome" angle={-45} textAnchor="end" height={70} tick={{ fontSize: 12 }} interval={0} />
          <YAxis tickFormatter={(value) => `R$ ${value.toLocaleString("pt-BR")}`} tick={{ fontSize: 12 }} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="ganhoMensal" name="Ganho Mensal" fill="var(--color-ganhoMensal)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
