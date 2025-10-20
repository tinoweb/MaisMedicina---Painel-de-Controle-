"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged, signOut } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"
import { Header } from "@/components/layout/header"
import { collection, query, where, getDocs } from "firebase/firestore"
import { initFirestore } from "@/lib/firestore"

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Verificar se o usuário é admin
        const { db, error: firestoreError } = initFirestore()

        if (firestoreError || !db) {
          console.error("Erro ao conectar com Firestore:", firestoreError)
          router.push("/login")
          return
        }

        // Buscar o usuário na coleção "usuarios" pelo email
        const usuariosRef = collection(db, "usuarios")
        const q = query(usuariosRef, where("email", "==", currentUser.email))
        const querySnapshot = await getDocs(q)

        if (querySnapshot.empty) {
          // Verificar se é um admin padrão
          const adminEmails = ["admin@maisbrasiltelemedicina.com.br", "suporte@maisbrasiltelemedicina.com.br"]

          if (!adminEmails.includes(currentUser.email || "")) {
            console.warn("Usuário não é admin, redirecionando para login")
            await signOut(auth)
            router.push("/login")
            return
          }
        } else {
          // Verificar o tipo do usuário encontrado
          let isAdmin = false
          querySnapshot.forEach((doc) => {
            const userData = doc.data()
            if (userData.tipo === "admin") {
              isAdmin = true
            }
          })

          if (!isAdmin) {
            console.warn("Usuário não é admin, redirecionando para login")
            await signOut(auth)
            router.push("/login")
            return
          }
        }

        setLoading(false)
      } else {
        router.push("/login")
      }
    })

    return () => unsubscribe()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse w-8 h-8 bg-brand-green rounded-full"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
        <AdminDashboard />
      </main>
    </div>
  )
}
