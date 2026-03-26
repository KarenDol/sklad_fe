"use client"

import { useState } from "react"
import type { Good } from "@/lib/types"
import { deleteGood, getProductPhotoUrl } from "@/lib/api"
import { useAuth } from "@/components/auth-provider"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { MoreHorizontal, Pencil, Trash2, Package, ZoomIn } from "lucide-react"
import { toast } from "sonner"
import { PhotoLightbox } from "@/components/photo-lightbox"

interface GoodsTableProps {
  goods: Good[]
  onEdit: (good: Good) => void
  onRefresh: () => void
}

export function GoodsTable({ goods, onEdit, onRefresh }: GoodsTableProps) {
  const { hasRole, token, user } = useAuth()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [previewGood, setPreviewGood] = useState<Good | null>(null)
  const [productLightbox, setProductLightbox] = useState<{
    src: string
    title: string
  } | null>(null)
  const canEdit = hasRole("admin", "manager", "senior_manager", "storage_manager")
  const canDelete = hasRole("admin", "senior_manager")
  const hidePurchaseColumn =
    user?.role === "manager" || user?.role === "storage_manager"

  async function handleDelete() {
    if (!deleteId || !token) return
    try {
      await deleteGood(deleteId, token)
      toast.success("Товар удалён")
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка удаления")
    } finally {
      setDeleteId(null)
    }
  }

  function formatMoney(v: number | null | undefined) {
    if (v == null || Number.isNaN(v)) return "—"
    return `${v.toLocaleString("ru-RU")} ₸`
  }

  if (goods.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Package className="h-12 w-12 mb-3 opacity-40" />
        <p className="text-sm">Товары не найдены</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-3 md:hidden">
        {goods.map((good) => (
          <div
            key={good.id}
            className="rounded-xl border bg-card p-4 shadow-sm active:bg-muted/30"
            role="button"
            tabIndex={0}
            onClick={() => setPreviewGood(good)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                setPreviewGood(good)
              }
            }}
          >
            <div className="flex gap-3">
              <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                {good.photo_url ? (
                  <button
                    type="button"
                    className="relative block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() =>
                      setProductLightbox({
                        src: getProductPhotoUrl(good) ?? "",
                        title: good.name,
                      })
                    }
                    aria-label="Открыть фото крупно"
                  >
                    <img
                      src={getProductPhotoUrl(good) ?? ""}
                      alt={good.name}
                      className="h-14 w-14 rounded-lg object-cover cursor-zoom-in"
                    />
                    <span className="absolute bottom-0 right-0 rounded-tl bg-black/55 p-0.5 text-white">
                      <ZoomIn className="h-3 w-3" aria-hidden />
                    </span>
                  </button>
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-muted">
                    <Package className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{good.name}</p>
                <p className="text-sm text-muted-foreground mt-1">{good.category}</p>
                <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
                  <dt className="text-muted-foreground text-xs">Ед. изм.</dt>
                  <dd>{good.unit}</dd>
                  {!hidePurchaseColumn && (
                    <>
                      <dt className="text-muted-foreground text-xs">Закупка</dt>
                      <dd className="tabular-nums">{formatMoney(good.purchase_price)}</dd>
                      <dt className="text-muted-foreground text-xs">Рекоменд.</dt>
                      <dd className="tabular-nums font-medium">{formatMoney(good.recommended_price)}</dd>
                    </>
                  )}
                  {hidePurchaseColumn && (
                    <>
                      <dt className="text-muted-foreground text-xs">Рекоменд. цена</dt>
                      <dd className="tabular-nums font-medium">{formatMoney(good.recommended_price)}</dd>
                    </>
                  )}
                  <dt className="text-muted-foreground text-xs">На складе</dt>
                  <dd className="font-medium tabular-nums">
                    {good.quantity_in_stock.toLocaleString("ru-RU")}
                  </dd>
                </dl>
              </div>
            </div>
            {canEdit && (
              <div className="mt-3 flex justify-end border-t pt-3" onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="min-h-10 w-full sm:w-auto">
                      Действия
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => onEdit(good)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Редактировать
                    </DropdownMenuItem>
                    {canDelete && (
                      <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(good.id)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Удалить
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="hidden md:block rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Фото</TableHead>
              <TableHead>Наименование</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Ед. изм.</TableHead>
              {!hidePurchaseColumn && (
                <>
                  <TableHead className="text-right">Цена закупки</TableHead>
                  <TableHead className="text-right">Рекомендованная</TableHead>
                </>
              )}
              {hidePurchaseColumn && (
                <TableHead className="text-right">Рекомендованная цена</TableHead>
              )}
              <TableHead className="text-right">На складе</TableHead>
              {canEdit && <TableHead className="w-12" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {goods.map((good) => (
              <TableRow
                key={good.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => setPreviewGood(good)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  {good.photo_url ? (
                    <button
                      type="button"
                      className="relative rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() =>
                        setProductLightbox({
                          src: getProductPhotoUrl(good) ?? "",
                          title: good.name,
                        })
                      }
                      aria-label="Открыть фото крупно"
                    >
                      <img
                        src={getProductPhotoUrl(good) ?? ""}
                        alt={good.name}
                        className="h-8 w-8 rounded object-cover cursor-zoom-in"
                      />
                    </button>
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{good.name}</TableCell>
                <TableCell className="text-muted-foreground">{good.category}</TableCell>
                <TableCell>{good.unit}</TableCell>
                {!hidePurchaseColumn && (
                  <>
                    <TableCell className="text-right">{formatMoney(good.purchase_price)}</TableCell>
                    <TableCell className="text-right">{formatMoney(good.recommended_price)}</TableCell>
                  </>
                )}
                {hidePurchaseColumn && (
                  <TableCell className="text-right font-medium">
                    {formatMoney(good.recommended_price)}
                  </TableCell>
                )}
                <TableCell className="text-right font-medium">
                  {good.quantity_in_stock.toLocaleString("ru-RU")}
                </TableCell>
                {canEdit && (
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Действия</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(good)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Редактировать
                        </DropdownMenuItem>
                        {canDelete && (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => setDeleteId(good.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Удалить
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!previewGood} onOpenChange={(open) => !open && setPreviewGood(null)}>
        <DialogContent className="w-[calc(100%-1rem)] max-w-md sm:w-full">
          <DialogHeader>
            <DialogTitle>{previewGood?.name}</DialogTitle>
          </DialogHeader>
          {previewGood && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex justify-center rounded-lg border bg-muted/30 overflow-hidden">
                  {previewGood.photo_url ? (
                    <button
                      type="button"
                      className="group relative w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                      onClick={() =>
                        setProductLightbox({
                          src: getProductPhotoUrl(previewGood) ?? "",
                          title: previewGood.name,
                        })
                      }
                    >
                      <img
                        src={getProductPhotoUrl(previewGood) ?? ""}
                        alt={previewGood.name}
                        className="max-h-80 w-full object-contain cursor-zoom-in transition-opacity group-hover:opacity-90"
                      />
                      <span className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white">
                        <ZoomIn className="h-3.5 w-3.5" />
                        Крупный просмотр
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center">
                      <Package className="h-16 w-16 text-muted-foreground" />
                    </div>
                  )}
                </div>
                {previewGood.photo_url ? (
                  <p className="text-center text-xs text-muted-foreground">
                    Нажмите на фото для просмотра во весь экран
                  </p>
                ) : null}
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-muted-foreground">Категория</dt>
                <dd>{previewGood.category}</dd>
                <dt className="text-muted-foreground">Ед. изм.</dt>
                <dd>{previewGood.unit}</dd>
                {!hidePurchaseColumn && (
                  <>
                    <dt className="text-muted-foreground">Цена закупки</dt>
                    <dd>{formatMoney(previewGood.purchase_price)}</dd>
                    <dt className="text-muted-foreground">Рекомендованная</dt>
                    <dd>{formatMoney(previewGood.recommended_price)}</dd>
                  </>
                )}
                {hidePurchaseColumn && (
                  <>
                    <dt className="text-muted-foreground">Рекомендованная цена</dt>
                    <dd>{formatMoney(previewGood.recommended_price)}</dd>
                  </>
                )}
                <dt className="text-muted-foreground">На складе</dt>
                <dd>{previewGood.quantity_in_stock.toLocaleString("ru-RU")}</dd>
              </dl>
              {canEdit && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setPreviewGood(null)
                    onEdit(previewGood)
                  }}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Редактировать
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <PhotoLightbox
        open={!!productLightbox}
        onOpenChange={(open) => !open && setProductLightbox(null)}
        src={productLightbox?.src ?? null}
        alt={productLightbox?.title ?? ""}
        title={productLightbox?.title}
        subtitle="Фото товара"
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить товар?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Товар будет удалён из системы.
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
