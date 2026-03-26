"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { updateOrderStatus } from "@/lib/api"
import type { OrderStatus } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import {
  Send,
  CheckCircle,
  XCircle,
  Truck,
  PackageCheck,
  MapPinCheck,
  Undo2,
} from "lucide-react"

interface StatusTransition {
  from: OrderStatus[]
  to: OrderStatus
  label: string
  roles: string[]
  icon: React.ComponentType<{ className?: string }>
  variant: "default" | "destructive" | "outline" | "secondary"
  /** Если true — менеджер видит кнопку только когда он автор заказа */
  managerMustBeAuthor?: boolean
}

const transitions: StatusTransition[] = [
  {
    from: ["draft"],
    to: "under_review",
    label: "Отправить на проверку",
    roles: ["admin", "manager"],
    icon: Send,
    variant: "default",
  },
  {
    from: ["under_review"],
    to: "approved",
    label: "Одобрить",
    roles: ["admin", "senior_manager"],
    icon: CheckCircle,
    variant: "default",
  },
  {
    from: ["under_review"],
    to: "declined",
    label: "Отклонить",
    roles: ["admin", "senior_manager"],
    icon: XCircle,
    variant: "destructive",
  },
  {
    from: ["under_review"],
    to: "draft",
    label: "Отозвать с рассмотрения",
    roles: ["admin", "manager", "senior_manager"],
    icon: Undo2,
    variant: "outline",
    managerMustBeAuthor: true,
  },
  {
    from: ["approved"],
    to: "draft",
    label: "Отозвать одобрение",
    roles: ["admin", "senior_manager"],
    icon: Undo2,
    variant: "destructive",
  },
  {
    from: ["approved"],
    to: "loading",
    label: "Начать загрузку",
    roles: ["admin", "storage_manager"],
    icon: Truck,
    variant: "default",
  },
  {
    from: ["loading"],
    to: "loaded",
    label: "Загружен",
    roles: ["admin", "storage_manager"],
    icon: PackageCheck,
    variant: "default",
  },
  {
    from: ["loaded"],
    to: "delivered",
    label: "Доставлен (без фото)",
    roles: ["admin"],
    icon: MapPinCheck,
    variant: "outline",
  },
]

interface OrderStatusActionsProps {
  orderId: string
  currentStatus: OrderStatus
  /** Django user id автора (поле created_by в API) */
  createdByUserId: string
  onStatusChange: () => void
}

export function OrderStatusActions({
  orderId,
  currentStatus,
  createdByUserId,
  onStatusChange,
}: OrderStatusActionsProps) {
  const { user, token } = useAuth()
  const [isPending, setIsPending] = useState(false)

  if (!user) return null

  const availableTransitions = transitions.filter((t) => {
    if (!t.from.includes(currentStatus)) return false
    if (!(user.role === "admin" || t.roles.includes(user.role))) return false
    if (t.managerMustBeAuthor && user.role === "manager" && createdByUserId !== user.id) {
      return false
    }
    return true
  })

  if (availableTransitions.length === 0) return null

  async function handleTransition(to: OrderStatus) {
    setIsPending(true)
    try {
      await updateOrderStatus(orderId, to, token)
      toast.success("Статус заказа обновлён")
      onStatusChange()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка обновления статуса")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
      {availableTransitions.map((t) => (
        <Button
          key={`${t.from.join(",")}-${t.to}-${t.label}`}
          variant={t.variant}
          size="sm"
          className="w-full min-h-10 justify-center sm:w-auto"
          disabled={isPending}
          onClick={() => handleTransition(t.to)}
        >
          <t.icon className="mr-2 h-4 w-4 shrink-0" />
          {t.label}
        </Button>
      ))}
    </div>
  )
}
