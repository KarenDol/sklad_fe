import { OrderDetailClient } from "./order-detail-client"

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolved = await params
  return <OrderDetailClient orderId={resolved.id} />
}
