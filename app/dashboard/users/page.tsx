"use client"

import { useEffect, useState, useCallback } from "react"
import { useAuth } from "@/components/auth-provider"
import { getUsers, deleteUser } from "@/lib/api"
import type { User } from "@/lib/types"
import { ROLE_LABELS } from "@/lib/types"
import { UserFormDialog } from "@/components/user-form-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Plus, MoreHorizontal, Pencil, Trash2, UserCog } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export default function UsersPage() {
  const { user: currentUser, hasRole, token } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editUser, setEditUser] = useState<User | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Only admins can access this page
  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      router.replace("/dashboard")
    }
  }, [currentUser, router])

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getUsers(token)
      setUsers(data)
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  function handleEdit(user: User) {
    setEditUser(user)
    setDialogOpen(true)
  }

  function handleAdd() {
    setEditUser(null)
    setDialogOpen(true)
  }

  async function handleDelete() {
    if (!deleteId) return
    try {
      await deleteUser(deleteId, token)
      toast.success("Пользователь удалён")
      loadUsers()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Ошибка удаления")
    } finally {
      setDeleteId(null)
    }
  }

  if (currentUser?.role !== "admin") return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Пользователи</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Управление пользователями системы
          </p>
        </div>
        <Button className="w-full min-h-11 sm:w-auto sm:min-h-9" onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Создать пользователя
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <UserCog className="h-12 w-12 mb-3 opacity-40" />
          <p className="text-sm">Пользователей нет</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {users.map((user) => (
              <div
                key={user.id}
                className="space-y-3 rounded-xl border bg-card p-4 shadow-sm"
              >
                <div className="min-w-0 space-y-2">
                  <p className="text-base font-semibold leading-snug break-words">
                    {user.full_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="text-xs uppercase tracking-wide">Логин</span>
                    <br />
                    <span className="font-mono text-foreground break-all">{user.username}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Роль:</span>
                    <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Создан: {new Date(user.created_at).toLocaleDateString("ru-RU")}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="min-h-10 w-full">
                      Действия
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => handleEdit(user)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Редактировать
                    </DropdownMenuItem>
                    {user.id !== currentUser?.id && (
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => setDeleteId(user.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Удалить
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>

          <div className="hidden md:block rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ФИО</TableHead>
                  <TableHead>Логин</TableHead>
                  <TableHead>Роль</TableHead>
                  <TableHead>Дата создания</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.full_name}</TableCell>
                    <TableCell className="text-muted-foreground">{user.username}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString("ru-RU")}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Действия</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(user)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Редактировать
                          </DropdownMenuItem>
                          {user.id !== currentUser?.id && (
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteId(user.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Удалить
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <UserFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editUser}
        onSuccess={loadUsers}
        token={token}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить пользователя?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Пользователь будет удалён из системы.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
