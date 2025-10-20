"use client"

import type React from "react"

import { useState } from "react"
import { collection, addDoc, Timestamp } from "firebase/firestore"
import { X, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AddProgramaModalProps {
  isOpen: boolean
  onClose: () => void
  onProgramaAdded: () => void
}

export function AddProgramaModal({ isOpen, onClose, onProgramaAdded }: AddProgramaModalProps) {
  const [formData, setFormData] = useState({
    nome: "",
    valor: 0,
    recorrencia: "",
    status: true,
    descricao: [] as string[],
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [newItem, setNewItem] = useState("")

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === "valor") {
      setFormData({
        ...formData,
        [name]: Number.parseFloat(value) || 0,
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleRecorrenciaChange = (value: string) => {
    setFormData({
      ...formData,
      recorrencia: value,
    })
  }

  const handleStatusChange = (checked: boolean) => {
    setFormData({
      ...formData,
      status: checked,
    })
  }

  const handleAddItem = () => {
    if (!newItem.trim()) return

    setFormData({
      ...formData,
      descricao: [...formData.descricao, newItem.trim()],
    })
    setNewItem("")
  }

  const handleRemoveItem = (index: number) => {
    const newDescricao = [...formData.descricao]
    newDescricao.splice(index, 1)
    setFormData({
      ...formData,
      descricao: newDescricao,
    })
  }

  const resetForm = () => {
    setFormData({
      nome: "",
      valor: 0,
      recorrencia: "",
      status: true,
      descricao: [],
    })
    setNewItem("")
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
      if (!formData.nome) {
        setError("O nome do programa é obrigatório.")
        setLoading(false)
        return
      }

      if (!formData.recorrencia) {
        setError("A recorrência é obrigatória.")
        setLoading(false)
        return
      }

      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const programasRef = collection(db, "programas")

      // Preparar dados para criação
      const newPrograma = {
        nome: formData.nome,
        valor: formData.valor,
        recorrencia: formData.recorrencia,
        status: formData.status ? "ativo" : "inativo",
        descricao: formData.descricao,
        quantidadeUsuarios: 0,
        dataUltimaAtualizacao: Timestamp.now(),
      }

      // Adicionar documento ao Firestore
      await addDoc(programasRef, newPrograma)

      setSuccess(true)
      setLoading(false)

      // Notificar o componente pai sobre a adição
      onProgramaAdded()

      // Resetar formulário
      resetForm()

      // Fechar modal após 1.5 segundos
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err) {
      console.error("Erro ao criar programa:", err)
      setError("Falha ao criar o programa. Tente novamente.")
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-lg font-medium">Criar Novo Programa</h2>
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
              <AlertDescription>Programa criado com sucesso!</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="nome" className="text-sm font-medium text-gray-700">
                Nome do Programa <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                name="nome"
                type="text"
                value={formData.nome}
                onChange={handleInputChange}
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label htmlFor="valor" className="text-sm font-medium text-gray-700">
                Valor (R$) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="valor"
                name="valor"
                type="number"
                step="0.01"
                value={formData.valor}
                onChange={handleInputChange}
                className="mt-1"
                min="0"
                required
              />
            </div>

            <div>
              <Label htmlFor="recorrencia" className="text-sm font-medium text-gray-700">
                Recorrência <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.recorrencia} onValueChange={handleRecorrenciaChange} required>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione a recorrência" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mensal">Mensal</SelectItem>
                  <SelectItem value="Avulso">Avulso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="descricao" className="text-sm font-medium text-gray-700">
                  Descrição do Programa <span className="text-red-500">*</span>
                </Label>
              </div>
              <div className="border border-gray-200 rounded-md p-3 space-y-2 mb-2 min-h-[100px]">
                {formData.descricao.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Nenhum item adicionado</p>
                ) : (
                  formData.descricao.map((item, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                      <span className="text-sm">{item}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="flex items-center mt-2">
                <Input
                  type="text"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Adicionar novo item"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleAddItem}
                  className="ml-2 bg-brand-green hover:bg-brand-green/90 text-white"
                >
                  <Plus size={16} />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="status" className="text-sm font-medium text-gray-700">
                  Status do Programa
                </Label>
                <Switch id="status" checked={formData.status} onCheckedChange={handleStatusChange} />
              </div>
              <p className="text-xs text-gray-500 italic">
                O programa estará disponível para contratação se estiver ativo.
              </p>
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
              {loading ? "Criando..." : "Criar Programa"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
