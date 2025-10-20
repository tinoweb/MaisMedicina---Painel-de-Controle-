"use client"

import { useState, useEffect } from "react"
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  deleteDoc,
  doc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore"
import { Search, ChevronDown, ChevronUp, Users, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { initFirestore } from "@/lib/firestore"
import { Pagination } from "@/components/ui/pagination"
import { formatDate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { DependentesModal } from "@/components/pacientes/dependentes-modal"
import { DeletePatientModal } from "@/components/pacientes/delete-patient-modal"

interface Paciente {
  id: string
  nome: string
  email: string
  whatsapp: string
  cpf?: string
  cidade: string
  estado: string
  tipo: string
  dataCadastro: Date
}

export function PacientesList() {
  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredPacientes, setFilteredPacientes] = useState<Paciente[]>([])

  // Estado para o modal de dependentes
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedPaciente, setSelectedPaciente] = useState<Paciente | null>(null)

  // Paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 10

  // Último documento para paginação
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
  const [firstDoc, setFirstDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)

  // Estado para ordenação
  const [sortField, setSortField] = useState<keyof Paciente>("nome")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  // Adicionar após os outros estados
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [patientToDelete, setPatientToDelete] = useState<Paciente | null>(null)
  const [deletingPatient, setDeletingPatient] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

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
    fetchPacientes()
  }, [sortField, sortDirection])

  useEffect(() => {
    if (searchTerm) {
      const filtered = pacientes.filter(
        (paciente) =>
          paciente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
          paciente.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          paciente.cidade.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredPacientes(filtered)
    } else {
      setFilteredPacientes(pacientes)
    }
  }, [searchTerm, pacientes])

  const fetchPacientes = async (pageSize = itemsPerPage) => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const usuariosRef = collection(db, "usuarios")
      const q = query(usuariosRef, orderBy(sortField, sortDirection), limit(pageSize))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setPacientes([])
        setLoading(false)
        return
      }

      const pacientesData: Paciente[] = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        pacientesData.push({
          id: doc.id,
          nome: data.nome || "",
          email: data.email || "",
          whatsapp: data.whatsapp || "",
          cpf: data.cpf || "",
          cidade: data.cidade || "",
          estado: data.estado || "",
          tipo: data.tipo || data.tipoUsuario || "titular",
          dataCadastro: processarData(data.dataCadastro),
        })
      })

      setPacientes(pacientesData)
      setFilteredPacientes(pacientesData)

      // Configurar paginação
      const first = snapshot.docs[0]
      const last = snapshot.docs[snapshot.docs.length - 1]
      setFirstDoc(first)
      setLastDoc(last)

      // Calcular total de páginas
      const totalDocs = await getDocs(query(usuariosRef))
      setTotalPages(Math.ceil(totalDocs.size / pageSize))

      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar pacientes:", err)
      setError("Falha ao carregar a lista de pacientes")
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

      const usuariosRef = collection(db, "usuarios")
      const q = query(usuariosRef, orderBy(sortField, sortDirection), startAfter(lastDoc), limit(itemsPerPage))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      const pacientesData: Paciente[] = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        pacientesData.push({
          id: doc.id,
          nome: data.nome || "",
          email: data.email || "",
          whatsapp: data.whatsapp || "",
          cpf: data.cpf || "",
          cidade: data.cidade || "",
          estado: data.estado || "",
          tipo: data.tipo || data.tipoUsuario || "titular",
          dataCadastro: processarData(data.dataCadastro),
        })
      })

      setPacientes(pacientesData)
      setFilteredPacientes(pacientesData)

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

      const usuariosRef = collection(db, "usuarios")
      // Buscar a página anterior é mais complexo, precisamos recalcular
      const q = query(usuariosRef, orderBy(sortField, sortDirection), limit(itemsPerPage * (currentPage - 1)))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      // Pegar apenas os últimos itemsPerPage documentos
      const startIndex = Math.max(0, snapshot.docs.length - itemsPerPage)
      const relevantDocs = snapshot.docs.slice(startIndex)

      const pacientesData: Paciente[] = []
      relevantDocs.forEach((doc) => {
        const data = doc.data()
        pacientesData.push({
          id: doc.id,
          nome: data.nome || "",
          email: data.email || "",
          whatsapp: data.whatsapp || "",
          cpf: data.cpf || "",
          cidade: data.cidade || "",
          estado: data.estado || "",
          tipo: data.tipo || data.tipoUsuario || "titular",
          dataCadastro: processarData(data.dataCadastro),
        })
      })

      setPacientes(pacientesData)
      setFilteredPacientes(pacientesData)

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

  const handleSort = (field: keyof Paciente) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const handleDeleteClick = (paciente: Paciente) => {
    setPatientToDelete(paciente)
    setIsDeleteModalOpen(true)
  }

  const handlePatientDeleted = (patientId: string) => {
    // Remover do estado local
    setPacientes((prevPacientes) => prevPacientes.filter((p) => p.id !== patientId))
    setFilteredPacientes((prevPacientes) => prevPacientes.filter((p) => p.id !== patientId))
    setIsDeleteModalOpen(false)
    setPatientToDelete(null)
  }

  const handleDeletePatient = async () => {
    if (!patientToDelete) return

    try {
      setDeletingPatient(patientToDelete.id)
      const { db, error } = initFirestore()

      if (error || !db) {
        console.error("Falha ao conectar com o Firestore:", error)
        setDeletingPatient(null)
        return
      }

      // Excluir o documento do Firestore
      const patientRef = doc(db, "usuarios", patientToDelete.id)
      await deleteDoc(patientRef)

      // Remover do estado local
      setPacientes((prevPacientes) => prevPacientes.filter((p) => p.id !== patientToDelete.id))
      setFilteredPacientes((prevPacientes) => prevPacientes.filter((p) => p.id !== patientToDelete.id))

      setDeletingPatient(null)
      setShowDeleteConfirm(false)
      setPatientToDelete(null)
    } catch (err) {
      console.error("Erro ao excluir paciente:", err)
      setDeletingPatient(null)
    }
  }

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false)
    setPatientToDelete(null)
  }

  const handleViewDependentes = (paciente: Paciente) => {
    if (paciente.tipo === "titular") {
      setSelectedPaciente(paciente)
      setIsModalOpen(true)
    }
  }

  const renderSortIcon = (field: keyof Paciente) => {
    if (sortField !== field) return null
    return sortDirection === "asc" ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />
  }

  return (
    <div>
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por nome, email ou cidade..."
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
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("nome")}
              >
                <div className="flex items-center">Nome {renderSortIcon("nome")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("email")}
              >
                <div className="flex items-center">Email {renderSortIcon("email")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("whatsapp")}
              >
                <div className="flex items-center">WhatsApp {renderSortIcon("whatsapp")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("cidade")}
              >
                <div className="flex items-center">Cidade {renderSortIcon("cidade")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("estado")}
              >
                <div className="flex items-center">Estado {renderSortIcon("estado")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("tipo")}
              >
                <div className="flex items-center">Tipo {renderSortIcon("tipo")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("dataCadastro")}
              >
                <div className="flex items-center">Data de Cadastro {renderSortIcon("dataCadastro")}</div>
              </th>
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
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                    </td>
                  </tr>
                ))
            ) : error ? (
              <tr>
                <td colSpan={8} className="px-6 py-4 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredPacientes.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                  Nenhum paciente encontrado
                </td>
              </tr>
            ) : (
              filteredPacientes.map((paciente) => (
                <tr key={paciente.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{paciente.nome}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{paciente.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{paciente.whatsapp}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{paciente.cidade}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{paciente.estado}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Badge variant={paciente.tipo === "titular" ? "primary" : "secondary"} className="capitalize">
                      {paciente.tipo}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(paciente.dataCadastro)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      {paciente.tipo === "titular" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-brand-blue border-brand-blue hover:bg-brand-blue/10"
                          onClick={() => handleViewDependentes(paciente)}
                        >
                          <Users className="h-4 w-4 mr-1" />
                          Dependentes
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteClick(paciente)}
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
          Mostrando <span className="font-medium">{filteredPacientes.length}</span> pacientes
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

      {selectedPaciente && (
        <DependentesModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} paciente={selectedPaciente} />
      )}

      {/* Modal de exclusão */}
      {patientToDelete && (
        <DeletePatientModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          paciente={patientToDelete}
          onPatientDeleted={handlePatientDeleted}
        />
      )}

      {/* Modal de confirmação de exclusão */}
      {showDeleteConfirm && patientToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Confirmar Exclusão</h3>
              <p className="text-sm text-gray-500 mb-6">
                Tem certeza que deseja excluir o paciente <strong>{patientToDelete.nome}</strong>? Esta ação não pode
                ser desfeita.
              </p>
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={handleCancelDelete}
                  disabled={deletingPatient === patientToDelete.id}
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleDeletePatient}
                  disabled={deletingPatient === patientToDelete.id}
                >
                  {deletingPatient === patientToDelete.id ? "Excluindo..." : "Excluir"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
