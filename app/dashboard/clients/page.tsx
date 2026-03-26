"use client"

import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { getClients } from "@/lib/api"
import type { Client } from "@/lib/types"
import { ClientsTable } from "@/components/clients-table"
import { ClientFormDialog } from "@/components/client-form-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"

export default function ClientsPage() {
  const { hasRole } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editClient, setEditClient] = useState<Client | null>(null)

  const canEdit = hasRole("admin", "manager", "senior_manager")

  const loadClients = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await getClients(search || undefined)
      setClients(data)
    } finally {
      setIsLoading(false)
    }
  }, [search])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  function handleEdit(client: Client) {
    setEditClient(client)
    setDialogOpen(true)
  }

  function handleAdd() {
    setEditClient(null)
    setDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Клиенты</h1>
          <p className="text-muted-foreground mt-1">
            Управление базой клиентов и магазинов
          </p>
        </div>
        {canEdit && (
          <Button className="w-full min-h-11 sm:w-auto sm:min-h-9" onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Добавить клиента
          </Button>
        )}
      </div>

      <div className="relative w-full max-w-full sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Поиск по названию, адресу..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 min-h-11 sm:min-h-9"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <ClientsTable clients={clients} onEdit={handleEdit} onRefresh={loadClients} />
      )}

      <ClientFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditClient(null)
        }}
        client={
          editClient
            ? clients.find((c) => c.id === editClient.id) ?? editClient
            : null
        }
        onSuccess={loadClients}
      />
    </div>
  )
}
