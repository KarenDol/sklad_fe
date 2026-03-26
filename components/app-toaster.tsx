"use client"

import { Toaster } from "@/components/ui/sonner"
import { useIsMobile } from "@/hooks/use-mobile"

export function AppToaster() {
  const isMobile = useIsMobile()
  return (
    <Toaster
      position={isMobile ? "bottom-center" : "top-right"}
      richColors
      closeButton
      toastOptions={{
        className: isMobile ? "text-base" : undefined,
      }}
    />
  )
}
