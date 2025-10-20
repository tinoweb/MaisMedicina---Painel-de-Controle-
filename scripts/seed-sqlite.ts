import { PrismaClient } from "@prisma/client"
import { hashPassword } from "../lib/auth"

const prisma = new PrismaClient()

async function seedDatabase() {
  try {
    console.log("🌱 Iniciando seed do banco de dados...\n")

    // 1. Criar usuário admin
    console.log("📦 Criando usuário admin...")
    const adminUser = await prisma.usuario.upsert({
      where: { email: "governocv@gmail.com" },
      update: {},
      create: {
        uid: "admin_001",
        email: "governocv@gmail.com",
        senha: await hashPassword("governocv102"),
        tipo: "admin",
        nome: "Administrador",
        ativo: true,
      },
    })
    console.log(`  ✓ Admin criado: ${adminUser.email}\n`)

    // 2. Criar usuário médico
    console.log("📦 Criando usuário médico...")
    const medicoUser = await prisma.usuario.upsert({
      where: { email: "medico@exemplo.com" },
      update: {},
      create: {
        uid: "medico_001",
        email: "medico@exemplo.com",
        senha: await hashPassword("senha123"),
        tipo: "medico",
        nome: "Dr. João Silva",
        ativo: true,
      },
    })
    console.log(`  ✓ Médico criado: ${medicoUser.email}`)

    const medico = await prisma.medico.upsert({
      where: { usuarioId: medicoUser.id },
      update: {},
      create: {
        usuarioId: medicoUser.id,
        crm: "123456",
        especialidade: "Cardiologia",
        telefone: "(11) 98765-4321",
      },
    })
    console.log(`  ✓ Perfil de médico criado\n`)

    // 3. Criar usuário paciente
    console.log("📦 Criando usuário paciente...")
    const pacienteUser = await prisma.usuario.upsert({
      where: { email: "paciente@exemplo.com" },
      update: {},
      create: {
        uid: "paciente_001",
        email: "paciente@exemplo.com",
        senha: await hashPassword("senha123"),
        tipo: "paciente",
        nome: "Maria Santos",
        ativo: true,
      },
    })
    console.log(`  ✓ Paciente criado: ${pacienteUser.email}`)

    const paciente = await prisma.paciente.upsert({
      where: { usuarioId: pacienteUser.id },
      update: {},
      create: {
        usuarioId: pacienteUser.id,
        cpf: "123.456.789-00",
        telefone: "(11) 99876-5432",
        endereco: "Rua das Flores, 123, São Paulo, SP",
      },
    })
    console.log(`  ✓ Perfil de paciente criado\n`)

    // 4. Criar usuário gestor
    console.log("📦 Criando usuário gestor...")
    const gestorUser = await prisma.usuario.upsert({
      where: { email: "gestor@exemplo.com" },
      update: {},
      create: {
        uid: "gestor_001",
        email: "gestor@exemplo.com",
        senha: await hashPassword("senha123"),
        tipo: "gestor",
        nome: "Carlos Oliveira",
        ativo: true,
      },
    })
    console.log(`  ✓ Gestor criado: ${gestorUser.email}`)

    const gestor = await prisma.gestor.upsert({
      where: { usuarioId: gestorUser.id },
      update: {},
      create: {
        usuarioId: gestorUser.id,
        empresa: "Mais Brasil Telemedicina",
        ganhosTotais: 15000,
        ganhoMensal: 5000,
      },
    })
    console.log(`  ✓ Perfil de gestor criado\n`)

    // 5. Criar programas
    console.log("📦 Criando programas...")
    const programa1 = await prisma.programa.create({
      data: {
        gestorId: gestor.id,
        nome: "Programa de Saúde Preventiva",
        descricao: "Programa focado em prevenção de doenças",
        status: "ativo",
        valor: 99.99,
      },
    })
    console.log(`  ✓ Programa 1 criado: ${programa1.nome}`)

    const programa2 = await prisma.programa.create({
      data: {
        gestorId: gestor.id,
        nome: "Programa de Acompanhamento Crônico",
        descricao: "Acompanhamento de doenças crônicas",
        status: "ativo",
        valor: 149.99,
      },
    })
    console.log(`  ✓ Programa 2 criado: ${programa2.nome}\n`)

    // 6. Criar consultas
    console.log("📦 Criando consultas...")
    const consulta1 = await prisma.consulta.create({
      data: {
        medicoId: medico.id,
        pacienteId: paciente.id,
        status: "realizada",
        descricao: "Consulta de rotina - Pressão arterial normal",
        valor: 150,
      },
    })
    console.log(`  ✓ Consulta 1 criada`)

    const consulta2 = await prisma.consulta.create({
      data: {
        medicoId: medico.id,
        pacienteId: paciente.id,
        status: "agendada",
        descricao: "Consulta de acompanhamento",
        valor: 150,
      },
    })
    console.log(`  ✓ Consulta 2 criada\n`)

    console.log("✅ Seed concluído com sucesso!")
    console.log(`\n📊 Resumo:`)
    console.log(`  - Usuários: 4 (admin, medico, paciente, gestor)`)
    console.log(`  - Médicos: 1`)
    console.log(`  - Pacientes: 1`)
    console.log(`  - Gestores: 1`)
    console.log(`  - Programas: 2`)
    console.log(`  - Consultas: 2`)
    console.log(`\n🔐 Credenciais de teste:`)
    console.log(`  Admin: governocv@gmail.com / governocv102`)
    console.log(`  Médico: medico@exemplo.com / senha123`)
    console.log(`  Paciente: paciente@exemplo.com / senha123`)
    console.log(`  Gestor: gestor@exemplo.com / senha123`)
  } catch (error: any) {
    console.error("❌ Erro durante seed:", error.message)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

seedDatabase()
