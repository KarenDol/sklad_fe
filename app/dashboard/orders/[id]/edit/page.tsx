import { EditDraftOrderClient } from "./edit-draft-order-client"

export default async function EditDraftOrderPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolved = await params
  return <EditDraftOrderClient orderId={resolved.id} />
}
