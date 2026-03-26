"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { getOrders, assignOrderCourier } from "@/lib/api"
import type { Order, OrderStatus } from "@/lib/types"
import { ORDER_STATUS_LABELS } from "@/lib/types"
import { OrdersTable } from "@/components/orders-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus } from "lucide-react"
import { toast } from "sonner"

const ALL_STATUSES: OrderStatus[] = [
  "draft",
  "under_review",
  "approved",
  "declined",
  "loading",
  "loaded",
  "delivered",
]

export default function OrdersPage() {
  const { user, hasRole, token } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<OrderStatus[]>([])
  const [dateFilter, setDateFilter] = useState("")
  const [courierTab, setCourierTab] = useState<"pool" | "mine">("pool")
  const [assigningId, setAssigningId] = useState<string | null>(null)

  const isCourier = user?.role === "courier"
  const canCreate = hasRole("admin", "manager")

  const loadOrders = useCallback(async () => {
    setIsLoading(true)
    try {
      if (isCourier) {
        const data = await getOrders(
          {
            courier_tab: courierTab,
            delivery_date: dateFilter || undefined,
          },
          token
        )
        setOrders(data)
      } else {
        const data = await getOrders(
          {
            status: statusFilter.length > 0 ? statusFilter : undefined,
            delivery_date: dateFilter || undefined,
          },
          token
        )
        setOrders(data)
      }
    } catch {
      if (isCourier) {
        toast.error("Не удалось загрузить заказы")
      }
      setOrders([])
    } finally {
      setIsLoading(false)
    }
  }, [isCourier, courierTab, dateFilter, token, statusFilter])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function handleAssign(orderId: string) {
    setAssigningId(orderId)
    try {
      await assignOrderCourier(orderId, token)
      toast.success("Заказ ваш; статус «К загрузке» для склада")
      await loadOrders()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setAssigningId(null)
    }
  }

  function toggleStatus(status: OrderStatus) {
    setStatusFilter((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Заказы</h1>
          <p className="text-muted-foreground mt-1">
            {isCourier
              ? "Пул одобренных заказов и ваши назначенные доставки"
              : "Управление заказами клиентов"}
          </p>
        </div>
        {canCreate && (
          <Button
            className="w-full min-h-11 sm:w-auto sm:min-h-9"
            onClick={() => router.push("/dashboard/orders/new")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Новый заказ
          </Button>
        )}
      </div>

      {isCourier ? (
        <div className="flex flex-col gap-4">
          <Tabs
            value={courierTab}
            onValueChange={(v) => setCourierTab(v as "pool" | "mine")}
          >
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:flex-nowrap sm:justify-center">
              <TabsTrigger value="pool" className="min-h-10 flex-1 sm:flex-none">
                Пул заказов
              </TabsTrigger>
              <TabsTrigger value="mine" className="min-h-10 flex-1 sm:flex-none">
                Мои заказы
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-sm text-muted-foreground">
            {courierTab === "pool"
              ? "Одобренные заказы без курьера. «Взять заказ» закрепляет доставку за вами и переводит заказ в статус «К загрузке» для склада; затем заказ появится в «Мои заказы»."
              : "Ваши заказы: ожидание погрузки на складе, загружены, в доставке и завершённые. До отметки «Загружен» можно снять назначение с себя в карточке заказа."}
          </p>
          <div className="w-full max-w-full sm:max-w-xs">
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full min-h-11 sm:min-h-9"
            />
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <OrdersTable
              orders={orders}
              showAssign={courierTab === "pool"}
              onAssign={handleAssign}
              assigningId={assigningId}
              onOrdersUpdated={loadOrders}
            />
          )}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.map((status) => {
                const isSelected = statusFilter.includes(status)
                return (
                  <Badge
                    key={status}
                    variant={isSelected ? "default" : "outline"}
                    className="cursor-pointer select-none px-3 py-1.5 text-sm min-h-9"
                    onClick={() => toggleStatus(status)}
                  >
                    {ORDER_STATUS_LABELS[status]}
                  </Badge>
                )
              })}
              {statusFilter.length > 0 && (
                <Badge
                  variant="secondary"
                  className="cursor-pointer select-none px-3 py-1.5 text-sm min-h-9"
                  onClick={() => setStatusFilter([])}
                >
                  Сбросить
                </Badge>
              )}
            </div>
            <div className="w-full max-w-full sm:max-w-xs">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full min-h-11 sm:min-h-9"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : (
            <OrdersTable orders={orders} onOrdersUpdated={loadOrders} />
          )}
        </>
      )}
    </div>
  )
}
