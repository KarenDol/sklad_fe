"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { canViewDashboard, defaultAppPath } from "@/lib/dashboard-nav"
import { getDashboardStats } from "@/lib/api"
import { ORDER_STATUS_LABELS } from "@/lib/types"
import type { Order } from "@/lib/types"
import { StatCard } from "@/components/stat-card"
import { OrderStatusBadge } from "@/components/order-status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Package, Users, ShoppingCart, Clock } from "lucide-react"

interface DashboardData {
  totalGoods: number
  totalClients: number
  ordersToday: number
  pendingReview: number
  recentOrders: Order[]
}

export default function DashboardPage() {
  const { user, token } = useAuth()
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    if (!user) return
    if (!canViewDashboard(user.role)) {
      router.replace(defaultAppPath(user.role))
      return
    }
    getDashboardStats(token).then(setData)
  }, [user, token, router])

  if (!user || !canViewDashboard(user.role)) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-balance sm:text-2xl">
          Добро пожаловать, {user?.full_name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground mt-1">Обзор системы управления складом</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Товаров на складе" value={data.totalGoods} icon={Package} />
        <StatCard title="Клиентов" value={data.totalClients} icon={Users} />
        <StatCard title="Заказов сегодня" value={data.ordersToday} icon={ShoppingCart} />
        <StatCard
          title="Ожидают проверки"
          value={data.pendingReview}
          icon={Clock}
          description="Заказы на рассмотрении"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Последние заказы</CardTitle>
        </CardHeader>
        <CardContent className="px-2 sm:px-6">
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Заказов пока нет</p>
          ) : (
            <div className="overflow-x-auto -mx-1 px-1 sm:mx-0 sm:px-0">
            <Table className="min-w-[520px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Номер</TableHead>
                  <TableHead>Клиент</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead>Дата доставки</TableHead>
                  <TableHead className="text-right">Сумма</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentOrders.map((order) => {
                  const total = order.items.reduce(
                    (sum, item) => sum + item.quantity * item.sale_price,
                    0
                  )
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.number}</TableCell>
                      <TableCell>{order.client?.name || "—"}</TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>
                        {new Date(order.delivery_date).toLocaleDateString("ru-RU")}
                      </TableCell>
                      <TableCell className="text-right">
                        {total.toLocaleString("ru-RU")} ₸
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
