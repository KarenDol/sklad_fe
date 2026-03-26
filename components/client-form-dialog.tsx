"use client"

import { useState, useEffect } from "react"
import type { Client } from "@/lib/types"
import { createClient, updateClient } from "@/lib/api"
import { formatPhoneDisplay } from "@/lib/phone-mask"
import { PhoneInput } from "@/components/phone-input"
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
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

interface ClientFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client?: Client | null
  onSuccess: () => void
}

export function ClientFormDialog({ open, onOpenChange, client, onSuccess }: ClientFormDialogProps) {
  const [name, setName] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [contactPerson, setContactPerson] = useState("")
  const [notes, setNotes] = useState("")
  const [isPending, setIsPending] = useState(false)

  const isEdit = !!client

  useEffect(() => {
    if (client) {
      setName(client.name)
      setAddress(client.address ?? "")
      setPhone(formatPhoneDisplay(client.phone))
      setContactPerson(client.contact_person ?? "")
      setNotes(client.notes ?? "")
    } else {
      setName("")
      setAddress("")
      setPhone("")
      setContactPerson("")
      setNotes("")
    }
  }, [client, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Введите название клиента")
      return
    }
    setIsPending(true)
    try {
      const data = {
        name: name.trim(),
        address: address.trim(),
        phone: phone.trim(),
        contact_person: contactPerson.trim(),
        notes: notes.trim(),
      }
      if (isEdit && client) {
        await updateClient(client.id, data)
        toast.success("Клиент обновлён")
      } else {
        await createClient(data)
        toast.success("Клиент добавлен")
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Редактировать клиента" : "Добавить клиента"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Измените данные клиента" : "Введите данные нового клиента"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="client-name">Название *</Label>
            <Input
              id="client-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Название магазина / организации"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="client-address">Адрес</Label>
            <Input
              id="client-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Адрес доставки"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="client-phone">Телефон</Label>
              <PhoneInput
                key={client?.id ?? "new"}
                id="client-phone"
                value={phone}
                onChange={setPhone}
                placeholder="+7 (XXX) XXX-XXXX"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="client-contact">Контактное лицо</Label>
              <Input
                id="client-contact"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="ФИО"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="client-notes">Заметки</Label>
            <Textarea
              id="client-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Дополнительная информация о клиенте"
              rows={3}
            />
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
  )
}
