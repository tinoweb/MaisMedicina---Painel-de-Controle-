import { NextRequest, NextResponse } from "next/server"
import { createUserWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { initFirestoreServer } from "@/lib/firestore-server"
import { collection, doc, setDoc } from "firebase/firestore"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email e senha são obrigatórios" },
        { status: 400 }
      )
    }

    // Criar usuário no Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user

    console.log(`✓ Usuário criado no Firebase Auth: ${user.uid}`)

    // Inicializar Firestore
    const { db, error: firestoreError } = initFirestoreServer()

    if (firestoreError || !db) {
      return NextResponse.json(
        { error: "Erro ao conectar com Firestore" },
        { status: 500 }
      )
    }

    // Adicionar usuário à coleção 'usuarios' no Firestore
    const usuariosRef = collection(db, "usuarios")
    await setDoc(doc(usuariosRef, user.uid), {
      uid: user.uid,
      email: email,
      tipo: "admin",
      nome: "Administrador",
      dataCriacao: new Date(),
      ativo: true,
    })

    console.log(`✓ Usuário adicionado ao Firestore com tipo 'admin'`)

    return NextResponse.json(
      {
        success: true,
        message: "Admin criado com sucesso!",
        user: {
          uid: user.uid,
          email: user.email,
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Erro ao criar usuário admin:", error)

    let errorMessage = "Erro ao criar usuário admin"

    if (error.code === "auth/email-already-in-use") {
      errorMessage = "Este email já está cadastrado"
    } else if (error.code === "auth/weak-password") {
      errorMessage = "A senha deve ter pelo menos 6 caracteres"
    } else if (error.code === "auth/invalid-email") {
      errorMessage = "Email inválido"
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 400 }
    )
  }
}
