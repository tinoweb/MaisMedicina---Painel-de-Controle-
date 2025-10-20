import Image from "next/image"
import { LoginForm } from "@/components/login-form"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col items-center mb-8">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MaisBrasil%20%281%29-KyeZLp3kgqfCmgPVRR2Lnm2vB4hlS7.png"
              alt="Mais Brasil Telemedicina Logo"
              width={200}
              height={80}
              priority
              className="mx-auto mb-6"
            />
            <h2 className="text-2xl font-bold text-gray-800 text-center">Acesso ao Sistema</h2>
            <p className="mt-1 text-center text-sm text-gray-500">Área exclusiva para administradores</p>
          </div>

          <LoginForm />

          <div className="text-center mt-6">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} Mais Brasil Telemedicina. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
