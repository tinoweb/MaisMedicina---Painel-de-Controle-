import { PrismaClient } from "@prisma/client"
import { initializeApp, getApps } from "firebase/app"
import { getFirestore, collection, getDocs } from "firebase/firestore"
import * as bcrypt from "bcryptjs"

const firebaseConfig = {
  apiKey: "AIzaSyC-rbGbbckRLOavCjg9t-cQK8oUk-K9338",
  authDomain: "maisbrasiltelemedicina-69285.firebaseapp.com",
  projectId: "maisbrasiltelemedicina-69285",
  storageBucket: "maisbrasiltelemedicina-69285.firebasestorage.app",
  messagingSenderId: "425942173209",
  appId: "1:425942173209:web:14bcc35573513539698c88",
  measurementId: "G-G4K7LG5PKD",
}

const prisma = new PrismaClient()

async function migrateFirestoreToSQLite() {
  try {
    console.log("🔄 Iniciando migração do Firestore para SQLite...\n")

    // Inicializar Firebase
    let app
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig)
    } else {
      app = getApps()[0]
    }

    const db = getFirestore(app)

    // 1. Migrar Usuários
    console.log("📦 Migrando usuários...")
    const usuariosSnapshot = await getDocs(collection(db, "usuarios"))
    let usuariosCount = 0

    for (const doc of usuariosSnapshot.docs) {
      const data = doc.data()
      try {
        // Gerar hash da senha (usar um padrão se não existir)
        const senhaHash = await bcrypt.hash(data.senha || "senha123", 10)

        await prisma.usuario.upsert({
          where: { email: data.email },
          update: {
            tipo: data.tipo || "user",
            nome: data.nome,
            ativo: data.ativo !== false,
          },
          create: {
            uid: doc.id,
            email: data.email,
            senha: senhaHash,
            tipo: data.tipo || "user",
            nome: data.nome,
            ativo: data.ativo !== false,
          },
        })
        usuariosCount++
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao migrar usuário ${data.email}: ${error.message}`)
      }
    }
    console.log(`  ✓ ${usuariosCount} usuários migrados\n`)

    // 2. Migrar Médicos
    console.log("📦 Migrando médicos...")
    const medicosSnapshot = await getDocs(collection(db, "medicos"))
    let medicosCount = 0

    for (const doc of medicosSnapshot.docs) {
      const data = doc.data()
      try {
        const usuario = await prisma.usuario.findUnique({
          where: { email: data.email },
        })

        if (usuario) {
          await prisma.medico.upsert({
            where: { usuarioId: usuario.id },
            update: {
              crm: data.crm,
              especialidade: data.especialidade,
              telefone: data.telefone,
            },
            create: {
              usuarioId: usuario.id,
              crm: data.crm,
              especialidade: data.especialidade,
              telefone: data.telefone,
            },
          })
          medicosCount++
        }
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao migrar médico: ${error.message}`)
      }
    }
    console.log(`  ✓ ${medicosCount} médicos migrados\n`)

    // 3. Migrar Pacientes
    console.log("📦 Migrando pacientes...")
    const pacientesSnapshot = await getDocs(collection(db, "pacientes"))
    let pacientesCount = 0

    for (const doc of pacientesSnapshot.docs) {
      const data = doc.data()
      try {
        const usuario = await prisma.usuario.findUnique({
          where: { email: data.email },
        })

        if (usuario) {
          await prisma.paciente.upsert({
            where: { usuarioId: usuario.id },
            update: {
              cpf: data.cpf,
              telefone: data.telefone,
              endereco: data.endereco,
            },
            create: {
              usuarioId: usuario.id,
              cpf: data.cpf,
              telefone: data.telefone,
              endereco: data.endereco,
            },
          })
          pacientesCount++
        }
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao migrar paciente: ${error.message}`)
      }
    }
    console.log(`  ✓ ${pacientesCount} pacientes migrados\n`)

    // 4. Migrar Gestores
    console.log("📦 Migrando gestores...")
    const gestoresSnapshot = await getDocs(collection(db, "gestores"))
    let gestoresCount = 0

    for (const doc of gestoresSnapshot.docs) {
      const data = doc.data()
      try {
        const usuario = await prisma.usuario.findUnique({
          where: { email: data.email },
        })

        if (usuario) {
          await prisma.gestor.upsert({
            where: { usuarioId: usuario.id },
            update: {
              empresa: data.empresa,
              ganhosTotais: data.ganhosTotais || 0,
              ganhoMensal: data.ganhoMensal || 0,
            },
            create: {
              usuarioId: usuario.id,
              empresa: data.empresa,
              ganhosTotais: data.ganhosTotais || 0,
              ganhoMensal: data.ganhoMensal || 0,
            },
          })
          gestoresCount++
        }
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao migrar gestor: ${error.message}`)
      }
    }
    console.log(`  ✓ ${gestoresCount} gestores migrados\n`)

    // 5. Migrar Programas
    console.log("📦 Migrando programas...")
    const programasSnapshot = await getDocs(collection(db, "programas"))
    let programasCount = 0

    for (const doc of programasSnapshot.docs) {
      const data = doc.data()
      try {
        // Encontrar o gestor pelo email
        const usuario = await prisma.usuario.findFirst({
          where: { email: data.gestorEmail },
        })

        if (usuario) {
          const gestor = await prisma.gestor.findUnique({
            where: { usuarioId: usuario.id },
          })

          if (gestor) {
            await prisma.programa.create({
              data: {
                gestorId: gestor.id,
                nome: data.nome,
                descricao: data.descricao,
                status: data.status || "ativo",
                valor: data.valor || 0,
              },
            })
            programasCount++
          }
        }
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao migrar programa: ${error.message}`)
      }
    }
    console.log(`  ✓ ${programasCount} programas migrados\n`)

    // 6. Migrar Consultas
    console.log("📦 Migrando consultas...")
    const consultasSnapshot = await getDocs(collection(db, "consultas"))
    let consultasCount = 0

    for (const doc of consultasSnapshot.docs) {
      const data = doc.data()
      try {
        const medico = await prisma.medico.findFirst({
          where: {
            usuario: {
              email: data.medicoEmail,
            },
          },
        })

        const paciente = await prisma.paciente.findFirst({
          where: {
            usuario: {
              email: data.pacienteEmail,
            },
          },
        })

        if (medico && paciente) {
          await prisma.consulta.create({
            data: {
              medicoId: medico.id,
              pacienteId: paciente.id,
              status: data.status || "agendada",
              descricao: data.descricao,
              valor: data.valor || 0,
            },
          })
          consultasCount++
        }
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao migrar consulta: ${error.message}`)
      }
    }
    console.log(`  ✓ ${consultasCount} consultas migradas\n`)

    console.log("✅ Migração concluída com sucesso!")
    console.log(`📊 Resumo:`)
    console.log(`  - Usuários: ${usuariosCount}`)
    console.log(`  - Médicos: ${medicosCount}`)
    console.log(`  - Pacientes: ${pacientesCount}`)
    console.log(`  - Gestores: ${gestoresCount}`)
    console.log(`  - Programas: ${programasCount}`)
    console.log(`  - Consultas: ${consultasCount}`)
  } catch (error: any) {
    console.error("❌ Erro durante a migração:", error.message)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

// Executar migração
migrateFirestoreToSQLite()
