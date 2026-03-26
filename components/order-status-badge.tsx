import { Badge } from "@/components/ui/badge"
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const statusStyles: Record<OrderStatus, string> = {
  draft: "bg-secondary text-secondary-foreground",
  under_review: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  declined: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  loading: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400",
  loaded: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  delivered: "bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400",
}

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("border-none font-medium", statusStyles[status], className)}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  )
}
