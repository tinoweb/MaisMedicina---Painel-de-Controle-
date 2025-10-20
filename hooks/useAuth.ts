import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export interface Usuario {
  id: string
  email: string
  nome: string
  tipo: string
}

export interface AuthContextType {
  usuario: Usuario | null
  token: string | null
  loading: boolean
  logout: () => void
}

export function useAuth(): AuthContextType {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Carregar dados do localStorage
    const storedToken = localStorage.getItem("authToken")
    const storedUsuario = localStorage.getItem("usuario")

    if (storedToken && storedUsuario) {
      try {
        setToken(storedToken)
        setUsuario(JSON.parse(storedUsuario))
      } catch (error) {
        console.error("Erro ao carregar autenticação:", error)
        localStorage.removeItem("authToken")
        localStorage.removeItem("usuario")
      }
    }

    setLoading(false)
  }, [])

  const logout = () => {
    localStorage.removeItem("authToken")
    localStorage.removeItem("usuario")
    setToken(null)
    setUsuario(null)
    router.push("/login")
  }

  return {
    usuario,
    token,
    loading,
    logout,
  }
}
