"use client"

import { useEffect, useState } from "react"
import { API_BASE } from "@/lib/api"
import { PhotoLightbox } from "@/components/photo-lightbox"

export function DeliveryPhotoLightbox({
  orderId,
  photoIds,
  activeIndex,
  open,
  onOpenChange,
  token,
  orderNumber,
}: {
  orderId: string
  photoIds: string[]
  activeIndex: number
  open: boolean
  onOpenChange: (open: boolean) => void
  token: string | null
  orderNumber?: string
}) {
  const n = photoIds.length
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!open || n === 0) return
    const clamped = Math.min(Math.max(0, activeIndex), n - 1)
    setIndex(clamped)
  }, [open, activeIndex, n])

  const photoId = n > 0 ? photoIds[index] : null
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !token || !photoId) {
      setSrc(null)
      return
    }

    setSrc(null)
    let objectUrl: string | null = null
    const ac = new AbortController()

    fetch(`${API_BASE}/orders/${orderId}/delivery-photos/${photoId}/`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: ac.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error("fail")
        return r.blob()
      })
      .then((b) => {
        objectUrl = URL.createObjectURL(b)
        setSrc(objectUrl)
      })
      .catch(() => setSrc(null))

    return () => {
      ac.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [open, orderId, photoId, token])

  const title = orderNumber ? `Доставка · заказ ${orderNumber}` : "Фото доставки"
  const subtitle = n > 1 ? `Фото ${index + 1} из ${n}` : undefined

  return (
    <PhotoLightbox
      open={open && n > 0}
      onOpenChange={onOpenChange}
      src={src}
      alt={subtitle ?? title}
      title={title}
      subtitle={subtitle}
      canPrev={n > 1 && index > 0}
      canNext={n > 1 && index < n - 1}
      onPrev={n > 1 ? () => setIndex((i) => Math.max(0, i - 1)) : undefined}
      onNext={n > 1 ? () => setIndex((i) => Math.min(n - 1, i + 1)) : undefined}
    />
  )
}
