"use client"

import { useRouter } from "next/navigation"
import Image from "next/image"
import { LogOut, User, BarChart, Users, DollarSign, Package, UserPlus } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/hooks/useAuth"

export function HeaderSQLite() {
  const router = useRouter()
  const { usuario, logout } = useAuth()

  const handleLogout = () => {
    logout()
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
        <div className="flex items-center gap-2 px-4 py-2 text-gray-600">
          <User size={18} />
          <span className="hidden sm:inline text-sm">{usuario?.nome || usuario?.email}</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors px-4 py-2 rounded-md hover:bg-red-50"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  )
}
