"use client"

import { useState, useEffect } from "react"
import type { Client, Order } from "@/lib/types"
import { deleteClient, getClientOrders } from "@/lib/api"
import { formatPhoneDisplay } from "@/lib/phone-mask"
import { useAuth } from "@/components/auth-provider"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { MoreHorizontal, Pencil, Trash2, Users, ChevronRight, Phone, MapPin } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ClientsTableProps {
  clients: Client[]
  onEdit: (client: Client) => void
  onRefresh: () => void
}

export function ClientsTable({ clients, onEdit, onRefresh }: ClientsTableProps) {
  const { hasRole } = useAuth()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [clientOrders, setClientOrders] = useState<Order[]>([])
  const canEdit = hasRole("admin", "manager", "senior_manager")

  const { token } = useAuth()
  useEffect(() => {
    if (expandedId) {
      getClientOrders(expandedId, token).then(setClientOrders)
    } else {
      setClientOrders([])
    }
  }, [expandedId, token])

  async function handleDelete() {
    if (!deleteId) return
    try {
      await deleteClient(deleteId)
      toast.success("Клиент удалён")
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка удаления")
    } finally {
      setDeleteId(null)
    }
  }

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Users className="h-12 w-12 mb-3 opacity-40" />
        <p className="text-sm">Клиенты не найдены</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:hidden">
        {clients.map((client) => {
          const isExpanded = expandedId === client.id
          return (
            <div
              key={client.id}
              className="overflow-hidden rounded-xl border bg-card shadow-sm"
            >
              <button
                type="button"
                className="flex w-full items-start gap-3 p-4 text-left active:bg-muted/40"
                onClick={() => setExpandedId(isExpanded ? null : client.id)}
              >
                <ChevronRight
                  className={cn(
                    "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground transition-transform",
                    isExpanded && "rotate-90"
                  )}
                  aria-hidden
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-base font-semibold leading-snug">{client.name}</p>
                  <p className="flex gap-2 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span className="min-w-0 break-words">{client.address || "—"}</span>
                  </p>
                  <p className="flex gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="break-all">{formatPhoneDisplay(client.phone) || "—"}</span>
                  </p>
                  <p className="text-sm">
                    <span className="text-muted-foreground">Контакт: </span>
                    <span className="break-words">{client.contact_person || "—"}</span>
                  </p>
                </div>
              </button>
              {canEdit && (
                <div
                  className="border-t border-border px-4 py-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="min-h-10 w-full">
                        Действия
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => onEdit(client)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => setDeleteId(client.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
              {isExpanded && (
                <div className="space-y-3 border-t border-border bg-muted/25 px-4 py-3">
                  {client.notes ? (
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Заметки: </span>
                      {client.notes}
                    </p>
                  ) : null}
                  <p className="text-sm font-medium">
                    История заказов ({clientOrders.length})
                  </p>
                  {clientOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Заказов пока нет</p>
                  ) : (
                    <ul className="space-y-2">
                      {clientOrders.map((order) => {
                        const total = order.items.reduce(
                          (sum, it) => sum + it.quantity * it.sale_price,
                          0
                        )
                        return (
                          <li
                            key={order.id}
                            className="rounded-lg border bg-card p-3 text-sm shadow-sm"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                              <span className="font-semibold">{order.number}</span>
                              <OrderStatusBadge status={order.status} className="w-fit" />
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground">
                              Доставка:{" "}
                              {new Date(order.delivery_date).toLocaleDateString("ru-RU")}
                            </p>
                            <p className="mt-1 text-right text-base font-semibold tabular-nums">
                              {total.toLocaleString("ru-RU")} ₸
                            </p>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Название</TableHead>
              <TableHead>Адрес</TableHead>
              <TableHead>Телефон</TableHead>
              <TableHead>Контактное лицо</TableHead>
              {canEdit && <TableHead className="w-12" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => {
              const isExpanded = expandedId === client.id
              return (
                <Collapsible key={client.id} asChild open={isExpanded}>
                  <>
                    <TableRow
                      className="cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : client.id)}
                    >
                      <TableCell>
                        <CollapsibleTrigger asChild>
                          <ChevronRight
                            className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                          />
                        </CollapsibleTrigger>
                      </TableCell>
                      <TableCell className="font-medium">{client.name}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {client.address || "—"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Phone className="h-3 w-3 shrink-0" />
                          {formatPhoneDisplay(client.phone) || "—"}
                        </span>
                      </TableCell>
                      <TableCell>{client.contact_person || "—"}</TableCell>
                      {canEdit && (
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Действия</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => onEdit(client)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Редактировать
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => setDeleteId(client.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Удалить
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </TableRow>
                    {isExpanded && (
                      <TableRow className="bg-muted/30">
                        <TableCell colSpan={canEdit ? 6 : 5} className="py-3">
                          <CollapsibleContent>
                            <div className="px-4">
                              {client.notes && (
                                <p className="text-sm text-muted-foreground mb-3">
                                  <span className="font-medium">Заметки:</span> {client.notes}
                                </p>
                              )}
                              <p className="text-sm font-medium mb-2">
                                История заказов ({clientOrders.length})
                              </p>
                              {clientOrders.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Заказов пока нет</p>
                              ) : (
                                <div className="rounded-md border bg-card">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Номер</TableHead>
                                        <TableHead>Статус</TableHead>
                                        <TableHead>Дата доставки</TableHead>
                                        <TableHead className="text-right">Сумма</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {clientOrders.map((order) => {
                                        const total = order.items.reduce(
                                          (sum, it) => sum + it.quantity * it.sale_price,
                                          0
                                        )
                                        return (
                                          <TableRow key={order.id}>
                                            <TableCell className="font-medium">
                                              {order.number}
                                            </TableCell>
                                            <TableCell>
                                              <OrderStatusBadge status={order.status} />
                                            </TableCell>
                                            <TableCell>
                                              {new Date(order.delivery_date).toLocaleDateString(
                                                "ru-RU"
                                              )}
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

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить клиента?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Клиент будет удалён из системы.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
