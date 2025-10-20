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
import { Search, FileText, Download, Edit, Trash2, X, AlertCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { initFirestore } from "@/lib/firestore"
import { Pagination } from "@/components/ui/pagination"
import { EditMedicoModal } from "./edit-medico-modal"
import { DeleteMedicoModal } from "./delete-medico-modal"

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

export function MedicosList() {
  const [medicos, setMedicos] = useState<Medico[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredMedicos, setFilteredMedicos] = useState<Medico[]>([])

  // Paginação
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 10

  // Último documento para paginação
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
  const [firstDoc, setFirstDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)

  // Modais
  const [selectedMedico, setSelectedMedico] = useState<Medico | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  // Preview
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)

  useEffect(() => {
    fetchMedicos()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = medicos.filter(
        (medico) =>
          medico.id.toString().includes(searchTerm) ||
          medico.usuario_id.toString().includes(searchTerm) ||
          medico.especialidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (medico.nome_completo && medico.nome_completo.toLowerCase().includes(searchTerm.toLowerCase())),
      )
      setFilteredMedicos(filtered)
    } else {
      setFilteredMedicos(medicos)
    }
  }, [searchTerm, medicos])

  const fetchMedicos = async (pageSize = itemsPerPage) => {
    setLoading(true)
    try {
      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      const medicosRef = collection(db, "medicos")
      const q = query(medicosRef, orderBy("id"), limit(pageSize))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setMedicos([])
        setLoading(false)
        return
      }

      const medicosData: Medico[] = []
      snapshot.forEach((doc) => {
        medicosData.push({ ...(doc.data() as Medico), docId: doc.id })
      })

      setMedicos(medicosData)
      setFilteredMedicos(medicosData)

      // Configurar paginação
      const first = snapshot.docs[0]
      const last = snapshot.docs[snapshot.docs.length - 1]
      setFirstDoc(first)
      setLastDoc(last)

      // Calcular total de páginas
      const totalDocs = await getDocs(query(medicosRef))
      setTotalPages(Math.ceil(totalDocs.size / pageSize))

      setLoading(false)
    } catch (err) {
      console.error("Erro ao buscar médicos:", err)
      setError("Falha ao carregar a lista de médicos")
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

      const medicosRef = collection(db, "medicos")
      const q = query(medicosRef, orderBy("id"), startAfter(lastDoc), limit(itemsPerPage))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      const medicosData: Medico[] = []
      snapshot.forEach((doc) => {
        medicosData.push({ ...(doc.data() as Medico), docId: doc.id })
      })

      setMedicos(medicosData)
      setFilteredMedicos(medicosData)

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

      const medicosRef = collection(db, "medicos")
      // Buscar a página anterior é mais complexo, precisamos recalcular
      const q = query(medicosRef, orderBy("id"), limit(itemsPerPage * (currentPage - 1)))

      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        setLoading(false)
        return
      }

      // Pegar apenas os últimos itemsPerPage documentos
      const startIndex = Math.max(0, snapshot.docs.length - itemsPerPage)
      const relevantDocs = snapshot.docs.slice(startIndex)

      const medicosData: Medico[] = []
      relevantDocs.forEach((doc) => {
        medicosData.push({ ...(doc.data() as Medico), docId: doc.id })
      })

      setMedicos(medicosData)
      setFilteredMedicos(medicosData)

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

  const getProxyUrl = (originalUrl: string) => {
    return `/api/proxy?url=${encodeURIComponent(originalUrl)}`
  }

  const handleDownloadCRLV = async (medico: Medico) => {
    if (medico.crlv_url) {
      try {
        const proxyUrl = getProxyUrl(medico.crlv_url)

        // Fazer fetch da imagem através do proxy
        const response = await fetch(proxyUrl)

        if (!response.ok) {
          throw new Error(`Erro ao baixar: ${response.statusText}`)
        }

        const blob = await response.blob()

        // Criar URL temporária para o blob
        const url = window.URL.createObjectURL(blob)

        // Criar elemento de link temporário para download
        const link = document.createElement("a")
        link.href = url
        link.download = medico.crlv_filename || `crlv_medico_${medico.id}.png`
        document.body.appendChild(link)
        link.click()

        // Limpar
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } catch (error) {
        console.error("Erro ao baixar CRLV:", error)
        alert("Erro ao baixar o documento. Tente novamente.")
      }
    }
  }

  const handleEdit = (medico: Medico) => {
    setSelectedMedico(medico)
    setIsEditModalOpen(true)
  }

  const handleDelete = (medico: Medico) => {
    setSelectedMedico(medico)
    setIsDeleteModalOpen(true)
  }

  const handleMedicoUpdated = () => {
    fetchMedicos()
  }

  const handleMedicoDeleted = () => {
    fetchMedicos()
  }

  const handlePreview = (medico: Medico) => {
    if (medico.crlv_url) {
      setPreviewLoading(true)
      setPreviewError(null)
      setIsPreviewOpen(true)

      // Usar a URL do proxy para evitar problemas de CORS
      const proxyUrl = getProxyUrl(medico.crlv_url)
      setPreviewImage(proxyUrl)

      // Verificar se a imagem carrega corretamente
      const img = new Image()
      img.onload = () => {
        setPreviewLoading(false)
      }
      img.onerror = () => {
        setPreviewLoading(false)
        setPreviewError("Não foi possível carregar a imagem. Verifique a URL ou tente novamente mais tarde.")
      }
      img.src = proxyUrl
    }
  }

  return (
    <div>
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por ID, Usuário ID, Nome ou Especialidade..."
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
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Usuário ID</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Especialidade</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Documento CRLV</th>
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
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-12"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-40"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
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
                <td colSpan={6} className="px-6 py-4 text-center text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredMedicos.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  Nenhum médico encontrado
                </td>
              </tr>
            ) : (
              filteredMedicos.map((medico) => (
                <tr key={medico.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{medico.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{medico.usuario_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                    {medico.nome_completo || "Nome não informado"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{medico.especialidade}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {medico.crlv_filename ? (
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-600 truncate max-w-32">{medico.crlv_filename}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">Não anexado</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      {medico.crlv_url && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-brand-blue border-brand-blue hover:bg-brand-blue/10"
                            onClick={() => handlePreview(medico)}
                          >
                            <FileText className="h-4 w-4 mr-1" />
                            Ver
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => handleDownloadCRLV(medico)}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Baixar
                          </Button>
                        </>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-amber-600 border-amber-600 hover:bg-amber-50"
                        onClick={() => handleEdit(medico)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(medico)}
                      >
                        <Trash2 className="h-4 w-4" />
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
          Mostrando <span className="font-medium">{filteredMedicos.length}</span> médicos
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

      {selectedMedico && (
        <>
          <EditMedicoModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            medico={selectedMedico}
            onMedicoUpdated={handleMedicoUpdated}
          />
          <DeleteMedicoModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            medico={selectedMedico}
            onMedicoDeleted={handleMedicoDeleted}
          />
        </>
      )}

      {/* Modal de Preview */}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="text-lg font-medium">Preview do Documento CRLV</h3>
              <button
                onClick={() => {
                  setIsPreviewOpen(false)
                  setPreviewImage(null)
                  setPreviewError(null)
                }}
                className="text-gray-400 hover:text-gray-500 focus:outline-none"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center" style={{ minHeight: "300px" }}>
              {previewLoading ? (
                <div className="text-center">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand-green border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                  <p className="mt-2 text-gray-600">Carregando imagem...</p>
                </div>
              ) : previewError ? (
                <div className="text-center text-red-500">
                  <AlertCircle size={48} className="mx-auto mb-2" />
                  <p>{previewError}</p>
                </div>
              ) : previewImage ? (
                <img
                  src={previewImage || "/placeholder.svg"}
                  alt="Documento CRLV"
                  className="max-w-full max-h-[70vh] object-contain mx-auto"
                />
              ) : (
                <div className="text-center text-gray-500">
                  <p>Nenhuma imagem disponível</p>
                </div>
              )}
            </div>
            <div className="flex justify-end space-x-3 p-4 border-t border-gray-100">
              <Button
                variant="outline"
                onClick={() => {
                  setIsPreviewOpen(false)
                  setPreviewImage(null)
                  setPreviewError(null)
                }}
              >
                Fechar
              </Button>
              {previewImage && !previewError && !previewLoading && (
                <Button
                  className="bg-brand-green hover:bg-brand-green/90 text-white"
                  onClick={() => {
                    const medico = filteredMedicos.find((m) => getProxyUrl(m.crlv_url || "") === previewImage)
                    if (medico) handleDownloadCRLV(medico)
                  }}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Baixar Documento
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
