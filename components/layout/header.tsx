"use client"

import { useRouter } from "next/navigation"
import { onAuthStateChanged, signOut } from "firebase/auth"
import { auth } from "@/lib/firebase"
import Image from "next/image"
import { LogOut, User, BarChart, Users, DollarSign, Package, UserPlus } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { initFirestore } from "@/lib/firestore"

export function Header() {
  const [user, setUser] = useState<any>(null)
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

        setUser(currentUser)
      } else {
        router.push("/login")
      }
    })

    return () => unsubscribe()
  }, [router])

  const handleSignOut = async () => {
    try {
      await signOut(auth)
      router.push("/login")
    } catch (error) {
      console.error("Erro ao fazer logout:", error)
    }
  }

  return (
    <header className="bg-white shadow-sm py-3 px-6 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center">
        <Link href="/dashboard">
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MaisBrasil%20%281%29-KyeZLp3kgqfCmgPVRR2Lnm2vB4hlS7.png"
            alt="Mais Brasil Telemedicina Logo"
            width={130}
            height={40}
            priority
          />
        </Link>
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <BarChart size={18} />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
        <Link
          href="/medicos"
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <User size={18} />
          <span className="hidden sm:inline">Médicos</span>
        </Link>
        <Link
          href="/gestores"
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <Users size={18} />
          <span className="hidden sm:inline">Gestores</span>
        </Link>
        <Link
          href="/financeiro"
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <DollarSign size={18} />
          <span className="hidden sm:inline">Financeiro</span>
        </Link>
        <Link
          href="/programas"
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <Package size={18} />
          <span className="hidden sm:inline">Programas</span>
        </Link>
        <Link
          href="/pacientes"
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <UserPlus size={18} />
          <span className="hidden sm:inline">Pacientes</span>
        </Link>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-gray-600 hover:text-brand-green transition-colors px-4 py-2 rounded-md hover:bg-gray-100"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  )
}
