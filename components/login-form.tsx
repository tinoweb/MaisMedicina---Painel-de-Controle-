"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { theme } from "@/styles/theme"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validação básica
    if (!email || !password) {
      setError("Por favor, preencha todos os campos.")
      return
    }

    try {
      setLoading(true)
      setError("")

      // Fazer login com SQLite via API
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Falha na autenticação.")
        setLoading(false)
        return
      }

      // Verificar se o usuário é admin
      if (data.usuario.tipo !== "admin") {
        setError("Acesso negado. Apenas administradores podem acessar este painel.")
        setLoading(false)
        return
      }

      // Salvar token no localStorage
      localStorage.setItem("authToken", data.token)
      localStorage.setItem("usuario", JSON.stringify(data.usuario))

      // Redirecionar para dashboard
      router.push("/dashboard")
    } catch (err: any) {
      setError("Erro ao conectar com o servidor. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleLogin} className="space-y-5">
      {error && (
        <Alert variant="destructive" className="border-red-500 bg-red-50 py-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="email" className="text-gray-700 font-medium">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu.email@exemplo.com"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-gray-700 font-medium">
          Senha
        </Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 text-white font-medium rounded-md focus:outline-none transition-colors"
        style={{
          backgroundColor: theme.colors.green,
          borderColor: theme.colors.green,
        }}
      >
        {loading ? "Entrando..." : "Entrar"}
      </button>
    </form>
  )
}
