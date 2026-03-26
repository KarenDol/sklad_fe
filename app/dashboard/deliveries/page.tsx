import { redirect } from "next/navigation"

/** Раздел перенесён на страницу «Заказы» (вкладки пул / мои для курьера). */
export default function DeliveriesRedirectPage() {
  redirect("/dashboard/orders")
}
