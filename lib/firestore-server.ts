import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { getFirestore, type Firestore } from "firebase/firestore"

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyC-rbGbbckRLOavCjg9t-cQK8oUk-K9338",
  authDomain: "maisbrasiltelemedicina-69285.firebaseapp.com",
  projectId: "maisbrasiltelemedicina-69285",
  storageBucket: "maisbrasiltelemedicina-69285.firebasestorage.app",
  messagingSenderId: "425942173209",
  appId: "1:425942173209:web:14bcc35573513539698c88",
  measurementId: "G-G4K7LG5PKD",
}

// Função para inicializar o Firebase e retornar o Firestore (Server-side)
export function initFirestoreServer(): { db: Firestore | null; error: string | null } {
  try {
    // Verifica se o Firebase já foi inicializado
    let app: FirebaseApp

    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig)
    } else {
      app = getApps()[0]
    }

    // Verifica se o Firestore está disponível
    if (!app) {
      return { db: null, error: "Falha ao inicializar o Firebase." }
    }

    // Inicializa o Firestore
    const db = getFirestore(app)

    return { db, error: null }
  } catch (error) {
    console.error("Erro ao inicializar o Firestore:", error)
    return {
      db: null,
      error: "Falha ao carregar os dados da dashboard. Verifique a conexão com o Firebase.",
    }
  }
}
