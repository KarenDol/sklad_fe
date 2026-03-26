"use client"

import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { getGoods } from "@/lib/api"
import type { Good } from "@/lib/types"
import { GoodsTable } from "@/components/goods-table"
import { GoodFormDialog } from "@/components/good-form-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"

export default function GoodsPage() {
  const { hasRole, token } = useAuth()
  const [goods, setGoods] = useState<Good[]>([])
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editGood, setEditGood] = useState<Good | null>(null)

  const canEdit = hasRole("admin", "manager", "senior_manager", "storage_manager")
  const canAddProduct = hasRole("admin", "senior_manager")

  const loadGoods = useCallback(async () => {
    if (!token) {
      setGoods([])
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    try {
      const data = await getGoods(search || undefined, token)
      setGoods(data)
    } finally {
      setIsLoading(false)
    }
  }, [search, token])

  useEffect(() => {
    loadGoods()
  }, [loadGoods])

  function handleEdit(good: Good) {
    setEditGood(good)
    setDialogOpen(true)
  }

  function handleAdd() {
    setEditGood(null)
    setDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Товары</h1>
          <p className="text-muted-foreground mt-1">
            Управление номенклатурой и остатками на складе
          </p>
        </div>
        {canAddProduct && (
          <Button className="w-full min-h-11 sm:w-auto sm:min-h-9" onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Добавить товар
          </Button>
        )}
      </div>

      <div className="relative w-full max-w-full sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Поиск по названию или категории..."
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
        <GoodsTable goods={goods} onEdit={handleEdit} onRefresh={loadGoods} />
      )}

      <GoodFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        good={editGood}
        onSuccess={loadGoods}
      />
    </div>
  )
}
