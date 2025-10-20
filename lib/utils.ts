import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value)
}

// Modificar a função formatDate para lidar com valores inválidos
export function formatDate(date: Date | string | number | null | undefined): string {
  if (!date) return "Data não disponível"

  try {
    // Converter para objeto Date se for string ou número
    const dateObj = date instanceof Date ? date : new Date(date)

    // Verificar se a data é válida
    if (isNaN(dateObj.getTime())) {
      return "Data inválida"
    }

    return new Intl.DateTimeFormat("pt-BR").format(dateObj)
  } catch (error) {
    console.error("Erro ao formatar data:", error)
    return "Data inválida"
  }
}
