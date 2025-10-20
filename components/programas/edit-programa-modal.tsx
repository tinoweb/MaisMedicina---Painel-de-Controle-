"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { doc, updateDoc, Timestamp } from "firebase/firestore"
import { X, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

interface Programa {
  id: string
  nome: string
  valor: number
  recorrencia: string
  status: string
  quantidadeUsuarios: number
  dataUltimaAtualizacao: Date
  descricao: string[] | { [key: string]: string }
}

interface EditProgramaModalProps {
  isOpen: boolean
  onClose: () => void
  programa: Programa
  onProgramaUpdated: () => void
}

export function EditProgramaModal({ isOpen, onClose, programa, onProgramaUpdated }: EditProgramaModalProps) {
  const [formData, setFormData] = useState({
    valor: programa.valor,
    status: programa.status === "ativo",
    descricao: Array.isArray(programa.descricao) ? programa.descricao : Object.values(programa.descricao || {}),
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [newItem, setNewItem] = useState("")

  useEffect(() => {
    if (isOpen) {
      setFormData({
        valor: programa.valor,
        status: programa.status === "ativo",
        descricao: Array.isArray(programa.descricao) ? programa.descricao : Object.values(programa.descricao || {}),
      })
      setError(null)
      setSuccess(false)
      setNewItem("")
    }
  }, [isOpen, programa])

  const handleValorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number.parseFloat(e.target.value) || 0
    setFormData({
      ...formData,
      valor: value,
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
      descricao: [...(formData.descricao as string[]), newItem.trim()],
    })
    setNewItem("")
  }

  const handleRemoveItem = (index: number) => {
    const newDescricao = [...(formData.descricao as string[])]
    newDescricao.splice(index, 1)
    setFormData({
      ...formData,
      descricao: newDescricao,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const programaRef = doc(db, "programas", programa.id)

      // Preparar dados para atualização
      const updateData = {
        valor: formData.valor,
        status: formData.status ? "ativo" : "inativo",
        descricao: formData.descricao,
        dataUltimaAtualizacao: Timestamp.now(),
      }

      // Atualizar documento no Firestore
      await updateDoc(programaRef, updateData)

      setSuccess(true)
      setLoading(false)

      // Notificar o componente pai sobre a atualização
      onProgramaUpdated()

      // Fechar modal após 1.5 segundos
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err) {
      console.error("Erro ao atualizar programa:", err)
      setError("Falha ao atualizar o programa. Tente novamente.")
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-lg font-medium">Editar Programa</h2>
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
              <AlertDescription>Programa atualizado com sucesso!</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div>
              <Label htmlFor="nome" className="text-sm font-medium text-gray-700">
                Nome do Programa
              </Label>
              <Input id="nome" type="text" value={programa.nome} disabled className="mt-1 bg-gray-50" />
            </div>

            <div>
              <Label htmlFor="valor" className="text-sm font-medium text-gray-700">
                Valor (R$)
              </Label>
              <Input
                id="valor"
                type="number"
                step="0.01"
                value={formData.valor}
                onChange={handleValorChange}
                className="mt-1"
                min="0"
              />
            </div>

            <div>
              <Label htmlFor="recorrencia" className="text-sm font-medium text-gray-700">
                Recorrência
              </Label>
              <Input id="recorrencia" type="text" value={programa.recorrencia} disabled className="mt-1 bg-gray-50" />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="descricao" className="text-sm font-medium text-gray-700">
                  Descrição do Programa
                </Label>
              </div>
              <div className="border border-gray-200 rounded-md p-3 space-y-2 mb-2">
                {(formData.descricao as string[]).length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Nenhum item adicionado</p>
                ) : (
                  (formData.descricao as string[]).map((item, index) => (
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

            <div className="flex items-center justify-between">
              <Label htmlFor="status" className="text-sm font-medium text-gray-700">
                Status do Programa
              </Label>
              <Switch id="status" checked={formData.status} onCheckedChange={handleStatusChange} />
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
