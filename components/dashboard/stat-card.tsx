import type { ReactNode } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"

interface StatCardProps {
  title: string
  value: string | number
  icon: ReactNode
  description?: string
  trend?: {
    value: number
    isPositive: boolean
  }
  color: string
  detailsLink?: string
  isLoading?: boolean
}

export function StatCard({
  title,
  value,
  icon,
  description,
  trend,
  color,
  detailsLink,
  isLoading = false,
}: StatCardProps) {
  return (
    <Card className="overflow-hidden bg-white rounded-lg border border-gray-100 hover:border-gray-200 shadow-sm hover:shadow transition-all duration-300">
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            {isLoading ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded mt-1"></div>
            ) : (
              <h3 className="text-2xl font-bold mt-1">{value}</h3>
            )}
            {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
            {trend && !isLoading && (
              <div className="flex items-center mt-2">
                <span
                  className={`text-xs font-medium ${trend.isPositive ? "text-green-600" : "text-red-600"} 
                  flex items-center`}
                >
                  {trend.isPositive ? "+" : "-"}
                  {Math.abs(trend.value)}%<span className="text-xs text-gray-500 ml-1">vs. mês anterior</span>
                </span>
              </div>
            )}

            {detailsLink && !isLoading && (
              <Link
                href={detailsLink}
                className="text-xs font-medium mt-3 inline-block hover:underline"
                style={{ color }}
              >
                Ver detalhes →
              </Link>
            )}
          </div>
          <div className="p-3 rounded-full" style={{ backgroundColor: `${color}15` }}>
            <div style={{ color }}>{icon}</div>
          </div>
        </div>
      </div>
    </Card>
  )
}
