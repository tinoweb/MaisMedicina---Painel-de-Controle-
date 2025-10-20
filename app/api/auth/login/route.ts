import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { comparePassword, generateToken } from "@/lib/auth"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email e senha são obrigatórios" },
        { status: 400 }
      )
    }

    // Buscar usuário no banco SQLite
    const usuario = await prisma.usuario.findUnique({
      where: { email },
    })

    if (!usuario) {
      return NextResponse.json(
        { error: "Email ou senha incorretos" },
        { status: 401 }
      )
    }

    // Verificar senha
    const senhaValida = await comparePassword(password, usuario.senha)

    if (!senhaValida) {
      return NextResponse.json(
        { error: "Email ou senha incorretos" },
        { status: 401 }
      )
    }

    // Verificar se usuário está ativo
    if (!usuario.ativo) {
      return NextResponse.json(
        { error: "Usuário inativo" },
        { status: 403 }
      )
    }

    // Gerar token JWT
    const token = generateToken({
      id: usuario.id,
      email: usuario.email,
      tipo: usuario.tipo,
    })

    return NextResponse.json(
      {
        success: true,
        token,
        usuario: {
          id: usuario.id,
          email: usuario.email,
          nome: usuario.nome,
          tipo: usuario.tipo,
        },
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Erro ao fazer login:", error)
    return NextResponse.json(
      { error: "Erro ao fazer login" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
