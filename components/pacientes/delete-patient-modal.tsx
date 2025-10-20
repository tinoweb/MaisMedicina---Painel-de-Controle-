"use client"

import { useState } from "react"
import { deleteDoc, doc } from "firebase/firestore"
import { Trash2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Paciente {
  id: string
  nome: string
  email: string
  whatsapp: string
  cidade: string
  estado: string
  tipo: string
  dataCadastro: Date
}

interface DeletePatientModalProps {
  isOpen: boolean
  onClose: () => void
  paciente: Paciente
  onPatientDeleted: (patientId: string) => void
}

export function DeletePatientModal({ isOpen, onClose, paciente, onPatientDeleted }: DeletePatientModalProps) {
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

      // Excluir o documento do Firestore
      const patientRef = doc(db, "usuarios", paciente.id)
      await deleteDoc(patientRef)

      // Notificar o componente pai sobre a exclusão
      onPatientDeleted(paciente.id)

      // Fechar modal
      onClose()
      setLoading(false)
    } catch (err) {
      console.error("Erro ao excluir paciente:", err)
      setError("Falha ao excluir o paciente. Tente novamente.")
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
            <p className="text-sm text-gray-500 mb-2">Tem certeza que deseja excluir o paciente:</p>
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="font-medium text-gray-900">{paciente.nome}</p>
              <p className="text-sm text-gray-500">{paciente.email}</p>
              <p className="text-sm text-gray-500">Tipo: {paciente.tipo}</p>
            </div>
            <p className="text-sm text-red-600 mt-3 font-medium">⚠️ Esta ação não pode ser desfeita.</p>
          </div>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={onClose} disabled={loading} className="border-gray-300 text-gray-700">
              Cancelar
            </Button>
            <Button onClick={handleDelete} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white">
              <Trash2 className="h-4 w-4 mr-2" />
              {loading ? "Excluindo..." : "Excluir Paciente"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
