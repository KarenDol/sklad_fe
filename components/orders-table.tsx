"use client"

import { Fragment, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import type { Order } from "@/lib/types"
import { updateOrderStatus } from "@/lib/api"
import { OrderStatusBadge } from "@/components/order-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ShoppingCart, CheckCircle } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

function isBelowRecommended(
  salePrice: number,
  recommended: number | null | undefined
): boolean {
  if (recommended == null || Number.isNaN(recommended)) return false
  return salePrice < recommended - 1e-9
}

function OrderItemsDesktop({ items }: { items: Order["items"] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-9 text-xs">Товар</TableHead>
          <TableHead className="h-9 text-xs text-right w-24">Кол-во</TableHead>
          <TableHead className="h-9 text-xs text-right w-28">Цена (₸)</TableHead>
          <TableHead className="h-9 text-xs text-right w-32">Сумма (₸)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const rec = item.good?.recommended_price
          const low = isBelowRecommended(item.sale_price, rec)
          return (
            <TableRow
              key={item.id}
              className={cn("hover:bg-muted/30", low && "bg-destructive/5 dark:bg-destructive/10")}
            >
              <TableCell
                className={cn(
                  "py-2 text-sm",
                  low &&
                    "underline decoration-destructive decoration-2 underline-offset-2 text-destructive"
                )}
              >
                {item.good?.name || "—"}
                {item.good?.unit ? (
                  <span className="text-muted-foreground"> ({item.good.unit})</span>
                ) : null}
              </TableCell>
              <TableCell
                className={cn(
                  "py-2 text-sm text-right tabular-nums",
                  low &&
                    "underline decoration-destructive decoration-2 underline-offset-2 text-destructive"
                )}
              >
                {item.quantity.toLocaleString("ru-RU")}
              </TableCell>
              <TableCell
                className={cn(
                  "py-2 text-sm text-right tabular-nums",
                  low &&
                    "underline decoration-destructive decoration-2 underline-offset-2 text-destructive font-medium"
                )}
              >
                {item.sale_price.toLocaleString("ru-RU")}
              </TableCell>
              <TableCell
                className={cn(
                  "py-2 text-sm text-right font-medium tabular-nums",
                  low &&
                    "underline decoration-destructive decoration-2 underline-offset-2 text-destructive"
                )}
              >
                {(item.quantity * item.sale_price).toLocaleString("ru-RU")}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function OrderItemsMobile({ items }: { items: Order["items"] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => {
        const rec = item.good?.recommended_price
        const low = isBelowRecommended(item.sale_price, rec)
        return (
          <li
            key={item.id}
            className={cn(
              "rounded-md border bg-background/90 px-3 py-2 text-sm",
              low && "border-destructive/40 bg-destructive/5"
            )}
          >
            <p
              className={cn(
                "font-medium leading-snug",
                low &&
                  "underline decoration-destructive decoration-2 underline-offset-2 text-destructive"
              )}
            >
              {item.good?.name || "—"}
              {item.good?.unit ? (
                <span className="font-normal text-muted-foreground"> ({item.good.unit})</span>
              ) : null}
            </p>
            <div className="mt-1 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
              <span>
                {item.quantity.toLocaleString("ru-RU")} × {item.sale_price.toLocaleString("ru-RU")} ₸
              </span>
              <span className={cn("font-medium text-foreground", low && "text-destructive")}>
                = {(item.quantity * item.sale_price).toLocaleString("ru-RU")} ₸
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

interface OrdersTableProps {
  orders: Order[]
  /** Показать кнопку «Взять» в пуле курьера */
  showAssign?: boolean
  onAssign?: (orderId: string) => void
  assigningId?: string | null
  /** Вызвать после одобрения со списка (обновить список) */
  onOrdersUpdated?: () => void
}

export function OrdersTable({
  orders,
  showAssign,
  onAssign,
  assigningId,
  onOrdersUpdated,
}: OrdersTableProps) {
  const router = useRouter()
  const { token, hasRole } = useAuth()
  const [approvingId, setApprovingId] = useState<string | null>(null)

  const canApproveFromList = hasRole("admin", "senior_manager")

  const showApproveColumn = canApproveFromList && !showAssign
  const colCount = 4 + (showAssign ? 1 : 0) + (showApproveColumn ? 1 : 0)

  async function handleApprove(orderId: string) {
    if (!token) return
    setApprovingId(orderId)
    try {
      await updateOrderStatus(orderId, "approved", token)
      toast.success("Заказ одобрен")
      onOrdersUpdated?.()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Не удалось одобрить")
    } finally {
      setApprovingId(null)
    }
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <ShoppingCart className="h-12 w-12 mb-3 opacity-40" />
        <p className="text-sm">Заказы не найдены</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:hidden">
        {orders.map((order, orderIndex) => {
          const total = order.items.reduce(
            (sum, item) => sum + item.quantity * item.sale_price,
            0
          )
          const showApproveBtn = canApproveFromList && order.status === "under_review"

          return (
            <div
              key={order.id}
              className={cn(
                "rounded-xl border bg-card shadow-sm",
                orderIndex % 2 === 1 && "bg-muted/25"
              )}
            >
              <div
                className="cursor-pointer p-4 active:bg-muted/40"
                role="button"
                tabIndex={0}
                onClick={() => router.push(`/dashboard/orders/${order.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    router.push(`/dashboard/orders/${order.id}`)
                  }
                }}
              >
                <div className="flex flex-col gap-2">
                  <div className="min-w-0">
                    <p className="text-lg font-semibold leading-tight">{order.number}</p>
                    <p className="text-sm text-muted-foreground mt-1 break-words">
                      {order.client?.name || "—"}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} className="w-fit" />
                </div>
                <div className="mt-3 border-t border-border/50 pt-3 text-sm">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Дата доставки</p>
                      <p className="mt-0.5 font-medium tabular-nums">
                        {new Date(order.delivery_date).toLocaleDateString("ru-RU")}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Создал</p>
                      <p className="mt-0.5 font-medium break-words">
                        {order.creator?.full_name || "—"}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-3 border-t border-border/60 pt-3">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Состав заказа</p>
                  <OrderItemsMobile items={order.items} />
                  <div className="mt-3 flex justify-end border-t border-border/50 pt-3">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Итого</p>
                      <p className="text-lg font-bold tabular-nums">
                        {total.toLocaleString("ru-RU")} ₸
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {((showAssign && onAssign) || (showApproveColumn && showApproveBtn)) ? (
                <div
                  className="flex flex-col gap-2 border-t p-4 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {showAssign && onAssign && (
                    <Button
                      className="w-full min-h-11 text-base"
                      variant="secondary"
                      disabled={assigningId === order.id}
                      onClick={() => onAssign(order.id)}
                    >
                      {assigningId === order.id ? "…" : "Взять заказ"}
                    </Button>
                  )}
                  {showApproveColumn && showApproveBtn && (
                    <Button
                      className="w-full min-h-11 text-base"
                      variant="default"
                      disabled={approvingId === order.id}
                      onClick={() => handleApprove(order.id)}
                    >
                      <CheckCircle className="mr-2 h-5 w-5 shrink-0" />
                      {approvingId === order.id ? "…" : "Одобрить"}
                    </Button>
                  )}
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="hidden md:block rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Номер</TableHead>
              <TableHead>Клиент</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Дата и создал</TableHead>
              {showAssign && <TableHead className="text-right w-[1%]">Действие</TableHead>}
              {showApproveColumn && (
                <TableHead className="text-right w-[1%] whitespace-nowrap">Действие</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order, orderIndex) => {
              const total = order.items.reduce(
                (sum, item) => sum + item.quantity * item.sale_price,
                0
              )
              const showApproveBtn = canApproveFromList && order.status === "under_review"

              const summaryBg = "bg-background"
              const detailBg = "bg-muted/55 dark:bg-muted/40"

              return (
                <Fragment key={order.id}>
                  <TableRow
                    className={cn(
                      "cursor-pointer border-t-2 border-border/80",
                      summaryBg,
                      orderIndex === 0 && "border-t-0"
                    )}
                    onClick={() => router.push(`/dashboard/orders/${order.id}`)}
                  >
                    <TableCell className="font-medium">{order.number}</TableCell>
                    <TableCell>{order.client?.name || "—"}</TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                        <span className="tabular-nums">
                          <span className="text-muted-foreground">Дата: </span>
                          {new Date(order.delivery_date).toLocaleDateString("ru-RU")}
                        </span>
                        <span className="min-w-0">
                          <span className="text-muted-foreground">Создал: </span>
                          <span className="text-foreground">
                            {order.creator?.full_name || "—"}
                          </span>
                        </span>
                      </div>
                    </TableCell>
                    {showAssign && onAssign && (
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={assigningId === order.id}
                          onClick={() => onAssign(order.id)}
                        >
                          {assigningId === order.id ? "…" : "Взять заказ"}
                        </Button>
                      </TableCell>
                    )}
                    {showApproveColumn && (
                      <TableCell
                        className="text-right align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {showApproveBtn ? (
                          <Button
                            size="sm"
                            variant="default"
                            className="whitespace-nowrap"
                            disabled={approvingId === order.id}
                            onClick={() => handleApprove(order.id)}
                          >
                            <CheckCircle className="mr-2 h-4 w-4 shrink-0" />
                            {approvingId === order.id ? "…" : "Одобрить"}
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                  <TableRow className={cn(detailBg, "hover:bg-inherit border-t-0")}>
                    <TableCell colSpan={colCount} className="p-0 align-top">
                      <div className="px-4 py-3 border-t border-border/50 min-w-[640px]">
                        <p className="text-xs font-medium text-muted-foreground mb-2">
                          Состав заказа
                        </p>
                        <div className="rounded-md border bg-background/80 dark:bg-background/50">
                          <OrderItemsDesktop items={order.items} />
                        </div>
                        <div className="mt-3 flex justify-end border-t border-border/50 pt-3">
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Итого</p>
                            <p className="text-lg font-bold tabular-nums">
                              {total.toLocaleString("ru-RU")} ₸
                            </p>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                </Fragment>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
