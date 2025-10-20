import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/firebase"
import { initFirestoreServer } from "@/lib/firestore-server"
import { signInWithEmailAndPassword } from "firebase/auth"

export async function GET(request: NextRequest) {
  try {
    const results: any = {
      timestamp: new Date().toISOString(),
      tests: {},
    }

    // Teste 1: Verificar se Firebase Auth está inicializado
    try {
      results.tests.firebaseAuth = {
        status: "success",
        message: "Firebase Auth inicializado corretamente",
        authInstance: !!auth,
      }
    } catch (error: any) {
      results.tests.firebaseAuth = {
        status: "error",
        message: error.message,
      }
    }

    // Teste 2: Verificar se Firestore está acessível
    try {
      const { db, error } = initFirestoreServer()

      if (error) {
        results.tests.firestore = {
          status: "error",
          message: error,
        }
      } else {
        results.tests.firestore = {
          status: "success",
          message: "Firestore inicializado corretamente",
          dbInstance: !!db,
        }
      }
    } catch (error: any) {
      results.tests.firestore = {
        status: "error",
        message: error.message,
      }
    }

    // Teste 3: Tentar fazer login com um usuário de teste
    try {
      // Usar um email de teste que pode não existir
      await signInWithEmailAndPassword(auth, "test@example.com", "test123456")
      results.tests.authLogin = {
        status: "success",
        message: "Login funcionando",
      }
    } catch (error: any) {
      // Esperamos um erro aqui porque o usuário não existe
      if (error.code === "auth/user-not-found" || error.code === "auth/invalid-credential") {
        results.tests.authLogin = {
          status: "success",
          message: "Firebase Auth respondendo corretamente (usuário não encontrado é esperado)",
          errorCode: error.code,
        }
      } else {
        results.tests.authLogin = {
          status: "error",
          message: error.message,
          errorCode: error.code,
        }
      }
    }

    // Teste 4: Verificar configuração do Firebase
    results.config = {
      projectId: "maisbrasiltelemedicina-69285",
      authDomain: "maisbrasiltelemedicina-69285.firebaseapp.com",
    }

    return NextResponse.json(results, { status: 200 })
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "error",
        message: "Erro ao testar Firebase",
        error: error.message,
      },
      { status: 500 }
    )
  }
}
