"use client"

import { useEffect, useMemo, useState } from "react"
import { deliverOrder } from "@/lib/api"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { X } from "lucide-react"
import { PhotoLightbox } from "@/components/photo-lightbox"

interface DeliverOrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  orderNumber: string
  token: string | null
  onSuccess: () => void
}

export function DeliverOrderDialog({
  open,
  onOpenChange,
  orderId,
  orderNumber,
  token,
  onSuccess,
}: DeliverOrderDialogProps) {
  const [note, setNote] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [isPending, setIsPending] = useState(false)
  const [previewLightboxIndex, setPreviewLightboxIndex] = useState<number | null>(null)

  const previewUrls = useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files]
  )

  useEffect(() => {
    return () => {
      previewUrls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [previewUrls])

  function reset() {
    setNote("")
    setFiles([])
    setPreviewLightboxIndex(null)
  }

  function addFilesFromInput(fileList: FileList | null) {
    const added = Array.from(fileList ?? []).filter(
      (f) => f.size > 0 && f.type.startsWith("image/")
    )
    if (added.length === 0) return
    setFiles((prev) => [...prev, ...added])
  }

  function removeFile(index: number) {
    setPreviewLightboxIndex((lb) => {
      if (lb === null) return null
      if (index === lb) return null
      if (index < lb) return lb - 1
      return lb
    })
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <>
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset()
        onOpenChange(o)
      }}
    >
      <DialogContent className="w-[calc(100%-1rem)] max-w-lg sm:w-full">
        <DialogHeader>
          <DialogTitle>Доставка {orderNumber}</DialogTitle>
          <DialogDescription>
            Примечание обязательно. Фото можно добавлять несколько раз кнопкой «Добавить
            фото» — каждый раз выбранные снимки дополняют список (не заменяют его).
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="delivery-note">Примечание *</Label>
            <Textarea
              id="delivery-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Комментарий к доставке"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="delivery-photos">Фото *</Label>
            <Input
              id="delivery-photos"
              type="file"
              accept="image/*"
              multiple
              className="cursor-pointer"
              onChange={(e) => {
                addFilesFromInput(e.target.files)
                e.target.value = ""
              }}
            />
            <p className="text-xs text-muted-foreground">
              Можно выбрать сразу несколько файлов или добавлять партиями. Всего:{" "}
              {files.length}
            </p>
            {files.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {files.map((file, index) => (
                  <div
                    key={`${file.name}-${file.size}-${index}`}
                    className="relative aspect-square rounded-md border bg-muted/30 overflow-hidden group"
                  >
                    <button
                      type="button"
                      className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setPreviewLightboxIndex(index)}
                      aria-label={`Открыть фото ${index + 1} крупно`}
                    >
                      <img
                        src={previewUrls[index]}
                        alt=""
                        className="h-full w-full object-cover cursor-zoom-in"
                      />
                    </button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-1 right-1 z-10 h-7 w-7 opacity-90 shadow-md"
                      onClick={() => removeFile(index)}
                      aria-label="Убрать фото"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <p className="pointer-events-none absolute bottom-0 inset-x-0 truncate bg-black/50 text-[10px] text-white px-1 py-0.5">
                      {file.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Отмена
          </Button>
          <Button
            type="button"
            disabled={isPending}
            onClick={async () => {
              if (!note.trim()) {
                toast.error("Укажите примечание")
                return
              }
              if (files.length === 0) {
                toast.error("Добавьте хотя бы одно фото")
                return
              }
              setIsPending(true)
              try {
                await deliverOrder(orderId, { note: note.trim(), photos: files }, token)
                toast.success("Заказ отмечен как доставленный")
                reset()
                onOpenChange(false)
                onSuccess()
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : "Ошибка сохранения"
                )
              } finally {
                setIsPending(false)
              }
            }}
          >
            {isPending ? "Отправка..." : "Доставлено"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <PhotoLightbox
      open={previewLightboxIndex !== null && files.length > 0}
      onOpenChange={(o) => !o && setPreviewLightboxIndex(null)}
      src={
        previewLightboxIndex !== null
          ? (previewUrls[previewLightboxIndex] ?? null)
          : null
      }
      alt=""
      title={`Фото к доставке · ${orderNumber}`}
      subtitle={
        files.length > 1 && previewLightboxIndex !== null
          ? `Снимок ${previewLightboxIndex + 1} из ${files.length}`
          : undefined
      }
      canPrev={previewLightboxIndex !== null && previewLightboxIndex > 0}
      canNext={
        previewLightboxIndex !== null && previewLightboxIndex < files.length - 1
      }
      onPrev={
        files.length > 1
          ? () =>
              setPreviewLightboxIndex((i) =>
                i !== null && i > 0 ? i - 1 : i
              )
          : undefined
      }
      onNext={
        files.length > 1
          ? () =>
              setPreviewLightboxIndex((i) =>
                i !== null && i < files.length - 1 ? i + 1 : i
              )
          : undefined
      }
    />
    </>
  )
}
