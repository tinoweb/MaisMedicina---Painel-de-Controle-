"use client"

import { useState, useEffect } from "react"
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  startAfter,
  doc,
  updateDoc,
  Timestamp,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
  type OrderByDirection,
} from "firebase/firestore"
import { Search, ChevronUp, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { initFirestore } from "@/lib/firestore"
import { Pagination } from "@/components/ui/pagination"
import { formatCurrency, formatDate } from "@/lib/utils"
// Remover a importação da Badge
import { Switch } from "@/components/ui/switch"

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

export function ProgramasList() {
  const [programas, setProgramas] = useState<Programa[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredProgramas, setFilteredProgramas] = useState<Programa[]>([])
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

  // Estado para ordenação
  const [sortField, setSortField] = useState<keyof Programa>("nome")
  const [sortDirection, setSortDirection] = useState<OrderByDirection>("asc")

  // Paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 10

  // Último documento para paginação
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
  const [firstDoc, setFirstDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)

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
    fetchProgramas()
  }, [sortField, sortDirection])

  useEffect(() => {
    if (searchTerm) {
      const filtered = programas.filter((programa) => programa.nome.toLowerCase().includes(searchTerm.toLowerCase()))
      setFilteredProgramas(filtered)
    } else {
      setFilteredProgramas(programas)
    }
  }, [searchTerm, programas])

  const contarUsuariosPorPrograma = async (db: any, programaId: string): Promise<number> => {
    try {
      const usuariosRef = collection(db, "usuarios")
      const q = query(usuariosRef, where("planId", "==", programaId), where("subscriptionStatus", "==", "paid"))
      const snapshot = await getDocs(q)
      return snapshot.size
    } catch (error) {
      console.error("Erro ao contar usuários do programa:", error)
      return 0
    }
  }

  const fetchProgramas = async (pageSize = itemsPerPage) => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const programasRef = collection(db, "programas")
      const q = query(programasRef, orderBy(sortField, sortDirection), limit(pageSize))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setProgramas([])
        setLoading(false)
        return
      }

      const programasData: Programa[] = []

      // Processar cada programa e contar usuários
      for (const doc of snapshot.docs) {
        const data = doc.data()
        const quantidadeUsuarios = await contarUsuariosPorPrograma(db, doc.id)

        programasData.push({
          id: doc.id,
          nome: data.nome || "",
          valor: data.valor || 0,
          recorrencia: data.recorrencia || "",
          status: data.status || "inativo",
          quantidadeUsuarios: quantidadeUsuarios,
          dataUltimaAtualizacao: processarData(data.dataUltimaAtualizacao),
          descricao: data.descricao || [],
        })
      }

      setProgramas(programasData)
      setFilteredProgramas(programasData)

      // Configurar paginação
      const first = snapshot.docs[0]
      const last = snapshot.docs[snapshot.docs.length - 1]
      setFirstDoc(first)
      setLastDoc(last)

      // Calcular total de páginas
      const totalDocs = await getDocs(query(programasRef))
      setTotalPages(Math.ceil(totalDocs.size / pageSize))

      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar programas:", err)
      setError("Falha ao carregar a lista de programas")
      setLoading(false)
    }
  }

  const handleSort = (field: keyof Programa) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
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

      const programasRef = collection(db, "programas")
      const q = query(programasRef, orderBy(sortField, sortDirection), startAfter(lastDoc), limit(itemsPerPage))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      const programasData: Programa[] = []
      for (const doc of snapshot.docs) {
        const data = doc.data()
        const quantidadeUsuarios = await contarUsuariosPorPrograma(db, doc.id)

        programasData.push({
          id: doc.id,
          nome: data.nome || "",
          valor: data.valor || 0,
          recorrencia: data.recorrencia || "",
          status: data.status || "inativo",
          quantidadeUsuarios: quantidadeUsuarios,
          dataUltimaAtualizacao: processarData(data.dataUltimaAtualizacao),
          descricao: data.descricao || [],
        })
      }

      setProgramas(programasData)
      setFilteredProgramas(programasData)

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

      const programasRef = collection(db, "programas")
      // Buscar a página anterior é mais complexo, precisamos recalcular
      const q = query(programasRef, orderBy(sortField, sortDirection), limit(itemsPerPage * (currentPage - 1)))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      // Pegar apenas os últimos itemsPerPage documentos
      const startIndex = Math.max(0, snapshot.docs.length - itemsPerPage)
      const relevantDocs = snapshot.docs.slice(startIndex)

      const programasData: Programa[] = []
      for (const doc of relevantDocs) {
        const data = doc.data()
        const quantidadeUsuarios = await contarUsuariosPorPrograma(db, doc.id)

        programasData.push({
          id: doc.id,
          nome: data.nome || "",
          valor: data.valor || 0,
          recorrencia: data.recorrencia || "",
          status: data.status || "inativo",
          quantidadeUsuarios: quantidadeUsuarios,
          dataUltimaAtualizacao: processarData(data.dataUltimaAtualizacao),
          descricao: data.descricao || [],
        })
      }

      setProgramas(programasData)
      setFilteredProgramas(programasData)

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

  const handleToggleStatus = async (programaId: string, currentStatus: string) => {
    try {
      setUpdatingStatus(programaId)
      const { db, error } = initFirestore()

      if (error || !db) {
        console.error("Falha ao conectar com o Firestore:", error)
        setUpdatingStatus(null)
        return
      }

      const programaRef = doc(db, "programas", programaId)
      const novoStatus = currentStatus === "ativo" ? "inativo" : "ativo"

      // Atualizar documento no Firestore
      await updateDoc(programaRef, {
        status: novoStatus,
        dataUltimaAtualizacao: Timestamp.now(),
      })

      // Atualizar estado local
      setProgramas((prevProgramas) =>
        prevProgramas.map((programa) =>
          programa.id === programaId
            ? { ...programa, status: novoStatus, dataUltimaAtualizacao: new Date() }
            : programa,
        ),
      )

      setFilteredProgramas((prevProgramas) =>
        prevProgramas.map((programa) =>
          programa.id === programaId
            ? { ...programa, status: novoStatus, dataUltimaAtualizacao: new Date() }
            : programa,
        ),
      )

      setUpdatingStatus(null)
    } catch (err) {
      console.error("Erro ao atualizar status do programa:", err)
      setUpdatingStatus(null)
    }
  }

  const renderSortIcon = (field: keyof Programa) => {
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
            placeholder="Buscar por nome do programa..."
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
                onClick={() => handleSort("valor")}
              >
                <div className="flex items-center">Valor {renderSortIcon("valor")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("recorrencia")}
              >
                <div className="flex items-center">Recorrência {renderSortIcon("recorrencia")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("status")}
              >
                <div className="flex items-center">Status {renderSortIcon("status")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("quantidadeUsuarios")}
              >
                <div className="flex items-center">Usuários {renderSortIcon("quantidadeUsuarios")}</div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("dataUltimaAtualizacao")}
              >
                <div className="flex items-center">Última Atualização {renderSortIcon("dataUltimaAtualizacao")}</div>
              </th>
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
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-12"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                    </td>
                  </tr>
                ))
            ) : error ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredProgramas.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  Nenhum programa encontrado
                </td>
              </tr>
            ) : (
              filteredProgramas.map((programa) => (
                <tr key={programa.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{programa.nome}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(programa.valor)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{programa.recorrencia}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Switch
                      checked={programa.status === "ativo"}
                      onCheckedChange={() => handleToggleStatus(programa.id, programa.status)}
                      disabled={updatingStatus === programa.id}
                      className={updatingStatus === programa.id ? "opacity-50" : ""}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{programa.quantidadeUsuarios}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(programa.dataUltimaAtualizacao)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 flex items-center justify-between border-t border-gray-100">
        <div className="text-sm text-gray-500">
          Mostrando <span className="font-medium">{filteredProgramas.length}</span> programas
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
    </div>
  )
}
