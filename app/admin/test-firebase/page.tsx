"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, CheckCircle, Loader } from "lucide-react"

export default function TestFirebasePage() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleTest = async () => {
    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const response = await fetch("/api/test-firebase")
      const data = await response.json()
      setResults(data)
    } catch (err: any) {
      setError(err.message || "Erro ao testar Firebase")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Teste de Credenciais Firebase</h1>

          <p className="text-gray-600 mb-6">
            Clique no botão abaixo para testar se os credenciais do Firebase estão válidos e acessíveis.
          </p>

          <Button
            onClick={handleTest}
            disabled={loading}
            className="bg-brand-green hover:bg-brand-green/90 mb-6"
          >
            {loading ? (
              <>
                <Loader className="mr-2 h-4 w-4 animate-spin" />
                Testando...
              </>
            ) : (
              "Executar Teste"
            )}
          </Button>

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {results && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h2 className="font-bold text-lg mb-4">Resultados do Teste:</h2>

                {/* Firebase Auth */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    {results.tests?.firebaseAuth?.status === "success" ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-semibold">Firebase Auth</span>
                    <span
                      className={`text-sm px-2 py-1 rounded ${
                        results.tests?.firebaseAuth?.status === "success"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {results.tests?.firebaseAuth?.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm ml-7">
                    {results.tests?.firebaseAuth?.message}
                  </p>
                </div>

                {/* Firestore */}
                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    {results.tests?.firestore?.status === "success" ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-semibold">Firestore</span>
                    <span
                      className={`text-sm px-2 py-1 rounded ${
                        results.tests?.firestore?.status === "success"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {results.tests?.firestore?.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm ml-7">
                    {results.tests?.firestore?.message}
                  </p>
                </div>

                {/* Auth Login */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    {results.tests?.authLogin?.status === "success" ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-semibold">Auth Login Test</span>
                    <span
                      className={`text-sm px-2 py-1 rounded ${
                        results.tests?.authLogin?.status === "success"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {results.tests?.authLogin?.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm ml-7">
                    {results.tests?.authLogin?.message}
                  </p>
                  {results.tests?.authLogin?.errorCode && (
                    <p className="text-gray-500 text-xs ml-7 mt-1">
                      Código: {results.tests?.authLogin?.errorCode}
                    </p>
                  )}
                </div>
              </div>

              {/* Configuração */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-2">Configuração do Firebase:</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>
                    <strong>Project ID:</strong> {results.config?.projectId}
                  </p>
                  <p>
                    <strong>Auth Domain:</strong> {results.config?.authDomain}
                  </p>
                </div>
              </div>

              {/* Resumo */}
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <h3 className="font-semibold text-green-900 mb-2">✅ Resumo:</h3>
                <p className="text-sm text-green-800">
                  {results.tests?.firebaseAuth?.status === "success" &&
                  results.tests?.firestore?.status === "success" &&
                  results.tests?.authLogin?.status === "success"
                    ? "Todos os testes passaram! Os credenciais estão válidos."
                    : "Alguns testes falharam. Verifique os detalhes acima."}
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-gray-200">
            <a href="/admin/create-user" className="text-blue-600 hover:text-blue-700 text-sm">
              ← Voltar para Criar Admin
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
