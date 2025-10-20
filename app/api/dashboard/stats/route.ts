import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { verifyToken } from "@/lib/auth"

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticação
    const authHeader = request.headers.get("Authorization")
    const token = authHeader?.split(" ")[1]

    if (!token) {
      return NextResponse.json(
        { error: "Token não fornecido" },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: "Token inválido" },
        { status: 401 }
      )
    }

    // Buscar estatísticas do banco SQLite
    const [
      receitaTotal,
      programasAtivos,
      usuariosCadastrados,
      consultasRealizadas,
      consultasUltimos30Dias,
      receitaUltimos30Dias,
    ] = await Promise.all([
      // Receita total (soma dos ganhos totais dos gestores)
      prisma.gestor.aggregate({
        _sum: {
          ganhosTotais: true,
        },
      }),

      // Programas ativos
      prisma.programa.count({
        where: { status: "ativo" },
      }),

      // Usuários cadastrados
      prisma.usuario.count(),

      // Consultas realizadas
      prisma.consulta.count({
        where: { status: "realizada" },
      }),

      // Consultas últimos 30 dias
      prisma.consulta.count({
        where: {
          dataCriacao: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Receita últimos 30 dias (soma dos ganhos mensais)
      prisma.gestor.aggregate({
        _sum: {
          ganhoMensal: true,
        },
      }),
    ])

    return NextResponse.json(
      {
        receitaTotal: receitaTotal._sum.ganhosTotais || 0,
        mensalidadesPagas: programasAtivos,
        vidasCadastradas: usuariosCadastrados,
        consultasRealizadas: consultasRealizadas,
        consultasUltimos30Dias: consultasUltimos30Dias,
        receitaUltimos30Dias: receitaUltimos30Dias._sum.ganhoMensal || 0,
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Erro ao buscar estatísticas:", error)
    return NextResponse.json(
      { error: "Erro ao buscar estatísticas" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
