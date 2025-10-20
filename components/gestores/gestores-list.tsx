"use client"

import { useState, useEffect } from "react"
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore"
import { Search, Edit, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { initFirestore } from "@/lib/firestore"
import { Pagination } from "@/components/ui/pagination"
import { formatCurrency } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { EditGestorModal } from "./edit-gestor-modal"
import { DeleteGestorModal } from "./delete-gestor-modal"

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

export function GestoresList() {
  const [gestores, setGestores] = useState<Gestor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredGestores, setFilteredGestores] = useState<Gestor[]>([])

  // Paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 10

  // Último documento para paginação
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
  const [firstDoc, setFirstDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)

  // Estados para modais de edição e exclusão
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedGestor, setSelectedGestor] = useState<Gestor | null>(null)

  useEffect(() => {
    fetchGestores()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = gestores.filter(
        (gestor) =>
          gestor.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          gestor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          gestor.cidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
          gestor.estado.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredGestores(filtered)
    } else {
      setFilteredGestores(gestores)
    }
  }, [searchTerm, gestores])

  const fetchGestores = async (pageSize = itemsPerPage) => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const gestoresRef = collection(db, "gestores")
      const q = query(gestoresRef, orderBy("nome"), limit(pageSize))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setGestores([])
        setLoading(false)
        return
      }

      const gestoresData: Gestor[] = []
      snapshot.forEach((doc) => {
        const data = doc.data() as Gestor
        gestoresData.push({
          id: doc.id,
          ...data,
        })
      })

      setGestores(gestoresData)
      setFilteredGestores(gestoresData)

      // Configurar paginação
      const first = snapshot.docs[0]
      const last = snapshot.docs[snapshot.docs.length - 1]
      setFirstDoc(first)
      setLastDoc(last)

      // Calcular total de páginas
      const totalDocs = await getDocs(query(gestoresRef))
      setTotalPages(Math.ceil(totalDocs.size / pageSize))

      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar gestores:", err)
      setError("Falha ao carregar a lista de gestores")
      setLoading(false)
    }
  }

  const handleNextPage = async () => {
    if (currentPage >= totalPages || !lastDoc) return

    try {
      setLoading(true)
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const gestoresRef = collection(db, "gestores")
      const q = query(gestoresRef, orderBy("nome"), startAfter(lastDoc), limit(itemsPerPage))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      const gestoresData: Gestor[] = []
      snapshot.forEach((doc) => {
        const data = doc.data() as Gestor
        gestoresData.push({
          id: doc.id,
          ...data,
        })
      })

      setGestores(gestoresData)
      setFilteredGestores(gestoresData)

      // Atualizar último documento
      const last = snapshot.docs[snapshot.docs.length - 1]
      setLastDoc(last)

      setCurrentPage(currentPage + 1)
      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar próxima página:", err)
      setError("Falha ao carregar a próxima página")
      setLoading(false)
    }
  }

  const handlePrevPage = async () => {
    if (currentPage <= 1 || !firstDoc) return

    try {
      setLoading(true)
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const gestoresRef = collection(db, "gestores")
      // Buscar a página anterior é mais complexo, precisamos recalcular
      const q = query(gestoresRef, orderBy("nome"), limit(itemsPerPage * (currentPage - 1)))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      // Pegar apenas os últimos itemsPerPage documentos
      const startIndex = Math.max(0, snapshot.docs.length - itemsPerPage)
      const relevantDocs = snapshot.docs.slice(startIndex)

      const gestoresData: Gestor[] = []
      relevantDocs.forEach((doc) => {
        const data = doc.data() as Gestor
        gestoresData.push({
          id: doc.id,
          ...data,
        })
      })

      setGestores(gestoresData)
      setFilteredGestores(gestoresData)

      // Atualizar primeiro e último documento
      const first = relevantDocs[0]
      const last = relevantDocs[relevantDocs.length - 1]
      setFirstDoc(first)
      setLastDoc(last)

      setCurrentPage(currentPage - 1)
      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar página anterior:", err)
      setError("Falha ao carregar a página anterior")
      setLoading(false)
    }
  }

  const handleEditGestor = (gestor: Gestor) => {
    setSelectedGestor(gestor)
    setIsEditModalOpen(true)
  }

  const handleDeleteGestor = (gestor: Gestor) => {
    setSelectedGestor(gestor)
    setIsDeleteModalOpen(true)
  }

  const handleGestorUpdated = () => {
    // Recarregar a lista após edição
    fetchGestores()
    setIsEditModalOpen(false)
    setSelectedGestor(null)
  }

  const handleGestorDeleted = () => {
    // Recarregar a lista após exclusão
    fetchGestores()
    setIsDeleteModalOpen(false)
    setSelectedGestor(null)
  }

  return (
    <div>
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por nome, email, cidade ou estado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-2 w-full border-gray-200 rounded-md focus:border-brand-green focus:ring-brand-green"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">WhatsApp</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Cidade/Estado</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Vendas no Mês</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ganhos Totais</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              Array(5)
                .fill(0)
                .map((_, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-40"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-28"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                    </td>
                  </tr>
                ))
            ) : error ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredGestores.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  Nenhum gestor encontrado
                </td>
              </tr>
            ) : (
              filteredGestores.map((gestor) => (
                <tr key={gestor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{gestor.nome}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{gestor.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{gestor.whatsapp}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {gestor.cidade}/{gestor.estado}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{gestor.vendasMes || 0}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(gestor.ganhosTotais || 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-brand-blue border-brand-blue hover:bg-brand-blue/10"
                        onClick={() => handleEditGestor(gestor)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteGestor(gestor)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Excluir
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 flex items-center justify-between border-t border-gray-100">
        <div className="text-sm text-gray-500">
          Mostrando <span className="font-medium">{filteredGestores.length}</span> gestores
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => {
            if (page > currentPage) {
              handleNextPage()
            } else if (page < currentPage) {
              handlePrevPage()
            }
          }}
        />
      </div>
      {/* Modais */}
      {selectedGestor && (
        <>
          <EditGestorModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            gestor={selectedGestor}
            onGestorUpdated={handleGestorUpdated}
          />
          <DeleteGestorModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            gestor={selectedGestor}
            onGestorDeleted={handleGestorDeleted}
          />
        </>
      )}
    </div>
  )
}
