"use client"

import { useState } from "react"
import { deleteDoc, doc } from "firebase/firestore"
import { Trash2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"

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

interface DeleteMedicoModalProps {
  isOpen: boolean
  onClose: () => void
  medico: Medico
  onMedicoDeleted: () => void
}

export function DeleteMedicoModal({ isOpen, onClose, medico, onMedicoDeleted }: DeleteMedicoModalProps) {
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

      if (!medico.docId) {
        setError("ID do documento não encontrado")
        setLoading(false)
        return
      }

      // Excluir o documento do Firestore
      const medicoRef = doc(db, "medicos", medico.docId)
      await deleteDoc(medicoRef)

      // Notificar o componente pai sobre a exclusão
      onMedicoDeleted()

      // Fechar modal
      onClose()
      setLoading(false)
    } catch (err) {
      console.error("Erro ao excluir médico:", err)
      setError("Falha ao excluir o médico. Tente novamente.")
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
            <p className="text-sm text-gray-500 mb-3">Tem certeza que deseja excluir o médico:</p>
            <div className="bg-gray-50 p-4 rounded-md space-y-2">
              <p className="font-medium text-gray-900">{medico.nome_completo || "Nome não informado"}</p>
              <p className="text-sm text-gray-600">{medico.email || "Email não informado"}</p>
              <p className="text-sm text-gray-600">Especialidade: {medico.especialidade}</p>
              <p className="text-sm text-gray-600">ID: {medico.id}</p>
              <p className="text-sm text-gray-600">Usuário ID: {medico.usuario_id}</p>
            </div>
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800 font-medium flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Atenção: Esta ação não pode ser desfeita
              </p>
              <p className="text-xs text-red-700 mt-1">
                Todos os dados do médico serão permanentemente removidos do sistema.
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={onClose} disabled={loading} className="border-gray-300 text-gray-700">
              Cancelar
            </Button>
            <Button onClick={handleDelete} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white">
              <Trash2 className="h-4 w-4 mr-2" />
              {loading ? "Excluindo..." : "Excluir Médico"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
