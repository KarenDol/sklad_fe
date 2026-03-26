/**
 * API client. Базовый URL: `NEXT_PUBLIC_API_BASE` или продакшен по умолчанию.
 */
import type {
  User,
  Good,
  Client,
  Order,
  OrderStatus,
  AuthResponse,
  DailyPickupItem,
  CourierOption,
} from "./types"
import { mockUsers, mockGoods, mockClients, mockOrders } from "./mock-data"

function normalizeApiBase(raw: string): string {
  const t = raw.trim().replace(/\/$/, "")
  return t || "https://samat.a1s.kz"
}

export const API_BASE = normalizeApiBase(
  process.env.NEXT_PUBLIC_API_BASE || "https://samat.a1s.kz"
)

// Simulated delay for mock endpoints
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// In-memory state for mock endpoints (clone to avoid mutations on import)
let users = JSON.parse(JSON.stringify(mockUsers)) as User[]
let goods = JSON.parse(JSON.stringify(mockGoods)) as Good[]
let clients = JSON.parse(JSON.stringify(mockClients)) as Client[]
let orders = JSON.parse(JSON.stringify(mockOrders)) as Order[]
let nextId = 100

function genId() {
  return `gen_${++nextId}`
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = (data?.detail as string) ?? res.statusText
    throw new Error(typeof message === "string" ? message : JSON.stringify(message))
  }
  return data as T
}

function authHeaders(token: string | null | undefined): HeadersInit {
  const h: Record<string, string> = {}
  if (token) h["Authorization"] = `Bearer ${token}`
  return h
}

// ===================== AUTH =====================
// POST /auth/login/
export async function login(username: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
  if (res.status === 401) {
    throw new Error("Неверный логин или пароль")
  }
  return handleResponse<AuthResponse>(res)
}

// GET /auth/me
export async function getMe(token: string): Promise<User> {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return handleResponse<User>(res)
}

// ===================== GOODS (backend: GET /products) =====================
// GET /products/list/
export async function getGoods(search?: string, token?: string | null): Promise<Good[]> {
  const url = new URL(`${API_BASE}/products/list/`)
  if (search?.trim()) url.searchParams.set("search", search.trim())
  const res = await fetch(url.toString(), { headers: authHeaders(token) })
  return handleResponse<Good[]>(res)
}

// GET /products/categories/
export interface CategoryOption {
  value: string
  label: string
}
export async function getCategories(): Promise<CategoryOption[]> {
  const res = await fetch(`${API_BASE}/products/categories/`)
  return handleResponse<CategoryOption[]>(res)
}

// GET /products/units/
export interface UnitOption {
  value: string
  label: string
}
export async function getUnits(): Promise<UnitOption[]> {
  const res = await fetch(`${API_BASE}/products/units/`)
  return handleResponse<UnitOption[]>(res)
}

// GET /products/:id
export async function getGood(id: string, token?: string | null): Promise<Good> {
  const res = await fetch(`${API_BASE}/products/${id}/`, { headers: authHeaders(token) })
  if (res.status === 404) throw new Error("Товар не найден")
  return handleResponse<Good>(res)
}

/** URL for product photo (use as <img src={getProductPhotoUrl(good)} />). */
export function getProductPhotoUrl(good: Good | null | undefined): string | null {
  if (!good?.id || !good?.photo_url) return null
  return `${API_BASE}/products/${good.id}/photo/`
}

// POST /products/create/ (multipart with optional photo file)
export async function createGood(
  data: {
    name: string
    unit: string
    purchase_price: number
    recommended_price?: number | null
    quantity_in_stock: number
    category: string
    photo?: File | null
  },
  token: string | null | undefined
): Promise<Good> {
  const form = new FormData()
  form.append("name", data.name)
  form.append("unit", data.unit)
  form.append("purchase_price", String(data.purchase_price))
  form.append("quantity_in_stock", String(data.quantity_in_stock))
  form.append("category", data.category)
  if (data.recommended_price != null && !Number.isNaN(Number(data.recommended_price))) {
    form.append("recommended_price", String(data.recommended_price))
  }
  if (data.photo) form.append("photo", data.photo)
  const res = await fetch(`${API_BASE}/products/create/`, {
    method: "POST",
    headers: authHeaders(token),
    body: form,
  })
  return handleResponse<Good>(res)
}

