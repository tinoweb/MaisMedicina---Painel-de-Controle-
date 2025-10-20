import { initializeApp, getApps } from "firebase/app"
import { getFirestore, collection, getDocs } from "firebase/firestore"
import * as fs from "fs"
import * as path from "path"

const firebaseConfig = {
  apiKey: "AIzaSyC-rbGbbckRLOavCjg9t-cQK8oUk-K9338",
  authDomain: "maisbrasiltelemedicina-69285.firebaseapp.com",
  projectId: "maisbrasiltelemedicina-69285",
  storageBucket: "maisbrasiltelemedicina-69285.firebasestorage.app",
  messagingSenderId: "425942173209",
  appId: "1:425942173209:web:14bcc35573513539698c88",
  measurementId: "G-G4K7LG5PKD",
}

async function backupFirestore() {
  try {
    console.log("🔄 Iniciando backup do Firestore...")

    // Inicializar Firebase
    let app
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig)
    } else {
      app = getApps()[0]
    }

    const db = getFirestore(app)

    // Coleções para fazer backup
    const collections = ["usuarios", "medicos", "pacientes", "gestores", "programas", "consultas"]

    const backup: Record<string, any[]> = {}

    for (const collectionName of collections) {
      try {
        console.log(`  📦 Fazendo backup de '${collectionName}'...`)
        const collectionRef = collection(db, collectionName)
        const snapshot = await getDocs(collectionRef)

        backup[collectionName] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))

        console.log(`  ✓ ${backup[collectionName].length} documentos de '${collectionName}'`)
      } catch (error: any) {
        console.warn(`  ⚠ Erro ao fazer backup de '${collectionName}': ${error.message}`)
        backup[collectionName] = []
      }
    }

    // Criar diretório de backups se não existir
    const backupDir = path.join(process.cwd(), "backups")
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true })
    }

    // Salvar backup em JSON
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const backupFileName = `firestore-backup-${timestamp}.json`
    const backupFilePath = path.join(backupDir, backupFileName)

    fs.writeFileSync(backupFilePath, JSON.stringify(backup, null, 2))

    console.log(`\n✅ Backup concluído com sucesso!`)
    console.log(`📁 Arquivo: ${backupFilePath}`)
    console.log(`📊 Total de coleções: ${collections.length}`)
    console.log(`📝 Total de documentos: ${Object.values(backup).reduce((sum, arr) => sum + arr.length, 0)}`)

    return backupFilePath
  } catch (error: any) {
    console.error("❌ Erro ao fazer backup do Firestore:", error.message)
    process.exit(1)
  }
}

// Executar backup
backupFirestore()
