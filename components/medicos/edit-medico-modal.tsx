"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { doc, updateDoc } from "firebase/firestore"
import { X, AlertCircle, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Medico {
  id: number
  usuario_id: number
  nome_completo?: string
  cpf?: string
  senha?: string
  especialidade: string
  crlv_url?: string
  crlv_filename?: string
  assinatura?: string
  assinatura_senha?: string
  data_cadastro?: string
  email?: string
  docId?: string
}

interface EditMedicoModalProps {
  isOpen: boolean
  onClose: () => void
  medico: Medico
  onMedicoUpdated: () => void
}

export function EditMedicoModal({ isOpen, onClose, medico, onMedicoUpdated }: EditMedicoModalProps) {
  const [formData, setFormData] = useState({
    nomeCompleto: "",
    email: "",
    cpf: "",
    senha: "",
    especialidade: "",
    assinatura: "",
    assinatura_senha: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showAssinaturaPassword, setShowAssinaturaPassword] = useState(false)

  // Função para aplicar máscara no CPF
  const formatCPF = (value: string): string => {
    const numbers = value.replace(/\D/g, "")

    if (numbers.length <= 3) {
      return numbers
    } else if (numbers.length <= 6) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3)}`
    } else if (numbers.length <= 9) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`
    } else {
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`
    }
  }

  // Preencher formulário quando o modal abrir
  useEffect(() => {
    if (isOpen && medico) {
      setFormData({
        nomeCompleto: medico.nome_completo || "",
        email: medico.email || "",
        cpf: medico.cpf ? formatCPF(medico.cpf) : "",
        senha: medico.senha || "",
        especialidade: medico.especialidade || "",
        assinatura: medico.assinatura || "",
        assinatura_senha: medico.assinatura_senha || "",
      })
      setError(null)
      setSuccess(false)
    }
  }, [isOpen, medico])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === "cpf") {
      const formattedValue = formatCPF(value)
      setFormData({
        ...formData,
        [name]: formattedValue,
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleSelectChange = (value: string) => {
    setFormData({
      ...formData,
      especialidade: value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      if (!formData.nomeCompleto || !formData.email || !formData.especialidade) {
        setError("Por favor, preencha os campos obrigatórios: Nome Completo, Email e Especialidade")
        setLoading(false)
        return
      }

      // Validar formato do CPF se preenchido
      if (formData.cpf) {
        const cpfNumbers = formData.cpf.replace(/\D/g, "")
        if (cpfNumbers.length !== 11) {
          setError("CPF deve ter 11 dígitos")
          setLoading(false)
          return
        }
      }

      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      if (!medico.docId) {
        setError("ID do documento não encontrado")
        setLoading(false)
        return
      }

      // Preparar dados para atualizar
      const dataToUpdate = {
        nome_completo: formData.nomeCompleto,
        email: formData.email,
        cpf: formData.cpf.replace(/\D/g, ""),
        senha: formData.senha,
        especialidade: formData.especialidade,
        assinatura: formData.assinatura,
        assinatura_senha: formData.assinatura_senha,
      }

      // Atualizar médico no Firestore
      const medicoRef = doc(db, "medicos", medico.docId)
      await updateDoc(medicoRef, dataToUpdate)

      setSuccess(true)
      setLoading(false)

      // Notificar o componente pai sobre a atualização
      onMedicoUpdated()

      // Fechar modal após 1.5 segundos
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err) {
      console.error("Erro ao atualizar médico:", err)
      setError("Falha ao atualizar médico. Tente novamente.")
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-lg font-medium">Editar Médico</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500 focus:outline-none">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4 bg-green-50 border-green-500 text-green-700">
              <AlertDescription>Médico atualizado com sucesso!</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="nomeCompleto" className="text-sm font-medium text-gray-700">
                Nome Completo <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nomeCompleto"
                name="nomeCompleto"
                type="text"
                value={formData.nomeCompleto}
                onChange={handleChange}
                className="mt-1"
                required
                placeholder="Nome completo do médico"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="mt-1"
                required
                placeholder="email@exemplo.com"
              />
            </div>

            <div>
              <Label htmlFor="cpf" className="text-sm font-medium text-gray-700">
                CPF
              </Label>
              <Input
                id="cpf"
                name="cpf"
                type="text"
                value={formData.cpf}
                onChange={handleChange}
                className="mt-1"
                placeholder="000.000.000-00"
                maxLength={14}
              />
            </div>

            <div>
              <Label htmlFor="senha" className="text-sm font-medium text-gray-700">
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="senha"
                  name="senha"
                  type={showPassword ? "text" : "password"}
                  value={formData.senha}
                  onChange={handleChange}
                  className="mt-1 pr-10"
                  placeholder="Senha de acesso"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/4 text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="especialidade" className="text-sm font-medium text-gray-700">
                Especialidade <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.especialidade} onValueChange={handleSelectChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione a especialidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Clínico Geral">Clínico Geral</SelectItem>
                  <SelectItem value="Psicólogo">Psicólogo</SelectItem>
                  <SelectItem value="Nutricionista">Nutricionista</SelectItem>
                  <SelectItem value="Especialidades Médicas">Especialidades Médicas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="assinatura" className="text-sm font-medium text-gray-700">
                Assinatura
              </Label>
              <Input
                id="assinatura"
                name="assinatura"
                type="text"
                value={formData.assinatura}
                onChange={handleChange}
                className="mt-1"
                placeholder="Assinatura digital (opcional)"
              />
            </div>

            <div>
              <Label htmlFor="assinatura_senha" className="text-sm font-medium text-gray-700">
                Senha da Assinatura
              </Label>
              <div className="relative">
                <Input
                  id="assinatura_senha"
                  name="assinatura_senha"
                  type={showAssinaturaPassword ? "text" : "password"}
                  value={formData.assinatura_senha}
                  onChange={handleChange}
                  className="mt-1 pr-10"
                  placeholder="Senha da assinatura digital (opcional)"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/4 text-gray-500"
                  onClick={() => setShowAssinaturaPassword(!showAssinaturaPassword)}
                >
                  {showAssinaturaPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="border-gray-300 text-gray-700"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" className="bg-brand-green hover:bg-brand-green/90 text-white" disabled={loading}>
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