// POST /products/:id/update/ (multipart with optional photo file)
export async function updateGood(
  id: string,
  data: Partial<Good> & { photo?: File | null },
  token: string | null | undefined
): Promise<Good> {
  const form = new FormData()
  if (data.name !== undefined) form.append("name", data.name)
  if (data.unit !== undefined) form.append("unit", data.unit)
  if (data.purchase_price !== undefined && data.purchase_price !== null) {
    form.append("purchase_price", String(data.purchase_price))
  }
  if (data.recommended_price !== undefined) {
    form.append(
      "recommended_price",
      data.recommended_price === null ? "" : String(data.recommended_price)
    )
  }
  if (data.quantity_in_stock !== undefined) form.append("quantity_in_stock", String(data.quantity_in_stock))
  if (data.category !== undefined) form.append("category", data.category)
  if (data.photo) form.append("photo", data.photo)
  const res = await fetch(`${API_BASE}/products/${id}/update/`, {
    method: "POST",
    headers: authHeaders(token),
    body: form,
  })
  if (res.status === 404) throw new Error("Товар не найден")
  return handleResponse<Good>(res)
}

// DELETE /products/:id/delete/
export async function deleteGood(id: string, token: string | null | undefined): Promise<void> {
  const res = await fetch(`${API_BASE}/products/${id}/delete/`, {
    method: "DELETE",
    headers: authHeaders(token),
  })
  if (res.status === 404) throw new Error("Товар не найден")
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error((data?.detail as string) || res.statusText)
  }
}

// ===================== CLIENTS (backend: GET /clients/list/) =====================
// GET /clients/list/
export async function getClients(search?: string): Promise<Client[]> {
  const url = new URL(`${API_BASE}/clients/list/`)
  if (search?.trim()) url.searchParams.set("search", search.trim())
  const res = await fetch(url.toString())
  return handleResponse<Client[]>(res)
}

// GET /clients/:id/
export async function getClient(id: string): Promise<Client> {
  const res = await fetch(`${API_BASE}/clients/${id}/`)
  if (res.status === 404) throw new Error("Клиент не найден")
  return handleResponse<Client>(res)
}

// POST /clients/create/
export async function createClient(data: Omit<Client, "id" | "created_at">): Promise<Client> {
  const res = await fetch(`${API_BASE}/clients/create/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: data.name,
      address: data.address ?? "",
      phone: data.phone ?? "",
      contact_person: data.contact_person ?? "",
      notes: data.notes ?? "",
    }),
  })
  return handleResponse<Client>(res)
}

// PUT /clients/:id/update/
export async function updateClient(id: string, data: Partial<Omit<Client, "id" | "created_at">>): Promise<Client> {
  const res = await fetch(`${API_BASE}/clients/${id}/update/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: data.name,
      address: data.address,
      phone: data.phone,
      contact_person: data.contact_person,
      notes: data.notes,
    }),
  })
  if (res.status === 404) throw new Error("Клиент не найден")
  return handleResponse<Client>(res)
}

