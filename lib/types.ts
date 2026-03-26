export type Role =
  | "admin"
  | "manager"
  | "senior_manager"
  | "storage_manager"
  | "courier"

export type Unit = "шт" | "кг" | "л" | "коробки"

export type OrderStatus =
  | "draft"
  | "under_review"
  | "approved"
  | "declined"
  | "loading"
  | "loaded"
  | "delivered"

export interface User {
  id: string
  username: string
  full_name: string
  role: Role
  created_at: string
}

export interface Good {
  id: string
  name: string
  unit: string
  /** Для роли «менеджер» с бэкенда приходит null (закупка скрыта). */
  purchase_price: number | null
  /** У админа/старшего может быть null в БД; у менеджера — эффективное значение (+20% если в БД пусто). */
  recommended_price: number | null
  quantity_in_stock: number
  photo_url: string | null
  category: string
  created_at: string
}

export interface Client {
  id: string
  name: string
  address: string
  phone: string
  contact_person: string
  notes: string
  created_at: string
}

export interface OrderItem {
  id: string
  good_id: string
  good?: Good
  quantity: number
  sale_price: number
}

export interface OrderDeliveryPhoto {
  id: string
  url: string
}

export interface Order {
  id: string
  number: string
  client_id: string
  client?: Client
  items: OrderItem[]
  status: OrderStatus
  delivery_date: string
  notes?: string
  courier_id?: string | null
  courier?: { id: string; full_name: string } | null
  delivery_note?: string
  delivered_at?: string | null
  delivery_photos?: OrderDeliveryPhoto[]
  created_by: string
  creator?: User
  created_at: string
  updated_at: string
}

export interface DailyPickupItem {
  good_id: string
  good: Good
  total_quantity: number
  orders: {
    order_id: string
    order_number: string
    quantity: number
    courier_name?: string | null
  }[]
}

export interface AuthResponse {
  access_token: string
  user: User
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft: "Черновик",
  under_review: "На рассмотрении",
  approved: "Одобрен",
  declined: "Отклонён",
  loading: "К загрузке",
  loaded: "Загружен",
  delivered: "Доставлен",
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Администратор",
  manager: "Менеджер",
  senior_manager: "Старший менеджер",
  storage_manager: "Кладовщик",
  courier: "Курьер",
}

export interface CourierOption {
  id: string
  full_name: string
  username: string
}

export const UNIT_OPTIONS: Unit[] = ["шт", "кг", "л"]
