"use client"

import { useState, useEffect } from "react"
import type { Good } from "@/lib/types"
import { createGood, updateGood, getProductPhotoUrl, getCategories, getUnits } from "@/lib/api"
import { suggestedRecommendedFromPurchase } from "@/lib/good-pricing"
import { useAuth } from "@/components/auth-provider"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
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
import { toast } from "sonner"
import { PhotoLightbox } from "@/components/photo-lightbox"
import { ZoomIn } from "lucide-react"

interface GoodFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  good?: Good | null
  onSuccess: () => void
}

export function GoodFormDialog({ open, onOpenChange, good, onSuccess }: GoodFormDialogProps) {
  const { token, user } = useAuth()
  const canSetPrices = user?.role === "admin" || user?.role === "senior_manager"
  const [name, setName] = useState("")
  const [unit, setUnit] = useState("")
  const [units, setUnits] = useState<{ value: string; label: string }[]>([])
  const [purchasePrice, setPurchasePrice] = useState("")
  const [recommendedPrice, setRecommendedPrice] = useState("")
  const [quantityInStock, setQuantityInStock] = useState("")
  const [category, setCategory] = useState("")
  const [categories, setCategories] = useState<{ value: string; label: string }[]>([])
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const isEdit = !!good

  useEffect(() => {
    if (open) {
      getCategories().then(setCategories).catch(() => setCategories([]))
      getUnits().then(setUnits).catch(() => setUnits([]))
    }
  }, [open])

  useEffect(() => {
    if (!good && units.length && !unit) setUnit(units[0].label)
  }, [good, units, unit])

  useEffect(() => {
    if (!good && categories.length && !category) setCategory(categories[0].label)
  }, [good, categories, category])

  useEffect(() => {
    if (good) {
      setName(good.name)
      setUnit(good.unit)
      setPurchasePrice(good.purchase_price != null ? String(good.purchase_price) : "")
      setRecommendedPrice(
        canSetPrices && good.recommended_price != null ? String(good.recommended_price) : ""
      )
      setQuantityInStock(String(good.quantity_in_stock))
      setCategory(good.category)
      setPhotoFile(null)
      setPhotoPreview(good.photo_url ? getProductPhotoUrl(good) ?? null : null)
    } else {
      setName("")
      setUnit(units[0]?.label ?? "")
      setPurchasePrice("")
      setRecommendedPrice("")
      setQuantityInStock("")
      setCategory(categories[0]?.label ?? "")
      setPhotoFile(null)
      setPhotoPreview(null)
    }
  }, [good, open, categories, units, canSetPrices])

  useEffect(() => {
    if (!open) setPhotoLightboxOpen(false)
  }, [open])

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setPhotoFile(file)
      setPhotoPreview(URL.createObjectURL(file))
    } else {
      setPhotoFile(null)
      setPhotoPreview(isEdit && good?.photo_url ? getProductPhotoUrl(good) ?? null : null)
    }
  }

  const suggested = canSetPrices ? suggestedRecommendedFromPurchase(purchasePrice) : ""

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!token) {
      toast.error("Нет авторизации")
      return
    }
    if (!name.trim() || !category.trim()) {
      toast.error("Заполните все обязательные поля")
      return
    }
    if (canSetPrices && !isEdit && (!purchasePrice.trim() || Number(purchasePrice) < 0)) {
      toast.error("Укажите цену закупки")
      return
    }
    setIsPending(true)
    try {
      if (isEdit && good) {
        if (user?.role === "manager") {
          await updateGood(
            good.id,
            {
              name: name.trim(),
              unit,
              quantity_in_stock: Number(quantityInStock) || 0,
              category: category.trim(),
              photo: photoFile ?? undefined,
            },
            token
          )
        } else if (canSetPrices) {
          const recRaw = recommendedPrice.trim()
          await updateGood(
            good.id,
            {
              name: name.trim(),
              unit,
              purchase_price: Number(purchasePrice) || 0,
              recommended_price: recRaw === "" ? null : Number(recRaw),
              quantity_in_stock: Number(quantityInStock) || 0,
              category: category.trim(),
              photo: photoFile ?? undefined,
            },
            token
          )
        } else {
          await updateGood(
            good.id,
            {
              name: name.trim(),
              unit,
              quantity_in_stock: Number(quantityInStock) || 0,
              category: category.trim(),
              photo: photoFile ?? undefined,
            },
            token
          )
        }
        toast.success("Товар обновлён")
      } else {
        if (!canSetPrices) {
          toast.error("Создавать товары могут только администратор и старший менеджер")
          setIsPending(false)
          return
        }
        const recRaw = recommendedPrice.trim()
        await createGood(
          {
            name: name.trim(),
            unit,
            purchase_price: Number(purchasePrice) || 0,
            recommended_price: recRaw === "" ? undefined : Number(recRaw),
            quantity_in_stock: Number(quantityInStock) || 0,
            category: category.trim(),
            photo: photoFile ?? undefined,
          },
          token
        )
        toast.success("Товар добавлен")
      }
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка сохранения")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Редактировать товар" : "Добавить товар"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Измените данные товара" : "Введите данные нового товара"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="good-name">Наименование *</Label>
            <Input
              id="good-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Название товара"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Единица измерения</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Выберите единицу" />
                </SelectTrigger>
                <SelectContent>
                  {units.map((u) => (
                    <SelectItem key={u.value} value={u.label}>
                      {u.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Категория *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.value} value={c.label}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {user?.role === "manager" && isEdit && good && (
            <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Рекомендованная цена: </span>
              <span className="font-medium">
                {good.recommended_price != null
                  ? `${good.recommended_price.toLocaleString("ru-RU")} ₸`
                  : "—"}
              </span>
              <p className="text-xs text-muted-foreground mt-1">
                Цену отпуска в заказе вы задаёте при оформлении позиции.
              </p>
            </div>
          )}
          {canSetPrices && (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="good-price">Цена закупки (₸) *</Label>
                <Input
                  id="good-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="good-rec">Рекомендованная цена (₸)</Label>
                <Input
                  id="good-rec"
                  type="number"
                  min={0}
                  step="0.01"
                  value={recommendedPrice}
                  onChange={(e) => setRecommendedPrice(e.target.value)}
                  placeholder={suggested || "По умолчанию +20% к закупке"}
                />
                {suggested ? (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">Предложение: {suggested} ₸ (+20%)</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => setRecommendedPrice(suggested)}
                    >
                      Подставить
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="good-qty">Кол-во на складе</Label>
              <Input
                id="good-qty"
                type="number"
                min={0}
                step="0.01"
                value={quantityInStock}
                onChange={(e) => setQuantityInStock(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="good-photo">Фото товара</Label>
            <Input id="good-photo" type="file" accept="image/*" onChange={handlePhotoChange} />
            {photoPreview && (
              <div className="mt-2 flex flex-col items-center gap-2">
                <button
                  type="button"
                  className="group relative rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setPhotoLightboxOpen(true)}
                >
                  <img
                    src={photoPreview}
                    alt="Превью"
                    className="h-28 w-28 rounded-lg object-cover cursor-zoom-in sm:h-32 sm:w-32"
                  />
                  <span className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-medium text-white">
                    <ZoomIn className="h-3 w-3" />
                    Крупно
                  </span>
                </button>
                <p className="text-xs text-muted-foreground text-center">
                  Нажмите для просмотра во весь экран
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Сохранение..." : isEdit ? "Сохранить" : "Добавить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <PhotoLightbox
      open={photoLightboxOpen && !!photoPreview}
      onOpenChange={setPhotoLightboxOpen}
      src={photoPreview}
      alt={name.trim() || "Товар"}
      title={name.trim() || "Товар"}
      subtitle="Фото товара"
    />
    </>
  )
}
