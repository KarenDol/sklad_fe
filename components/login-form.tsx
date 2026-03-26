"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { defaultAppPath } from "@/lib/dashboard-nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Warehouse } from "lucide-react"
import { toast } from "sonner"

export function LoginForm() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isPending, setIsPending] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim()) {
      toast.error("Введите имя пользователя")
      return
    }
    setIsPending(true)
    try {
      const loggedIn = await login(username, password)
      router.replace(defaultAppPath(loggedIn.role))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка входа")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-primary">
          <Warehouse className="h-7 w-7 text-primary-foreground" />
        </div>
        <CardTitle className="text-2xl font-bold text-balance">Склад товаров</CardTitle>
        <CardDescription>Войдите в систему управления складом</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Имя пользователя</Label>
            <Input
              id="username"
              type="text"
              placeholder="Введите логин"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Пароль</Label>
            <Input
              id="password"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full mt-2" disabled={isPending}>
            {isPending ? "Вход..." : "Войти"}
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Тестовые логины: admin, manager, senior, storage (пароль = логин)
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
