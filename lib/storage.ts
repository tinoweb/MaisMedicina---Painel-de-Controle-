import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { app } from "./firebase"

// Inicializa o Firebase Storage
const storage = getStorage(app)

// Função para gerar um nome de arquivo único
export const generateUniqueFileName = (file: File): string => {
  const timestamp = new Date().getTime()
  const randomString = Math.random().toString(36).substring(2, 8)
  const extension = file.name.split(".").pop() || ""
  return `${timestamp}-${randomString}.${extension}`
}

// Função para fazer upload de um arquivo para o Firebase Storage
export const uploadFile = async (file: File, path: string): Promise<string> => {
  try {
    // Cria uma referência para o arquivo no Storage
    const storageRef = ref(storage, path)

    // Faz o upload do arquivo
    const snapshot = await uploadBytes(storageRef, file)
    console.log("Upload concluído:", snapshot)

    // Obtém a URL de download do arquivo
    const downloadURL = await getDownloadURL(snapshot.ref)
    console.log("URL de download:", downloadURL)

    return downloadURL
  } catch (error) {
    console.error("Erro ao fazer upload do arquivo:", error)
    throw error
  }
}
