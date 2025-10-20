"use client"

import { useState } from "react"
import { deleteDoc, doc } from "firebase/firestore"
import { Trash2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatCurrency } from "@/lib/utils"

interface Gestor {
  id?: string
  nome: string
  email: string
  whatsapp: string
  cidade: string
  estado: string
  vendasMes: number
  ganhosTotais: number
  cpf?: string
  cep?: string
  endereco?: string
  tipo?: string
}

interface DeleteGestorModalProps {
  isOpen: boolean
  onClose: () => void
  gestor: Gestor
  onGestorDeleted: () => void
}

export function DeleteGestorModal({ isOpen, onClose, gestor, onGestorDeleted }: DeleteGestorModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    setLoading(true)
    setError(null)

    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      if (!gestor.id) {
        setError("ID do gestor não encontrado")
        setLoading(false)
        return
      }

      // Excluir o documento do Firestore
      const gestorRef = doc(db, "gestores", gestor.id)
      await deleteDoc(gestorRef)

      // Notificar o componente pai sobre a exclusão
      onGestorDeleted()

      // Fechar modal
      onClose()
      setLoading(false)
    } catch (err) {
      console.error("Erro ao excluir gestor:", err)
      setError("Falha ao excluir o gestor. Tente novamente.")
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="p-3 rounded-full bg-red-100 mr-4">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Confirmar Exclusão</h3>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-3">Tem certeza que deseja excluir o gestor:</p>
            <div className="bg-gray-50 p-4 rounded-md space-y-2">
              <p className="font-medium text-gray-900">{gestor.nome}</p>
              <p className="text-sm text-gray-600">{gestor.email}</p>
              <p className="text-sm text-gray-600">
                {gestor.cidade}/{gestor.estado}
              </p>
              <p className="text-sm text-gray-600">Tipo: {gestor.tipo || "Gestor Normal"}</p>
              <div className="pt-2 border-t border-gray-200">
                <p className="text-sm text-gray-600">Vendas no mês: {gestor.vendasMes || 0}</p>
                <p className="text-sm text-gray-600">Ganhos totais: {formatCurrency(gestor.ganhosTotais || 0)}</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800 font-medium flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Atenção: Esta ação não pode ser desfeita
              </p>
              <p className="text-xs text-red-700 mt-1">
                Todos os dados do gestor serão permanentemente removidos do sistema.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={onClose} disabled={loading} className="border-gray-300 text-gray-700">
              Cancelar
            </Button>
            <Button onClick={handleDelete} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white">
              <Trash2 className="h-4 w-4 mr-2" />
              {loading ? "Excluindo..." : "Excluir Gestor"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
