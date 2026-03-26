"use client"

import { useState, useEffect } from "react"
import type { User, Role } from "@/lib/types"
import { ROLE_LABELS } from "@/lib/types"
import { createUser, updateUser } from "@/lib/api"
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

const ROLES: Role[] = [
  "admin",
  "manager",
  "senior_manager",
  "storage_manager",
  "courier",
]

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user?: User | null
  onSuccess: () => void
  token?: string | null
}

export function UserFormDialog({ open, onOpenChange, user, onSuccess, token }: UserFormDialogProps) {
  const [username, setUsername] = useState("")
  const [fullName, setFullName] = useState("")
  const [role, setRole] = useState<Role>("manager")
  const [password, setPassword] = useState("")
  const [isPending, setIsPending] = useState(false)

  const isEdit = !!user

  useEffect(() => {
    if (user) {
      setUsername(user.username)
      setFullName(user.full_name)
      setRole(user.role)
      setPassword("")
    } else {
      setUsername("")
      setFullName("")
      setRole("manager")
      setPassword("")
    }
  }, [user, open])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim() || !fullName.trim()) {
      toast.error("Заполните все обязательные поля")
      return
    }
    if (!isEdit && !password) {
      toast.error("Введите пароль")
      return
    }
    setIsPending(true)
    try {
      if (isEdit && user) {
        await updateUser(
          user.id,
          {
            username: username.trim(),
            full_name: fullName.trim(),
            role,
            ...(password ? { password } : {}),
          },
          token
        )
        toast.success("Пользователь обновлён")
      } else {
        await createUser(
          {
            username: username.trim(),
            full_name: fullName.trim(),
            role,
            password,
          },
          token
        )
        toast.success("Пользователь создан")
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Редактировать пользователя" : "Создать пользователя"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Измените данные пользователя"
              : "Введите данные нового пользователя"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="user-fullname">ФИО *</Label>
            <Input
              id="user-fullname"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Фамилия Имя Отчество"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="user-username">Логин *</Label>
              <Input
                id="user-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Роль *</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="user-password">
              {isEdit ? "Новый пароль (оставьте пустым)" : "Пароль *"}
            </Label>
            <Input
              id="user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEdit ? "Без изменений" : "Введите пароль"}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Сохранение..." : isEdit ? "Сохранить" : "Создать"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
