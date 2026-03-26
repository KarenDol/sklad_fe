"use client"

import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { getDailyPickup, getCouriersList } from "@/lib/api"
import type { DailyPickupItem, CourierOption } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ClipboardList, ChevronRight, Package } from "lucide-react"

/** Internal select value: all | unassigned | id (Django User pk of courier) */
type PickupFilter = "all" | "unassigned" | string

export default function PickupPage() {
  const { user, token } = useAuth()
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [items, setItems] = useState<DailyPickupItem[]>([])
  const [couriers, setCouriers] = useState<CourierOption[]>([])
  const [filter, setFilter] = useState<PickupFilter>("all")
  const [isLoading, setIsLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const isStorage = user?.role === "storage_manager"
  const isAdmin = user?.role === "admin"
  const loadCouriers = isStorage || isAdmin

  useEffect(() => {
    if (!token || !loadCouriers) return
    getCouriersList(token)
      .then(setCouriers)
      .catch(() => setCouriers([]))
  }, [token, loadCouriers])

  useEffect(() => {
    if (!user) return
    if (user.role === "storage_manager") setFilter("unassigned")
    else if (user.role === "admin" || user.role === "manager") setFilter("all")
  }, [user])

  const loadPickup = useCallback(async () => {
    if (!token || !user) {
      setIsLoading(false)
      return
    }
    if (user.role === "storage_manager" && filter === "all") {
      setItems([])
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    try {
      let options: { courierId?: string; unassignedCourier?: boolean } | undefined
      if (filter === "unassigned") options = { unassignedCourier: true }
      else if (filter !== "all" && filter) options = { courierId: filter }
      const data = await getDailyPickup(date, token, options)
      setItems(data)
    } finally {
      setIsLoading(false)
    }
  }, [date, token, filter, user])

  useEffect(() => {
    loadPickup()
  }, [loadPickup])

  const totalPositions = items.length
  const totalOrders = new Set(items.flatMap((i) => i.orders.map((o) => o.order_id))).size

  const filterHint = isStorage
    ? "Выберите курьера или «Без курьера», чтобы увидеть объём загрузки только для него"
    : isAdmin
      ? "По умолчанию все заказы; можно сузить по курьеру"
      : "Все одобренные заказы на выбранную дату"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2 sm:text-2xl">
            <ClipboardList className="h-6 w-6" />
            Сборка на сегодня
          </h1>
          <p className="text-muted-foreground mt-1 max-w-xl">{filterHint}</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
          {loadCouriers && (
            <div className="flex flex-col gap-1 w-full sm:min-w-[220px] sm:w-auto">
              <Label>Курьер</Label>
              <Select
                value={filter === "all" ? "all" : filter}
                onValueChange={(v) => setFilter(v as PickupFilter)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите" />
                </SelectTrigger>
                <SelectContent>
                  {isAdmin && (
                    <SelectItem value="all">Все заказы</SelectItem>
                  )}
                  <SelectItem value="unassigned">Без назначенного курьера</SelectItem>
                  {couriers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <Label htmlFor="pickup-date" className="text-sm">
              Дата доставки
            </Label>
            <Input
              id="pickup-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-11 sm:min-h-9 sm:w-48"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Позиций к сборке</p>
                <p className="text-3xl font-bold">{totalPositions}</p>
              </div>
              <Package className="h-8 w-8 text-muted-foreground/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Заказов в выборке</p>
                <p className="text-3xl font-bold">{totalOrders}</p>
              </div>
              <ClipboardList className="h-8 w-8 text-muted-foreground/40" />
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-muted-foreground">
              <ClipboardList className="h-12 w-12 mb-3 opacity-40" />
              <p className="text-sm text-center max-w-md">
                Нет заказов в этой выборке на{" "}
                {new Date(date).toLocaleDateString("ru-RU")}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Товары для сборки</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <div className="rounded-md border overflow-x-auto">
              <Table className="min-w-[560px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8" />
                    <TableHead>Товар</TableHead>
                    <TableHead>Ед. изм.</TableHead>
                    <TableHead className="text-right">
                      Общее количество
                    </TableHead>
                    <TableHead className="text-center">Заказов</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => {
                    const isExpanded = expandedId === item.good_id
                    return (
                      <Collapsible key={item.good_id} asChild open={isExpanded}>
                        <>
                          <TableRow
                            className="cursor-pointer"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : item.good_id)
                            }
                          >
                            <TableCell>
                              <CollapsibleTrigger asChild>
                                <ChevronRight
                                  className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                                />
                              </CollapsibleTrigger>
                            </TableCell>
                            <TableCell className="font-medium">
                              {item.good.name}
                            </TableCell>
                            <TableCell>{item.good.unit}</TableCell>
                            <TableCell className="text-right">
                              <span className="text-lg font-bold">
                                {item.total_quantity.toLocaleString("ru-RU")}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant="secondary">{item.orders.length}</Badge>
                            </TableCell>
                          </TableRow>
                          {isExpanded && (
                            <TableRow className="bg-muted/30">
                              <TableCell colSpan={5} className="py-3">
                                <CollapsibleContent>
                                  <div className="px-4">
                                    <p className="text-sm font-medium mb-2">
                                      Разбивка по заказам:
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {item.orders.map((o) => (
                                        <Badge
                                          key={o.order_id}
                                          variant="outline"
                                          className="text-sm"
                                        >
                                          {o.order_number}: {o.quantity}{" "}
                                          {item.good.unit}
                                          {o.courier_name != null && o.courier_name !== ""
                                            ? ` · ${o.courier_name}`
                                            : ""}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </CollapsibleContent>
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      </Collapsible>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
