"use client"

import { useCallback, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"

export function PhotoLightbox({
  open,
  onOpenChange,
  src,
  alt = "",
  title,
  subtitle,
  onPrev,
  onNext,
  canPrev = false,
  canNext = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  src: string | null
  alt?: string
  title?: string
  subtitle?: string
  onPrev?: () => void
  onNext?: () => void
  canPrev?: boolean
  canNext?: boolean
}) {
  const gallery = Boolean(onPrev && onNext)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open || !gallery) return
      if (e.key === "ArrowLeft" && canPrev) {
        e.preventDefault()
        onPrev?.()
      }
      if (e.key === "ArrowRight" && canNext) {
        e.preventDefault()
        onNext?.()
      }
    },
    [open, gallery, canPrev, canNext, onPrev, onNext]
  )

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "!fixed !inset-0 !left-0 !top-0 !z-[60] flex !h-[100dvh] !max-h-none !w-full !max-w-none !translate-x-0 !translate-y-0 !flex-col !gap-0 !rounded-none !border-0 !bg-zinc-950 !p-0 !shadow-none !overflow-hidden sm:!max-w-none",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
        )}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div
          className={cn(
            "relative flex shrink-0 items-start justify-center border-b border-white/10 px-4 py-3 sm:py-3.5",
            "pt-[max(0.75rem,env(safe-area-inset-top))]"
          )}
        >
          <div className="min-w-0 flex-1 pr-10 text-center sm:pr-12 sm:text-left">
            {title ? (
              <DialogTitle className="text-sm font-medium text-white sm:text-base">
                {title}
              </DialogTitle>
            ) : (
              <DialogTitle className="sr-only">Просмотр фото</DialogTitle>
            )}
            {subtitle ? (
              <p className="mt-0.5 truncate text-xs text-zinc-400">{subtitle}</p>
            ) : null}
            <DialogDescription className="sr-only">
              Увеличенное изображение. Закройте кнопкой «Закрыть» или клавишей Escape.
            </DialogDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-2 top-[max(0.5rem,env(safe-area-inset-top))] shrink-0 text-white hover:bg-white/10 hover:text-white"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-6 w-6" />
            <span className="sr-only">Закрыть</span>
          </Button>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center justify-center px-1 sm:px-3">
          {gallery && canPrev && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute left-0 top-1/2 z-10 h-11 w-11 -translate-y-1/2 text-white hover:bg-white/10 sm:left-1 sm:h-12 sm:w-12"
              onClick={onPrev}
              aria-label="Предыдущее фото"
            >
              <ChevronLeft className="h-7 w-7 sm:h-8 sm:w-8" />
            </Button>
          )}
          <div className="flex h-full w-full min-h-0 items-center justify-center overflow-auto py-2">
            {src ? (
              <img
                src={src}
                alt={alt}
                className="max-h-[min(82dvh,100%)] max-w-full object-contain select-none touch-pan-x touch-pan-y"
                draggable={false}
              />
            ) : (
              <div className="h-40 w-40 animate-pulse rounded-lg bg-zinc-800" />
            )}
          </div>
          {gallery && canNext && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-1/2 z-10 h-11 w-11 -translate-y-1/2 text-white hover:bg-white/10 sm:right-1 sm:h-12 sm:w-12"
              onClick={onNext}
              aria-label="Следующее фото"
            >
              <ChevronRight className="h-7 w-7 sm:h-8 sm:w-8" />
            </Button>
          )}
        </div>

        {gallery ? (
          <p className="shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[11px] text-zinc-500">
            Листайте стрелками на экране или клавишами ← →
          </p>
        ) : (
          <div className="shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]" />
        )}
      </DialogContent>
    </Dialog>
  )
}