// DELETE /clients/:id/delete/
export async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/clients/${id}/delete/`, { method: "DELETE" })
  if (res.status === 404) throw new Error("Клиент не найден")
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error((data?.detail as string) || res.statusText)
  }
}

// GET /clients/:id/orders (uses orders list with client_id filter)
export async function getClientOrders(
  clientId: string,
  token?: string | null
): Promise<Order[]> {
  const url = new URL(`${API_BASE}/orders/list/`)
  url.searchParams.set("client_id", clientId)
  const res = await fetch(url.toString(), { headers: authHeaders(token) })
  return handleResponse<Order[]>(res)
}

// ===================== ORDERS =====================
// GET /orders/list/
export async function getOrders(
  filters?: {
    status?: OrderStatus[]
    delivery_date?: string
    client_id?: string
    courier_id?: string
    unassigned_courier?: boolean
    /** Courier-only: pool = approved без курьера; mine = назначенные вам */
    courier_tab?: "pool" | "mine"
  },
  token?: string | null
): Promise<Order[]> {
  const url = new URL(`${API_BASE}/orders/list/`)
  if (filters?.courier_tab) url.searchParams.set("courier_tab", filters.courier_tab)
  if (filters?.status?.length) {
    filters.status.forEach((s) => url.searchParams.append("status", s))
  }
  if (filters?.delivery_date) url.searchParams.set("delivery_date", filters.delivery_date)
  if (filters?.client_id) url.searchParams.set("client_id", filters.client_id)
  if (filters?.courier_id) url.searchParams.set("courier_id", filters.courier_id)
  if (filters?.unassigned_courier) url.searchParams.set("unassigned_courier", "1")
  const res = await fetch(url.toString(), { headers: authHeaders(token) })
  return handleResponse<Order[]>(res)
}

// GET /orders/:id/
export async function getOrder(id: string, token?: string | null): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders/${id}/`, { headers: authHeaders(token) })
  if (res.status === 404) throw new Error("Заказ не найден")
  return handleResponse<Order>(res)
}

// POST /orders/create/ (created_by from JWT)
export async function createOrder(
  data: {
    client_id: string
    items: { good_id: string; quantity: number; sale_price: number }[]
    delivery_date: string
    notes?: string
  },
  token?: string | null
): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders/create/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({
      client_id: data.client_id,
      delivery_date: data.delivery_date,
      items: data.items.map((i) => ({
        good_id: i.good_id,
        quantity: i.quantity,
        sale_price: i.sale_price,
      })),
      ...(data.notes != null && { notes: data.notes }),
    }),
  })
  return handleResponse<Order>(res)
}

// PATCH/PUT /orders/:id/update/ — while status is draft or under_review
export async function updateDraftOrder(
  id: string,
  data: {
    client_id?: string
    delivery_date?: string
    notes?: string
    items?: { good_id: string; quantity: number; sale_price: number }[]
  },
  token?: string | null
): Promise<Order> {
  const body: Record<string, unknown> = {}
  if (data.client_id !== undefined) body.client_id = data.client_id
  if (data.delivery_date !== undefined) body.delivery_date = data.delivery_date
  if (data.notes !== undefined) body.notes = data.notes
  if (data.items !== undefined) {
    body.items = data.items.map((i) => ({
      good_id: i.good_id,
      quantity: i.quantity,
      sale_price: i.sale_price,
    }))
  }
  const res = await fetch(`${API_BASE}/orders/${id}/update/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify(body),
  })
  if (res.status === 404) throw new Error("Заказ не найден")
  return handleResponse<Order>(res)
}

// PATCH /orders/:id/status/
export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  token?: string | null
): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders/${id}/status/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ status }),
  })
  if (res.status === 404) throw new Error("Заказ не найден")
  return handleResponse<Order>(res)
}

// GET /orders/daily-summary/?date= & courier_id= | unassigned_courier=1
export async function getDailyPickup(
  date: string,
  token?: string | null,
  options?: { courierId?: string; unassignedCourier?: boolean }
): Promise<DailyPickupItem[]> {
  const url = new URL(`${API_BASE}/orders/daily-summary/`)
  url.searchParams.set("date", date)
  if (options?.unassignedCourier) url.searchParams.set("unassigned_courier", "1")
  else if (options?.courierId) url.searchParams.set("courier_id", options.courierId)
  const res = await fetch(url.toString(), { headers: authHeaders(token) })
  return handleResponse<DailyPickupItem[]>(res)
}

// GET /users/couriers-list/
export async function getCouriersList(token?: string | null): Promise<CourierOption[]> {
  const res = await fetch(`${API_BASE}/users/couriers-list/`, {
    headers: authHeaders(token),
  })
  return handleResponse<CourierOption[]>(res)
}

// POST /orders/:id/assign-courier/
export async function assignOrderCourier(
  orderId: string,
  token?: string | null
): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders/${orderId}/assign-courier/`, {
    method: "POST",
    headers: authHeaders(token),
  })
  if (res.status === 404) throw new Error("Заказ не найден")
  return handleResponse<Order>(res)
}

