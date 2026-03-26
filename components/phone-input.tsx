"use client"

import { useEffect, useRef } from "react"
import IMask from "imask"
import { cn } from "@/lib/utils"

interface MaskInstance {
  value: string
  destroy: () => void
  on: (event: string, fn: () => void) => void
  off: (event: string, fn: () => void) => void
}

/** IMask phone input: +7 (XXX) XXX-XXXX. No lag — IMask controls the input natively. */
export function PhoneInput({
  value,
  onChange,
  className,
  placeholder = "+7 (XXX) XXX-XXXX",
  id,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: string
  onChange: (value: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const maskRef = useRef<MaskInstance | null>(null)
  const isSettingProgrammaticallyRef = useRef(false)

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    const mask = IMask(el, {
      mask: "+7 (000) 000-0000",
      lazy: false,
    }) as MaskInstance
    maskRef.current = mask
    if (value != null && value !== "") {
      isSettingProgrammaticallyRef.current = true
      mask.value = value
      isSettingProgrammaticallyRef.current = false
    }
    const onAccept = () => {
      if (isSettingProgrammaticallyRef.current) return
      onChange(mask.value)
    }
    mask.on("accept", onAccept)
    return () => {
      mask.off("accept", onAccept)
      mask.destroy()
      maskRef.current = null
    }
  }, [])

  useEffect(() => {
    if (maskRef.current == null || value === undefined) return
    isSettingProgrammaticallyRef.current = true
    maskRef.current.value = value
    isSettingProgrammaticallyRef.current = false
  }, [value])

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      autoComplete="tel"
      id={id}
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      placeholder={placeholder}
      {...props}
    />
  )
}
