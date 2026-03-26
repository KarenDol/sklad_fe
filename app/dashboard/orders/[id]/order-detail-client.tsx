"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { getOrder, assignOrderCourier, unassignOrderCourier } from "@/lib/api"
import Link from "next/link"
import type { Order } from "@/lib/types"
import { OrderStatusBadge } from "@/components/order-status-badge"
import { OrderStatusActions } from "@/components/order-status-actions"
import { DeliverOrderDialog } from "@/components/deliver-order-dialog"
import { DeliveryPhotoThumb } from "@/components/delivery-photo-thumb"
import { DeliveryPhotoLightbox } from "@/components/delivery-photo-lightbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  ArrowLeft,
  CalendarDays,
  User,
  Store,
  Package,
  Truck,
  ImageIcon,
  MessageSquareText,
} from "lucide-react"
import { toast } from "sonner"

export function OrderDetailClient({
  orderId,
}: {
  orderId: string
}) {
  const id = orderId
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [deliverOpen, setDeliverOpen] = useState(false)
  const [takePending, setTakePending] = useState(false)
  const [unassignPending, setUnassignPending] = useState(false)
  const [deliveryViewerOpen, setDeliveryViewerOpen] = useState(false)
  const [deliveryViewerIndex, setDeliveryViewerIndex] = useState(0)

  const { user, token } = useAuth()
  const loadOrder = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getOrder(id, token)
      setOrder(data)
    } catch {
      router.replace("/dashboard/orders")
    } finally {
      setIsLoading(false)
    }
  }, [id, router, token])

  useEffect(() => {
    loadOrder()
  }, [loadOrder])

  if (isLoading || !order) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  const total = order.items.reduce(
    (sum, item) => sum + item.quantity * item.sale_price,
    0
  )

  const deliveryPhotoIds = order.delivery_photos?.map((p) => p.id) ?? []

  const canEditBeforeApproval =
    (order.status === "draft" || order.status === "under_review") &&
    user &&
    (order.status === "under_review"
      ? user.role === "admin" || user.role === "senior_manager"
      : user.role === "admin" ||
        user.role === "manager" ||
        user.role === "senior_manager" ||
        order.created_by === user.id)

  const courierIsMe =
    user &&
    order.courier_id != null &&
    order.courier_id !== "" &&
    String(order.courier_id) === String(user.id)

  const canSelfAssign =
    user?.role === "courier" &&
    (order.status === "approved" || order.status === "loaded") &&
    !order.courier_id

  const canOpenDeliverDialog =
    user?.role === "courier" &&
    order.status === "loaded" &&
    courierIsMe

  /** До «Загружен»: отказ от заказа (API: loading или approved с назначенным курьером) */
  const canUnassignSelf =
    user?.role === "courier" &&
    courierIsMe &&
    (order.status === "loading" || order.status === "approved")

  async function handleTakeOrder() {
    if (!order) return
    setTakePending(true)
    try {
      await assignOrderCourier(order.id, token)
      toast.success("Заказ ваш; статус «К загрузке» — склад отметит погрузку")
      loadOrder()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setTakePending(false)
    }
  }

  async function handleUnassign() {
    if (!order) return
    setUnassignPending(true)
    try {
      await unassignOrderCourier(order.id, token)
      toast.success("Назначение снято, заказ снова в пуле")
      loadOrder()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка")
    } finally {
      setUnassignPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <DeliverOrderDialog
        open={deliverOpen}
        onOpenChange={setDeliverOpen}
        orderId={order.id}
        orderNumber={order.number}
        token={token}
        onSuccess={loadOrder}
      />

      <DeliveryPhotoLightbox
        orderId={order.id}
        photoIds={deliveryPhotoIds}
        activeIndex={deliveryViewerIndex}
        open={deliveryViewerOpen}
        onOpenChange={setDeliveryViewerOpen}
        token={token}
        orderNumber={order.number}
      />

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-2 sm:gap-4 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 !size-10 sm:!size-9"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Назад</span>
          </Button>
          <div className="min-w-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <h1 className="text-xl font-bold sm:text-2xl break-words">
                Заказ {order.number}
              </h1>
              <OrderStatusBadge status={order.status} className="w-fit" />
            </div>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              Создан {new Date(order.created_at).toLocaleDateString("ru-RU")}
            </p>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          {canEditBeforeApproval && (
            <Button variant="outline" size="sm" className="w-full min-h-10 sm:w-auto" asChild>
              <Link href={`/dashboard/orders/${order.id}/edit`}>Редактировать</Link>
            </Button>
          )}
          {canSelfAssign && (
            <Button
              size="sm"
              className="w-full min-h-10 sm:w-auto"
              disabled={takePending}
              onClick={handleTakeOrder}
            >
              {takePending ? "…" : "Взять заказ"}
            </Button>
          )}
          {canOpenDeliverDialog && (
            <Button
              size="sm"
              className="w-full min-h-10 whitespace-normal text-center sm:w-auto sm:whitespace-nowrap"
              onClick={() => setDeliverOpen(true)}
            >
              Доставлено (фото и примечание)
            </Button>
          )}
          {canUnassignSelf && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full min-h-10 sm:w-auto"
                  disabled={unassignPending}
                >
                  Отказаться от заказа
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Отказаться от заказа?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Вы перестанете быть курьером по этому заказу. Если статус «К загрузке»,
                    заказ снова станет «Одобрен» и попадёт в общий пул. Доступно до отметки
                    «Загружен» на складе.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Отмена</AlertDialogCancel>
                  <AlertDialogAction onClick={handleUnassign}>
                    Да, отказаться
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <OrderStatusActions
            orderId={order.id}
            currentStatus={order.status}
            createdByUserId={order.created_by || ""}
            onStatusChange={loadOrder}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Клиент</p>
                <p className="font-medium">{order.client?.name || "—"}</p>
                {order.client?.address && (
                  <p className="text-xs text-muted-foreground">{order.client.address}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <CalendarDays className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Дата доставки</p>
                <p className="font-medium">
                  {new Date(order.delivery_date).toLocaleDateString("ru-RU", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Создал</p>
                <p className="font-medium">{order.creator?.full_name || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Курьер</p>
                <p className="font-medium">{order.courier?.full_name || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {order.notes?.trim() ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquareText className="h-5 w-5" />
              Примечания к заказу
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap text-foreground">{order.notes}</p>
          </CardContent>
        </Card>
      ) : null}

      {order.status === "delivered" &&
        (order.delivery_note || (order.delivery_photos?.length ?? 0) > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ImageIcon className="h-5 w-5" />
                Доставка
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.delivered_at && (
                <p className="text-sm text-muted-foreground">
                  Отмечено:{" "}
                  {new Date(order.delivered_at).toLocaleString("ru-RU")}
                </p>
              )}
              {order.delivery_note ? (
                <p className="text-sm whitespace-pre-wrap">{order.delivery_note}</p>
              ) : null}
              {order.delivery_photos && order.delivery_photos.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">
                    Нажмите на снимок, чтобы открыть крупный просмотр
                    {order.delivery_photos.length > 1 ? " и листать все фото" : ""}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {order.delivery_photos.map((p, i) => (
                      <DeliveryPhotoThumb
                        key={p.id}
                        orderId={order.id}
                        photoId={p.id}
                        token={token}
                        onOpen={() => {
                          setDeliveryViewerIndex(i)
                          setDeliveryViewerOpen(true)
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Позиции заказа
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6">
          <ul className="space-y-2 md:hidden">
            {order.items.map((item) => (
              <li key={item.id} className="rounded-lg border bg-muted/20 px-3 py-3 text-sm">
                <p className="font-medium leading-snug">{item.good?.name || "—"}</p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <span>Ед.: {item.good?.unit || "—"}</span>
                  <span className="text-right tabular-nums">
                    Кол-во: {item.quantity.toLocaleString("ru-RU")}
                  </span>
                  <span className="tabular-nums">Цена: {item.sale_price.toLocaleString("ru-RU")} ₸</span>
                  <span className="text-right font-semibold text-foreground tabular-nums">
                    {(item.quantity * item.sale_price).toLocaleString("ru-RU")} ₸
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden md:block rounded-md border overflow-x-auto">
            <Table className="min-w-[520px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Товар</TableHead>
                  <TableHead>Ед. изм.</TableHead>
                  <TableHead className="text-right">Количество</TableHead>
                  <TableHead className="text-right">Цена</TableHead>
                  <TableHead className="text-right">Сумма</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.good?.name || "—"}
                    </TableCell>
                    <TableCell>{item.good?.unit || "—"}</TableCell>
                    <TableCell className="text-right">
                      {item.quantity.toLocaleString("ru-RU")}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.sale_price.toLocaleString("ru-RU")} ₸
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {(item.quantity * item.sale_price).toLocaleString("ru-RU")} ₸
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Separator className="my-4" />
          <div className="flex justify-end">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Итого</p>
              <p className="text-2xl font-bold">{total.toLocaleString("ru-RU")} ₸</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
