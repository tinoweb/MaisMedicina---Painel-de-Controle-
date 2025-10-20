"use client"

import type React from "react"

import { useState } from "react"
import { collection, addDoc, getDocs } from "firebase/firestore"
import { X, Upload, FileText, AlertCircle, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { initFirestore } from "@/lib/firestore"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createUserWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { uploadFile, generateUniqueFileName } from "@/lib/storage"

interface AddMedicoModalProps {
  isOpen: boolean
  onClose: () => void
}

interface FormData {
  nomeCompleto: string
  cpf: string
  senha: string
  especialidade: string
  crlvFile: File | null
  crlvUrl: string
  assinatura: string
  assinatura_senha: string
  email: string
}

export function AddMedicoModal({ isOpen, onClose }: AddMedicoModalProps) {
  const [formData, setFormData] = useState<FormData>({
    nomeCompleto: "",
    cpf: "",
    senha: "",
    especialidade: "",
    crlvFile: null,
    crlvUrl: "",
    assinatura: "",
    assinatura_senha: "",
    email: "",
  })

  const [loading, setLoading] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showAssinaturaPassword, setShowAssinaturaPassword] = useState(false)

  // Função para aplicar máscara no CPF
  const formatCPF = (value: string): string => {
    const numbers = value.replace(/\D/g, "")

    if (numbers.length <= 3) {
      return numbers
    } else if (numbers.length <= 6) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3)}`
    } else if (numbers.length <= 9) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`
    } else {
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`
    }
  }

  // Função para gerar senha baseada nos últimos 6 dígitos do CPF
  const generatePasswordFromCPF = (cpf: string): string => {
    const numbers = cpf.replace(/\D/g, "")
    if (numbers.length >= 6) {
      return numbers.slice(-6) // Últimos 6 dígitos
    }
    return ""
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    if (name === "cpf") {
      const formattedValue = formatCPF(value)
      const senha = generatePasswordFromCPF(formattedValue)

      setFormData({
        ...formData,
        [name]: formattedValue,
        senha: senha,
      })
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleSelectChange = (value: string) => {
    setFormData({
      ...formData,
      especialidade: value,
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) {
      // Validar tipo de arquivo
      const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
      if (!allowedTypes.includes(file.type)) {
        setError("Formato de arquivo não suportado. Use PDF, JPG ou PNG.")
        return
      }

      // Validar tamanho do arquivo (máximo 5MB)
      const maxSize = 5 * 1024 * 1024 // 5MB em bytes
      if (file.size > maxSize) {
        setError("Arquivo muito grande. O tamanho máximo é 5MB.")
        return
      }

      setFormData({
        ...formData,
        crlvFile: file,
      })
      setError(null)
    }
  }

  const uploadFileToStorage = async (file: File): Promise<{ url: string; filename: string }> => {
    setUploadingFile(true)

    try {
      // Gerar um nome de arquivo único
      const uniqueFilename = generateUniqueFileName(file)

      // Caminho para o arquivo no bucket "crlv"
      const filePath = `crlv/${uniqueFilename}`

      // Fazer upload do arquivo para o Firebase Storage
      const downloadURL = await uploadFile(file, filePath)

      setUploadingFile(false)
      return {
        url: downloadURL,
        filename: uniqueFilename,
      }
    } catch (error) {
      console.error("Erro ao fazer upload do arquivo:", error)
      setUploadingFile(false)
      throw new Error("Falha no upload do arquivo para o Firebase Storage")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      // Validação básica
      if (!formData.nomeCompleto || !formData.cpf || !formData.especialidade) {
        setError("Por favor, preencha os campos obrigatórios: Nome Completo, CPF e Especialidade")
        setLoading(false)
        return
      }

      // Validar formato do CPF
      const cpfNumbers = formData.cpf.replace(/\D/g, "")
      if (cpfNumbers.length !== 11) {
        setError("CPF deve ter 11 dígitos")
        setLoading(false)
        return
      }

      const { db, error } = initFirestore()

      if (error || !db) {
        setError(error || "Falha ao conectar com o Firestore")
        setLoading(false)
        return
      }

      // Upload do arquivo CRLV para o Firebase Storage
      let crlvUrl = ""
      let crlvFilename = ""
      if (formData.crlvFile) {
        try {
          const uploadResult = await uploadFileToStorage(formData.crlvFile)
          crlvUrl = uploadResult.url
          crlvFilename = uploadResult.filename
          console.log("Arquivo CRLV enviado com sucesso:", crlvUrl)
        } catch (uploadError) {
          setError("Falha no upload do documento CRLV para o Firebase Storage")
          setLoading(false)
          return
        }
      }

      // Obter o próximo ID disponível
      const medicosRef = collection(db, "medicos")
      const snapshot = await getDocs(medicosRef)

      // Encontrar o maior ID atual e incrementar
      let maxId = 0
      snapshot.forEach((doc) => {
        const data = doc.data()
        if (data.id && data.id > maxId) {
          maxId = data.id
        }
      })

      // Gerar um ID de usuário aleatório entre 1000 e 9999
      const usuarioId = Math.floor(Math.random() * 9000) + 1000

      // Criar email para o médico (se não existir)
      const emailMedico = formData.email || `medico${maxId + 1}@maisbrasiltelemedicina.com.br`

      // Criar usuário no Firebase Authentication
      try {
        await createUserWithEmailAndPassword(auth, emailMedico, formData.senha)
        console.log("Usuário criado com sucesso no Firebase Authentication")
      } catch (authError: any) {
        console.error("Erro ao criar usuário no Firebase Authentication:", authError)

        // Verificar se o erro é de email já existente
        if (authError.code === "auth/email-already-in-use") {
          setError("Este email já está em uso. Por favor, use outro email.")
          setLoading(false)
          return
        }

        // Outros erros de autenticação
        if (authError.code === "auth/invalid-email") {
          setError("Email inválido. Por favor, verifique o formato do email.")
          setLoading(false)
          return
        }

        if (authError.code === "auth/weak-password") {
          setError("A senha é muito fraca. Por favor, use uma senha mais forte.")
          setLoading(false)
          return
        }

        // Se for outro erro, continuar com a criação do médico no Firestore
        console.warn("Não foi possível criar o usuário no Authentication, mas continuando com o cadastro no Firestore")
      }

      // Preparar dados para salvar
      const dataToSave = {
        id: maxId + 1,
        usuario_id: usuarioId,
        nome_completo: formData.nomeCompleto,
        email: emailMedico,
        cpf: formData.cpf.replace(/\D/g, ""), // Salvar apenas números
        senha: formData.senha,
        especialidade: formData.especialidade,
        crlv_url: crlvUrl,
        crlv_filename: crlvFilename,
        assinatura: formData.assinatura,
        assinatura_senha: formData.assinatura_senha,
        data_cadastro: new Date().toISOString(),
      }

      // Adicionar médico ao Firestore
      await addDoc(medicosRef, dataToSave)

      // Resetar formulário e mostrar mensagem de sucesso
      setFormData({
        nomeCompleto: "",
        cpf: "",
        senha: "",
        especialidade: "",
        crlvFile: null,
        crlvUrl: "",
        assinatura: "",
        assinatura_senha: "",
        email: "",
      })

      setSuccess(true)
      setLoading(false)

      // Fechar modal após 2 segundos
      setTimeout(() => {
        onClose()
        setSuccess(false)
      }, 2000)
    } catch (err) {
      console.error("Erro ao adicionar médico:", err)
      setError("Falha ao adicionar médico. Tente novamente.")
      setLoading(false)
    }
  }

  const removeFile = () => {
    setFormData({
      ...formData,
      crlvFile: null,
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-lg font-medium">Adicionar Médico</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500 focus:outline-none">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-4 overflow-y-auto flex-1">
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="mb-4 bg-green-50 border-green-500 text-green-700">
                <AlertDescription>Médico adicionado com sucesso!</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <div>
                <Label htmlFor="nomeCompleto" className="text-sm font-medium text-gray-700">
                  Nome Completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nomeCompleto"
                  name="nomeCompleto"
                  type="text"
                  value={formData.nomeCompleto}
                  onChange={handleChange}
                  className="mt-1"
                  required
                  placeholder="Nome completo do médico"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder="email@exemplo.com"
                />
                <p className="text-xs text-gray-500 mt-1">Se não for informado, será gerado automaticamente</p>
              </div>

              <div>
                <Label htmlFor="cpf" className="text-sm font-medium text-gray-700">
                  CPF <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cpf"
                  name="cpf"
                  type="text"
                  value={formData.cpf}
                  onChange={handleChange}
                  className="mt-1"
                  required
                  placeholder="000.000.000-00"
                  maxLength={14}
                />
                <p className="text-xs text-gray-500 mt-1">
                  A senha será gerada automaticamente com os últimos 6 dígitos
                </p>
              </div>

              <div>
                <Label htmlFor="senha" className="text-sm font-medium text-gray-700">
                  Senha (Gerada Automaticamente)
                </Label>
                <div className="relative">
                  <Input
                    id="senha"
                    name="senha"
                    type={showPassword ? "text" : "password"}
                    value={formData.senha}
                    className="mt-1 bg-gray-50 pr-10"
                    disabled
                    placeholder="Será gerada automaticamente"
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 transform -translate-y-1/4 text-gray-500"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Baseada nos últimos 6 dígitos do CPF</p>
              </div>

              <div>
                <Label htmlFor="especialidade" className="text-sm font-medium text-gray-700">
                  Especialidade <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.especialidade} onValueChange={handleSelectChange}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione a especialidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Clínico Geral">Clínico Geral</SelectItem>
                    <SelectItem value="Psicólogo">Psicólogo</SelectItem>
                    <SelectItem value="Nutricionista">Nutricionista</SelectItem>
                    <SelectItem value="Especialidades Médicas">Especialidades Médicas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="crlv" className="text-sm font-medium text-gray-700">
                  Documento CRLV <span className="text-red-500">*</span>
                </Label>

                {!formData.crlvFile ? (
                  <div className="mt-1">
                    <label
                      htmlFor="crlv-upload"
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Clique para fazer upload</span> ou arraste o arquivo
                        </p>
                        <p className="text-xs text-gray-500">PDF, JPG ou PNG (máx. 5MB)</p>
                      </div>
                      <input
                        id="crlv-upload"
                        type="file"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="mt-1 p-3 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <FileText className="w-5 h-5 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{formData.crlvFile.name}</p>
                          <p className="text-xs text-gray-500">
                            {(formData.crlvFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button type="button" onClick={removeFile} className="text-red-500 hover:text-red-700 text-sm">
                        Remover
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-1">Faça upload do documento CRLV em formato PDF, JPG ou PNG</p>
              </div>

              <div>
                <Label htmlFor="assinatura" className="text-sm font-medium text-gray-700">
                  Assinatura
                </Label>
                <Input
                  id="assinatura"
                  name="assinatura"
                  type="text"
                  value={formData.assinatura}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder="Assinatura digital (opcional)"
                />
              </div>

              <div>
                <Label htmlFor="assinatura_senha" className="text-sm font-medium text-gray-700">
                  Senha da Assinatura
                </Label>
                <div className="relative">
                  <Input
                    id="assinatura_senha"
                    name="assinatura_senha"
                    type={showAssinaturaPassword ? "text" : "password"}
                    value={formData.assinatura_senha}
                    onChange={handleChange}
                    className="mt-1 pr-10"
                    placeholder="Senha da assinatura digital (opcional)"
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 transform -translate-y-1/4 text-gray-500"
                    onClick={() => setShowAssinaturaPassword(!showAssinaturaPassword)}
                  >
                    {showAssinaturaPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3 p-4 border-t border-gray-100 flex-shrink-0 bg-white">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="border-gray-300 text-gray-700"
              disabled={loading || uploadingFile}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-brand-green hover:bg-brand-green/90 text-white"
              disabled={loading || uploadingFile}
            >
              {uploadingFile ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Fazendo upload...
                </>
              ) : loading ? (
                "Salvando..."
              ) : (
                "Salvar"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
