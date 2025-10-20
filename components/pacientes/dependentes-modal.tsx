"use client"

import { useState, useEffect } from "react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { X } from "lucide-react"
import { initFirestore } from "@/lib/firestore"
import { formatDate } from "@/lib/utils"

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

interface Dependente {
  id: string
  nome: string
  dataCadastro: Date
}

interface DependentesModalProps {
  isOpen: boolean
  onClose: () => void
  paciente: Paciente
}

export function DependentesModal({ isOpen, onClose, paciente }: DependentesModalProps) {
  const [dependentes, setDependentes] = useState<Dependente[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Função para processar diferentes formatos de data
  const processarData = (dataValue: any): Date => {
    try {
      if (!dataValue) return new Date()

      // Se for string no formato TIMESTAMP
      if (typeof dataValue === "string" && dataValue.includes("TIMESTAMP")) {
        // Extrair a data da string TIMESTAMP('2025-04-22T21:19:05.451Z')
        const match = dataValue.match(/TIMESTAMP$$'(.+?)'$$/)
        if (match && match[1]) {
          const dateObj = new Date(match[1])
          if (!isNaN(dateObj.getTime())) return dateObj
        }
      }

      // Se for string em outro formato
      if (typeof dataValue === "string") {
        const dateObj = new Date(dataValue)
        if (!isNaN(dateObj.getTime())) return dateObj
      }

      // Se for objeto Timestamp do Firebase
      if (dataValue && typeof dataValue.toDate === "function") {
        return dataValue.toDate()
      }

      // Se for Date
      if (dataValue instanceof Date) {
        return dataValue
      }

      // Fallback
      return new Date()
    } catch (error) {
      console.error("Erro ao processar data:", error, dataValue)
      return new Date()
    }
  }

  useEffect(() => {
    if (isOpen && paciente) {
      fetchDependentes()
    }
  }, [isOpen, paciente])

  const fetchDependentes = async () => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      // Buscar os IDs dos dependentes na coleção de dependentes
      const dependentesRef = collection(db, "dependentes")
      const q = query(dependentesRef, where("usuario_id", "==", paciente.id))
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setDependentes([])
        setLoading(false)
        return
      }

      // Coletar os IDs dos dependentes
      const dependenteIds: string[] = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        if (data.dependente_id) {
          dependenteIds.push(data.dependente_id)
        }
      })

      // Buscar os dados completos dos dependentes na coleção de usuários
      const dependentesData: Dependente[] = []

      // Se não houver dependentes, retornar lista vazia
      if (dependenteIds.length === 0) {
        setDependentes([])
        setLoading(false)
        return
      }

      // Buscar cada dependente individualmente
      // Nota: Firestore não suporta operador "in" com muitos valores, então fazemos consultas individuais
      for (const dependenteId of dependenteIds) {
        const usuariosRef = collection(db, "usuarios")
        const userQuery = query(usuariosRef, where("__name__", "==", dependenteId))
        const userSnapshot = await getDocs(userQuery)

        userSnapshot.forEach((doc) => {
          const data = doc.data()
          dependentesData.push({
            id: doc.id,
            nome: data.nome || "Nome não informado",
            dataCadastro: processarData(data.dataCadastro),
          })
        })
      }

      setDependentes(dependentesData)
      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar dependentes:", err)
      setError("Falha ao carregar a lista de dependentes")
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-lg font-medium">Dependentes de {paciente.nome}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500 focus:outline-none">
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-pulse w-8 h-8 bg-brand-green rounded-full"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">{error}</div>
          ) : dependentes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Este paciente não possui dependentes cadastrados.</div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 mb-4">
                Total de dependentes: <span className="font-medium">{dependentes.length}</span>
              </p>
              <div className="border border-gray-200 rounded-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Nome
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Data de Cadastro
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dependentes.map((dependente) => (
                      <tr key={dependente.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {dependente.nome}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(dependente.dataCadastro)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}
