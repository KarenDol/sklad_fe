"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { getClients, getGoods, createOrder } from "@/lib/api"
import { goodsAvailableForOrderLine } from "@/lib/order-goods-options"
import { defaultSalePriceFromGood } from "@/lib/good-pricing"
import type { Client, Good } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Trash2, ArrowLeft } from "lucide-react"
import { toast } from "sonner"

interface OrderItemDraft {
  id: string
  good_id: string
  quantity: string
  sale_price: string
}

export default function NewOrderPage() {
  const { user, token, hasRole } = useAuth()
  const hideGoodPurchaseHint =
    user?.role === "manager" || user?.role === "storage_manager"
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [goods, setGoods] = useState<Good[]>([])
  const [clientId, setClientId] = useState("")
  const [deliveryDate, setDeliveryDate] = useState(
    new Date().toISOString().split("T")[0]
  )
  const [items, setItems] = useState<OrderItemDraft[]>([])
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    if (!token) return
    getClients().then(setClients)
    getGoods(undefined, token).then(setGoods)
  }, [token])

  function addItem() {
    setItems((prev) => [
      ...prev,
      { id: `item_${Date.now()}`, good_id: "", quantity: "", sale_price: "" },
    ])
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function updateItem(id: string, field: keyof OrderItemDraft, value: string) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    )
  }

  function handleGoodSelect(itemId: string, goodId: string) {
    const good = goods.find((g) => g.id === goodId)
    setItems((prev) =>
      prev.map((i) =>
        i.id === itemId
          ? {
              ...i,
              good_id: goodId,
              sale_price: good ? defaultSalePriceFromGood(good) : i.sale_price,
            }
          : i
      )
    )
  }

  const total = items.reduce((sum, item) => {
    return sum + (Number(item.quantity) || 0) * (Number(item.sale_price) || 0)
  }, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!clientId) {
      toast.error("Выберите клиента")
      return
    }
    if (items.length === 0) {
      toast.error("Добавьте хотя бы одну позицию")
      return
    }
    const invalidItems = items.filter(
      (i) => !i.good_id || !Number(i.quantity) || !Number(i.sale_price)
    )
    if (invalidItems.length > 0) {
      toast.error("Заполните все поля в позициях заказа")
      return
    }

    setIsPending(true)
    try {
      await createOrder(
        {
          client_id: clientId,
          delivery_date: deliveryDate,
          items: items.map((i) => ({
            good_id: i.good_id,
            quantity: Number(i.quantity),
            sale_price: Number(i.sale_price),
          })),
        },
        token
      )
      toast.success("Заказ создан")
      router.push("/dashboard/orders")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка создания заказа")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-2 sm:items-center sm:gap-4">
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
          <h1 className="text-xl font-bold sm:text-2xl">Новый заказ</h1>
          <p className="text-muted-foreground mt-1">Создание заказа для клиента</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Основная информация</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label>Клиент *</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Выберите клиента" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="delivery-date">Дата доставки *</Label>
              <Input
                id="delivery-date"
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base">Позиции заказа</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full min-h-10 sm:w-auto"
              onClick={addItem}
            >
              <Plus className="mr-2 h-4 w-4" />
              Добавить позицию
            </Button>
          </CardHeader>
          <CardContent className="px-3 sm:px-6">
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Нажмите &laquo;Добавить позицию&raquo; чтобы начать
              </p>
            ) : (
              <div className="rounded-md border overflow-x-auto -mx-1 px-1 sm:mx-0 sm:px-0">
                <Table className="min-w-[640px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Товар</TableHead>
                      <TableHead className="w-28">Количество</TableHead>
                      <TableHead className="w-32">Цена продажи (₸)</TableHead>
                      <TableHead className="w-28 text-right">Итого</TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => {
                      const good = goods.find((g) => g.id === item.good_id)
                      const lineGoods = goodsAvailableForOrderLine(goods, items, item.id)
                      const lineTotal =
                        (Number(item.quantity) || 0) * (Number(item.sale_price) || 0)
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Select
                              value={item.good_id}
                              onValueChange={(v) => handleGoodSelect(item.id, v)}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Выберите товар" />
                              </SelectTrigger>
                              <SelectContent>
                                {lineGoods.map((g) => (
                                  <SelectItem key={g.id} value={g.id}>
                                    {g.name} ({g.quantity_in_stock} {g.unit})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {good &&
                              (hideGoodPurchaseHint ? (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Рекомендовано:{" "}
                                  {good.recommended_price != null
                                    ? good.recommended_price.toLocaleString("ru-RU")
                                    : "—"}{" "}
                                  ₸/{good.unit}
                                </p>
                              ) : hasRole("admin", "senior_manager") ? (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Закупка:{" "}
                                  {good.purchase_price != null
                                    ? good.purchase_price.toLocaleString("ru-RU")
                                    : "—"}{" "}
                                  ₸/{good.unit}
                                  {good.recommended_price != null
                                    ? ` · Рекоменд.: ${good.recommended_price.toLocaleString("ru-RU")} ₸`
                                    : ""}
                                </p>
                              ) : null)}
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={item.quantity}
                              onChange={(e) =>
                                updateItem(item.id, "quantity", e.target.value)
                              }
                              placeholder="0"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={item.sale_price}
                              onChange={(e) =>
                                updateItem(item.id, "sale_price", e.target.value)
                              }
                              placeholder="0"
                            />
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {lineTotal.toLocaleString("ru-RU")} ₸
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Удалить</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}

            {items.length > 0 && (
              <div className="flex justify-end mt-4">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Итого по заказу</p>
                  <p className="text-2xl font-bold">{total.toLocaleString("ru-RU")} ₸</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="w-full min-h-11 sm:w-auto"
            onClick={() => router.back()}
          >
            Отмена
          </Button>
          <Button type="submit" className="w-full min-h-11 sm:w-auto" disabled={isPending}>
            {isPending ? "Создание..." : "Создать заказ"}
          </Button>
        </div>
      </form>
    </div>
  )
}
