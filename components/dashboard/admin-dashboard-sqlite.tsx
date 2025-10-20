"use client"

import { useState, useEffect } from "react"
import { DollarSign, CreditCard, Users, Stethoscope, Calendar, TrendingUp, AlertTriangle } from "lucide-react"
import { StatCard } from "./stat-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatCurrency } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/useAuth"

interface DashboardData {
  receitaTotal: number
  mensalidadesPagas: number
  vidasCadastradas: number
  consultasRealizadas: number
  consultasUltimos30Dias: number
  receitaUltimos30Dias: number
}

export function AdminDashboardSQLite() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<DashboardData>({
    receitaTotal: 0,
    mensalidadesPagas: 0,
    vidasCadastradas: 0,
    consultasRealizadas: 0,
    consultasUltimos30Dias: 0,
    receitaUltimos30Dias: 0,
  })

  const { token } = useAuth()

  useEffect(() => {
    if (!token) {
      setError("Não autenticado")
      setLoading(false)
      return
    }

    const fetchStats = async () => {
      try {
        const response = await fetch("/api/dashboard/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error("Falha ao buscar estatísticas")
        }

        const data = await response.json()
        setStats(data)
        setLoading(false)
      } catch (err: any) {
        console.error("Erro ao buscar estatísticas:", err)
        setError("Falha ao carregar os dados da dashboard.")
        setLoading(false)
      }
    }

    fetchStats()
  }, [token])

  if (error) {
    return (
      <div className="p-4">
        <Alert variant="destructive" className="mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <StatCard
              key={index}
              title="Carregando..."
              value="--"
              icon={<AlertTriangle className="h-6 w-6" />}
              color="#999"
              isLoading={true}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-medium text-gray-800">Dashboard Administrativo</h1>

      <Tabs defaultValue="visao-geral" className="space-y-6">
        <TabsList className="bg-white border border-gray-100 p-1">
          <TabsTrigger value="visao-geral" className="rounded data-[state=active]:bg-gray-100">
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="consultas" className="rounded data-[state=active]:bg-gray-100">
            Consultas
          </TabsTrigger>
          <TabsTrigger value="financeiro" className="rounded data-[state=active]:bg-gray-100">
            Financeiro
          </TabsTrigger>
        </TabsList>

        <TabsContent value="visao-geral" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              title="Receita Total"
              value={formatCurrency(stats.receitaTotal)}
              icon={<DollarSign className="h-6 w-6" />}
              color="#1d9c63"
              trend={{ value: 12.5, isPositive: true }}
              detailsLink="/dashboard/receita"
              isLoading={loading}
            />

            <StatCard
              title="Mensalidades Pagas"
              value={stats.mensalidadesPagas}
              icon={<CreditCard className="h-6 w-6" />}
              color="#1194cd"
              description="Programas com status ativo"
              detailsLink="/dashboard/mensalidades"
              isLoading={loading}
            />

            <StatCard
              title="Vidas Cadastradas"
              value={stats.vidasCadastradas}
              icon={<Users className="h-6 w-6" />}
              color="#f7ce1e"
              trend={{ value: 8.2, isPositive: true }}
              detailsLink="/dashboard/vidas"
              isLoading={loading}
            />

            <StatCard
              title="Consultas Realizadas"
              value={stats.consultasRealizadas}
              icon={<Stethoscope className="h-6 w-6" />}
              color="#6366F1"
              detailsLink="/dashboard/consultas"
              isLoading={loading}
            />

            <StatCard
              title="Consultas (30 dias)"
              value={stats.consultasUltimos30Dias}
              icon={<Calendar className="h-6 w-6" />}
              color="#8B5CF6"
              description="Últimos 30 dias"
              detailsLink="/dashboard/consultas-recentes"
              isLoading={loading}
            />

            <StatCard
              title="Receita Mensal"
              value={formatCurrency(stats.receitaUltimos30Dias)}
              icon={<TrendingUp className="h-6 w-6" />}
              color="#EC4899"
              description="Últimos 30 dias"
              trend={{ value: 5.3, isPositive: true }}
              detailsLink="/dashboard/receita-mensal"
              isLoading={loading}
            />
          </div>
        </TabsContent>

        <TabsContent value="consultas">
          <div className="bg-white rounded-lg border border-gray-100 p-6">
            <h2 className="text-lg font-medium mb-4">Estatísticas de Consultas</h2>
            <p className="text-gray-500">Selecione a aba "Visão Geral" para visualizar os dados de consultas.</p>
          </div>
        </TabsContent>

        <TabsContent value="financeiro">
          <div className="bg-white rounded-lg border border-gray-100 p-6">
            <h2 className="text-lg font-medium mb-4">Informações Financeiras</h2>
            <p className="text-gray-500">Selecione a aba "Visão Geral" para visualizar os dados financeiros.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