// POST /orders/:id/unassign-courier/ (courier: only own; status must be loading)
export async function unassignOrderCourier(
  orderId: string,
  token?: string | null
): Promise<Order> {
  const res = await fetch(`${API_BASE}/orders/${orderId}/unassign-courier/`, {
    method: "POST",
    headers: authHeaders(token),
  })
  if (res.status === 404) throw new Error("Заказ не найден")
  return handleResponse<Order>(res)
}

// POST /orders/:id/deliver/ multipart: note, photos[]
export async function deliverOrder(
  orderId: string,
  data: { note: string; photos: File[] },
  token?: string | null
): Promise<Order> {
  const form = new FormData()
  form.append("note", data.note)
  data.photos.forEach((f) => form.append("photos", f))
  const res = await fetch(`${API_BASE}/orders/${orderId}/deliver/`, {
    method: "POST",
    headers: authHeaders(token),
    body: form,
  })
  if (res.status === 404) throw new Error("Заказ не найден")
  return handleResponse<Order>(res)
}

// ===================== USERS =====================
// GET /users/list/ (admin only)
export async function getUsers(token?: string | null): Promise<User[]> {
  const res = await fetch(`${API_BASE}/users/list/`, { headers: authHeaders(token) })
  return handleResponse<User[]>(res)
}

// POST /users/create/ (admin only)
export async function createUser(
  data: Omit<User, "id" | "created_at"> & { password: string },
  token?: string | null
): Promise<User> {
  const res = await fetch(`${API_BASE}/users/create/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({
      username: data.username,
      full_name: data.full_name,
      role: data.role,
      password: data.password,
    }),
  })
  return handleResponse<User>(res)
}

// PUT /users/:id/update/ (admin only)
export async function updateUser(
  id: string,
  data: Partial<Pick<User, "username" | "full_name" | "role">> & { password?: string },
  token?: string | null
): Promise<User> {
  const res = await fetch(`${API_BASE}/users/${id}/update/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({
      username: data.username,
      full_name: data.full_name,
      role: data.role,
      ...(data.password != null && data.password !== "" && { password: data.password }),
    }),
  })
  if (res.status === 404) throw new Error("Пользователь не найден")
  return handleResponse<User>(res)
}

// DELETE /users/:id/delete/ (admin only)
export async function deleteUser(id: string, token?: string | null): Promise<void> {
  const res = await fetch(`${API_BASE}/users/${id}/delete/`, {
    method: "DELETE",
    headers: authHeaders(token),
  })
  if (res.status === 404) throw new Error("Пользователь не найден")
  if (res.status === 400) {
    const data = await res.json().catch(() => ({}))
    throw new Error((data?.detail as string) || "Нельзя удалить")
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error((data?.detail as string) || res.statusText)
  }
}

// ===================== STATS =====================
// GET /dashboard/stats/
export async function getDashboardStats(token?: string | null) {
  const res = await fetch(`${API_BASE}/dashboard/stats/`, { headers: authHeaders(token) })
  return handleResponse<{
    totalGoods: number
    totalClients: number
    ordersToday: number
    pendingReview: number
    recentOrders: Order[]
  }>(res)
}
