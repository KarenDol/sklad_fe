"use client"

import { useEffect, useState } from "react"
import { API_BASE } from "@/lib/api"
import { cn } from "@/lib/utils"

export function DeliveryPhotoThumb({
  orderId,
  photoId,
  token,
  className,
  onOpen,
}: {
  orderId: string
  photoId: string
  token: string | null
  className?: string
  /** Открыть полноэкранный просмотр (например из родительской галереи) */
  onOpen?: () => void
}) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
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
  }, [orderId, photoId, token])

  if (!src) {
    return (
      <div
        className={cn(
          "bg-muted animate-pulse rounded-md h-32 w-full max-w-xs",
          className
        )}
      />
    )
  }

  const img = (
    <img
      src={src}
      alt=""
      className={cn(
        "rounded-md object-cover max-h-48 w-full max-w-xs border",
        onOpen && "cursor-zoom-in transition-opacity hover:opacity-95",
        !onOpen && className
      )}
    />
  )

  if (onOpen) {
    return (
      <button
        type="button"
        className={cn(
          "block w-full max-w-xs rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className
        )}
        onClick={onOpen}
        aria-label="Открыть фото в полном размере"
      >
        {img}
      </button>
    )
  }

  return img
}
