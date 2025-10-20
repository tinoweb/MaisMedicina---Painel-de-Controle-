"use client"

import { useState, useEffect } from "react"
import { collection, getDocs, query, where, Timestamp, onSnapshot, type Firestore } from "firebase/firestore"
import { DollarSign, CreditCard, Users, Stethoscope, Calendar, TrendingUp, AlertTriangle } from "lucide-react"
import { StatCard } from "./stat-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatCurrency } from "@/lib/utils"
import { initFirestore } from "@/lib/firestore"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Interface para os dados da dashboard
interface DashboardData {
  receitaTotal: number
  mensalidadesPagas: number
  vidasCadastradas: number
  consultasRealizadas: number
  consultasUltimos30Dias: number
  receitaUltimos30Dias: number
}

export function AdminDashboard() {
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

  useEffect(() => {
    // Inicializa o Firestore
    const { db, error } = initFirestore()

    if (error) {
      setError(error)
      setLoading(false)
      return
    }

    if (!db) {
      setError("Falha ao carregar os dados da dashboard. Verifique a conexão com o Firebase.")
      setLoading(false)
      return
    }

    // Função para buscar os dados
    const fetchData = async () => {
      try {
        const data = await getDashboardData(db)
        setStats(data)
        setLoading(false)
      } catch (err) {
        console.error("Erro ao buscar dados:", err)
        setError("Falha ao carregar os dados da dashboard. Verifique a conexão com o Firebase.")
        setLoading(false)
      }
    }

    // Função para observar mudanças nos dados
    const setupRealTimeUpdates = (db: Firestore) => {
      try {
        // Observar mudanças na coleção de gestores
        const gestoresRef = collection(db, "gestores")
        const unsubGestores = onSnapshot(gestoresRef, () => {
          fetchData()
        })

        // Observar mudanças na coleção de programas
        const programasRef = collection(db, "programas")
        const unsubProgramas = onSnapshot(programasRef, () => {
          fetchData()
        })

        // Observar mudanças na coleção de usuários
        const usuariosRef = collection(db, "usuarios")
        const unsubUsuarios = onSnapshot(usuariosRef, () => {
          fetchData()
        })

        // Observar mudanças na coleção de consultas
        const consultasRef = collection(db, "consultas")
        const unsubConsultas = onSnapshot(consultasRef, () => {
          fetchData()
        })

        // Retorna função para cancelar todos os listeners
        return () => {
          unsubGestores()
          unsubProgramas()
          unsubUsuarios()
          unsubConsultas()
        }
      } catch (err) {
        console.error("Erro ao configurar atualizações em tempo real:", err)
        setError("Falha ao configurar atualizações em tempo real. Verifique a conexão com o Firebase.")
        return () => {}
      }
    }

    // Busca os dados iniciais
    fetchData()

    // Configura as atualizações em tempo real
    const unsubscribe = setupRealTimeUpdates(db)

    // Limpa os listeners quando o componente é desmontado
    return unsubscribe
  }, [])

  // Funções para buscar dados do Firestore
  async function getDashboardData(db: Firestore): Promise<DashboardData> {
    try {
      const [
        receitaTotal,
        mensalidadesPagas,
        vidasCadastradas,
        consultasRealizadas,
        consultasUltimos30Dias,
        receitaUltimos30Dias,
      ] = await Promise.all([
        getReceitaTotal(db),
        getMensalidadesPagas(db),
        getVidasCadastradas(db),
        getConsultasRealizadas(db),
        getConsultasUltimos30Dias(db),
        getReceitaUltimos30Dias(db),
      ])

      return {
        receitaTotal,
        mensalidadesPagas,
        vidasCadastradas,
        consultasRealizadas,
        consultasUltimos30Dias,
        receitaUltimos30Dias,
      }
    } catch (error) {
      console.error("Erro ao buscar dados do dashboard:", error)
      throw error
    }
  }

  // Função para obter a receita total
  async function getReceitaTotal(db: Firestore): Promise<number> {
    try {
      const gestoresRef = collection(db, "gestores")
      const snapshot = await getDocs(gestoresRef)

      let receitaTotal = 0
      snapshot.forEach((doc) => {
        const data = doc.data()
        receitaTotal += data.ganhosTotais || 0
      })

      return receitaTotal
    } catch (error) {
      console.error("Erro ao buscar receita total:", error)
      return 0
    }
  }

  // Função para obter o número de mensalidades pagas (programas ativos)
  async function getMensalidadesPagas(db: Firestore): Promise<number> {
    try {
      const programasRef = collection(db, "programas")
      const q = query(programasRef, where("status", "==", "ativo"))
      const snapshot = await getDocs(q)

      return snapshot.size
    } catch (error) {
      console.error("Erro ao buscar mensalidades pagas:", error)
      return 0
    }
  }

  // Função para obter o número de vidas cadastradas
  async function getVidasCadastradas(db: Firestore): Promise<number> {
    try {
      const usuariosRef = collection(db, "usuarios")
      const snapshot = await getDocs(usuariosRef)

      return snapshot.size
    } catch (error) {
      console.error("Erro ao buscar vidas cadastradas:", error)
      return 0
    }
  }

  // Função para obter o número total de consultas
  async function getConsultasRealizadas(db: Firestore): Promise<number> {
    try {
      const consultasRef = collection(db, "consultas")
      const snapshot = await getDocs(consultasRef)

      return snapshot.size
    } catch (error) {
      console.error("Erro ao buscar consultas realizadas:", error)
      return 0
    }
  }

  // Função para obter consultas nos últimos 30 dias
  async function getConsultasUltimos30Dias(db: Firestore): Promise<number> {
    try {
      const consultasRef = collection(db, "consultas")

      // Calcula a data de 30 dias atrás
      const dataLimite = new Date()
      dataLimite.setDate(dataLimite.getDate() - 30)

      const q = query(consultasRef, where("data_consulta", ">=", Timestamp.fromDate(dataLimite)))

      const snapshot = await getDocs(q)
      return snapshot.size
    } catch (error) {
      console.error("Erro ao buscar consultas dos últimos 30 dias:", error)
      return 0
    }
  }

  // Função para obter receita dos últimos 30 dias
  async function getReceitaUltimos30Dias(db: Firestore): Promise<number> {
    try {
      const gestoresRef = collection(db, "gestores")
      const snapshot = await getDocs(gestoresRef)

      let receitaMensal = 0
      snapshot.forEach((doc) => {
        const data = doc.data()
        receitaMensal += data.ganhoMensal || 0
      })

      return receitaMensal
    } catch (error) {
      console.error("Erro ao buscar receita dos últimos 30 dias:", error)
      return 0
    }
  }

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
