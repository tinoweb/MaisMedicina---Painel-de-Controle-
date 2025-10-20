"use client"

import type React from "react"

import { useState } from "react"
import { collection, addDoc } from "firebase/firestore"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Adicionar a importação da função createUserWithEmailAndPassword
import { createUserWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/lib/firebase"

interface AddGestorModalProps {
  isOpen: boolean
  onClose: () => void
}

interface FormData {
  nome: string
  email: string
  whatsapp: string
  cpf: string
  cep: string
  endereco: string
  estado: string
  cidade: string
  tipo: string
  vendasMes: number
  ganhosTotais: number
}

interface ViaCepResponse {
  cep: string
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  erro?: boolean
}

export function AddGestorModal({ isOpen, onClose }: AddGestorModalProps) {
  const [formData, setFormData] = useState<FormData>({
    nome: "",
    email: "",
    whatsapp: "",
    cpf: "",
    cep: "",
    endereco: "",
    estado: "",
    cidade: "",
    tipo: "Gestor Normal",
    vendasMes: 0,
    ganhosTotais: 0,
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loadingCep, setLoadingCep] = useState(false)

  // Função para aplicar máscara no WhatsApp
  const formatWhatsApp = (value: string): string => {
    // Remove todos os caracteres não numéricos
    const numbers = value.replace(/\D/g, "")

    // Aplica a máscara baseada no tamanho
    if (numbers.length <= 2) {
      return `(${numbers}`
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    } else if (numbers.length <= 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`
    } else {
      // Limita a 11 dígitos
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
    }
  }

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

  // Função para aplicar máscara no CEP
  const formatCEP = (value: string): string => {
    const numbers = value.replace(/\D/g, "")

    if (numbers.length <= 5) {
      return numbers
    } else {
      return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`
    }
  }

  // Função para buscar endereço pelo CEP
  const buscarEnderecoPorCep = async (cep: string) => {
    const cepLimpo = cep.replace(/\D/g, "")

    if (cepLimpo.length !== 8) {
      return
    }

    setLoadingCep(true)

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
      const data: ViaCepResponse = await response.json()

      if (data.erro) {
        setError("CEP não encontrado")
        setLoadingCep(false)
        return
      }

      // Preencher os campos automaticamente
      setFormData((prev) => ({
        ...prev,
        endereco: data.logradouro || "",
        cidade: data.localidade || "",
        estado: data.uf || "",
      }))

      setLoadingCep(false)
    } catch (err) {
      console.error("Erro ao buscar CEP:", err)
      setError("Erro ao buscar informações do CEP")
      setLoadingCep(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === "whatsapp") {
      const formattedValue = formatWhatsApp(value)
      setFormData({
        ...formData,
        [name]: formattedValue,
      })
    } else if (name === "cpf") {
      const formattedValue = formatCPF(value)
      setFormData({
        ...formData,
        [name]: formattedValue,
      })
    } else if (name === "cep") {
      const formattedValue = formatCEP(value)
      setFormData({
        ...formData,
        [name]: formattedValue,
      })

      // Buscar endereço automaticamente quando CEP estiver completo
      if (formattedValue.replace(/\D/g, "").length === 8) {
        buscarEnderecoPorCep(formattedValue)
      }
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
      tipo: value,
    })
  }

  const resetForm = () => {
    setFormData({
      nome: "",
      email: "",
      whatsapp: "",
      cpf: "",
      cep: "",
      endereco: "",
      estado: "",
      cidade: "",
      tipo: "Gestor Normal",
      vendasMes: 0,
      ganhosTotais: 0,
    })
    setError(null)
    setSuccess(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      // Validação básica
      if (!formData.nome || !formData.email || !formData.whatsapp) {
        setError("Por favor, preencha os campos obrigatórios: Nome, Email e WhatsApp")
        setLoading(false)
        return
      }

      // Validar formato do WhatsApp
      const whatsappNumbers = formData.whatsapp.replace(/\D/g, "")
      if (whatsappNumbers.length < 10 || whatsappNumbers.length > 11) {
        setError("WhatsApp deve ter 10 ou 11 dígitos")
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

      // Validar formato do CEP se preenchido
      if (formData.cep) {
        const cepNumbers = formData.cep.replace(/\D/g, "")
        if (cepNumbers.length !== 8) {
          setError("CEP deve ter 8 dígitos")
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

      // Preparar dados para salvar (remover máscaras)
      const dataToSave = {
        ...formData,
        whatsapp: formData.whatsapp.replace(/\D/g, ""), // Salvar apenas números
        cpf: formData.cpf.replace(/\D/g, ""), // Salvar apenas números
        cep: formData.cep.replace(/\D/g, ""), // Salvar apenas números
      }

      // Adicionar gestor ao Firestore
      const gestoresRef = collection(db, "gestores")
      const gestorDoc = await addDoc(gestoresRef, dataToSave)

      // Criar usuário no Firebase Authentication
      if (formData.cpf) {
        const cpfNumbers = formData.cpf.replace(/\D/g, "")
        const senha = cpfNumbers.slice(-6) // Últimos 6 dígitos do CPF

        try {
          // Criar usuário no Firebase Authentication
          await createUserWithEmailAndPassword(auth, formData.email, senha)
          console.log("Usuário gestor criado com sucesso no Firebase Authentication")
        } catch (authError: any) {
          console.error("Erro ao criar usuário gestor no Firebase Authentication:", authError)

          // Verificar se o erro é de email já existente
          if (authError.code === "auth/email-already-in-use") {
            console.warn("Este email já está em uso no Authentication, mas o gestor foi criado no Firestore")
          } else if (authError.code === "auth/invalid-email") {
            console.warn("Email inválido para Authentication, mas o gestor foi criado no Firestore")
          } else if (authError.code === "auth/weak-password") {
            console.warn("Senha muito fraca para Authentication, mas o gestor foi criado no Firestore")
          }

          // Não interromper o fluxo, apenas logar o erro
        }

        // Não criar documento na coleção "usuarios", apenas no Authentication
        console.log("Gestor criado com sucesso e autenticação configurada")
      }

      setSuccess(true)
      setLoading(false)

      // Resetar formulário
      resetForm()

      // Fechar modal após 2 segundos
      setTimeout(() => {
        onClose()
        setSuccess(false)
      }, 2000)
    } catch (err) {
      console.error("Erro ao adicionar gestor:", err)
      setError("Falha ao adicionar gestor. Tente novamente.")
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-lg font-medium">Adicionar Gestor</h2>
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
              <AlertDescription>
                Gestor adicionado com sucesso!
                {formData.cpf && " Conta de autenticação configurada com senha baseada nos últimos 6 dígitos do CPF."}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="nome" className="text-sm font-medium text-gray-700">
                Nome <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                name="nome"
                type="text"
                value={formData.nome}
                onChange={handleChange}
                className="mt-1"
                required
                placeholder="Nome completo"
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
              <Label htmlFor="whatsapp" className="text-sm font-medium text-gray-700">
                WhatsApp <span className="text-red-500">*</span>
              </Label>
              <Input
                id="whatsapp"
                name="whatsapp"
                type="text"
                value={formData.whatsapp}
                onChange={handleChange}
                className="mt-1"
                required
                placeholder="(11) 99999-9999"
                maxLength={15}
              />
              <p className="text-xs text-gray-500 mt-1">Formato: (11) 99999-9999</p>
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
              <p className="text-xs text-gray-500 mt-1">
                Se o CPF for preenchido, será criado automaticamente um usuário com senha baseada nos últimos 6 dígitos
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cep" className="text-sm font-medium text-gray-700">
                  CEP
                </Label>
                <div className="relative">
                  <Input
                    id="cep"
                    name="cep"
                    type="text"
                    value={formData.cep}
                    onChange={handleChange}
                    className="mt-1"
                    placeholder="00000-000"
                    maxLength={9}
                  />
                  {loadingCep && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <div className="animate-spin w-4 h-4 border-2 border-brand-green border-t-transparent rounded-full"></div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Preenchimento automático do endereço</p>
              </div>

              <div>
                <Label htmlFor="tipo" className="text-sm font-medium text-gray-700">
                  Tipo de Gestor
                </Label>
                <Select value={formData.tipo} onValueChange={handleSelectChange}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gestor Normal">Gestor Normal</SelectItem>
                    <SelectItem value="Gestor Master">Gestor Master</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="endereco" className="text-sm font-medium text-gray-700">
                Endereço
              </Label>
              <Input
                id="endereco"
                name="endereco"
                type="text"
                value={formData.endereco}
                onChange={handleChange}
                className="mt-1"
                placeholder="Rua, número, complemento"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cidade" className="text-sm font-medium text-gray-700">
                  Cidade
                </Label>
                <Input
                  id="cidade"
                  name="cidade"
                  type="text"
                  value={formData.cidade}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder="Nome da cidade"
                />
              </div>

              <div>
                <Label htmlFor="estado" className="text-sm font-medium text-gray-700">
                  Estado
                </Label>
                <Input
                  id="estado"
                  name="estado"
                  type="text"
                  value={formData.estado}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder="UF"
                  maxLength={2}
                />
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
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
