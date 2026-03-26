import type { User, Good, Client, Order } from "./types"

export const mockUsers: User[] = [
  {
    id: "u1",
    username: "admin",
    full_name: "Иванов Иван Иванович",
    role: "admin",
    created_at: "2024-01-15T10:00:00Z",
  },
  {
    id: "u2",
    username: "manager",
    full_name: "Петров Алексей Сергеевич",
    role: "manager",
    created_at: "2024-02-10T10:00:00Z",
  },
  {
    id: "u3",
    username: "senior",
    full_name: "Козлова Мария Андреевна",
    role: "senior_manager",
    created_at: "2024-01-20T10:00:00Z",
  },
  {
    id: "u4",
    username: "storage",
    full_name: "Сидоров Дмитрий Павлович",
    role: "storage_manager",
    created_at: "2024-03-01T10:00:00Z",
  },
]

export const mockGoods: Good[] = [
  { id: "g1", name: "Мука пшеничная в/с", unit: "кг", purchase_price: 45, recommended_price: 54, quantity_in_stock: 500, photo_url: null, category: "Мука", created_at: "2024-01-10T10:00:00Z" },
  { id: "g2", name: "Сахар белый", unit: "кг", purchase_price: 62, recommended_price: 74.4, quantity_in_stock: 300, photo_url: null, category: "Сахар", created_at: "2024-01-10T10:00:00Z" },
  { id: "g3", name: "Масло подсолнечное", unit: "л", purchase_price: 120, recommended_price: 144, quantity_in_stock: 200, photo_url: null, category: "Масла", created_at: "2024-01-11T10:00:00Z" },
  { id: "g4", name: "Рис круглозёрный", unit: "кг", purchase_price: 78, recommended_price: 93.6, quantity_in_stock: 150, photo_url: null, category: "Крупы", created_at: "2024-01-12T10:00:00Z" },
  { id: "g5", name: "Гречка ядрица", unit: "кг", purchase_price: 95, recommended_price: 114, quantity_in_stock: 120, photo_url: null, category: "Крупы", created_at: "2024-01-12T10:00:00Z" },
  { id: "g6", name: "Макароны спагетти", unit: "шт", purchase_price: 55, recommended_price: 66, quantity_in_stock: 400, photo_url: null, category: "Макароны", created_at: "2024-01-13T10:00:00Z" },
  { id: "g7", name: "Соль поваренная", unit: "кг", purchase_price: 18, recommended_price: 21.6, quantity_in_stock: 250, photo_url: null, category: "Специи", created_at: "2024-01-13T10:00:00Z" },
  { id: "g8", name: "Молоко 3.2%", unit: "шт", purchase_price: 72, recommended_price: 86.4, quantity_in_stock: 100, photo_url: null, category: "Молочные", created_at: "2024-01-14T10:00:00Z" },
  { id: "g9", name: "Масло сливочное 82.5%", unit: "шт", purchase_price: 180, recommended_price: 216, quantity_in_stock: 80, photo_url: null, category: "Молочные", created_at: "2024-01-14T10:00:00Z" },
  { id: "g10", name: "Чай чёрный (пачка)", unit: "шт", purchase_price: 95, recommended_price: 114, quantity_in_stock: 200, photo_url: null, category: "Напитки", created_at: "2024-01-15T10:00:00Z" },
  { id: "g11", name: "Кофе растворимый", unit: "шт", purchase_price: 350, recommended_price: 420, quantity_in_stock: 60, photo_url: null, category: "Напитки", created_at: "2024-01-15T10:00:00Z" },
  { id: "g12", name: "Консервы тушёнка", unit: "шт", purchase_price: 165, recommended_price: 198, quantity_in_stock: 90, photo_url: null, category: "Консервы", created_at: "2024-01-16T10:00:00Z" },
  { id: "g13", name: "Томатная паста", unit: "шт", purchase_price: 68, recommended_price: 81.6, quantity_in_stock: 110, photo_url: null, category: "Консервы", created_at: "2024-01-16T10:00:00Z" },
  { id: "g14", name: "Горох колотый", unit: "кг", purchase_price: 58, recommended_price: 69.6, quantity_in_stock: 85, photo_url: null, category: "Крупы", created_at: "2024-01-17T10:00:00Z" },
  { id: "g15", name: "Овсяные хлопья", unit: "кг", purchase_price: 42, recommended_price: 50.4, quantity_in_stock: 130, photo_url: null, category: "Крупы", created_at: "2024-01-17T10:00:00Z" },
]

export const mockClients: Client[] = [
  { id: "c1", name: "Магазин 'Продукты у дома'", address: "ул. Ленина, 15", phone: "+7 (900) 123-45-67", contact_person: "Смирнова Елена", notes: "Доставка по вторникам и пятницам", created_at: "2024-01-20T10:00:00Z" },
  { id: "c2", name: "Супермаркет 'Радуга'", address: "пр. Мира, 42", phone: "+7 (900) 234-56-78", contact_person: "Кузнецов Андрей", notes: "Крупный клиент, приоритетная доставка", created_at: "2024-01-22T10:00:00Z" },
  { id: "c3", name: "Мини-маркет 'Берёзка'", address: "ул. Садовая, 8", phone: "+7 (900) 345-67-89", contact_person: "Попова Ирина", notes: "", created_at: "2024-02-01T10:00:00Z" },
  { id: "c4", name: "Кафе 'Домашняя кухня'", address: "ул. Пушкина, 33", phone: "+7 (900) 456-78-90", contact_person: "Волков Сергей", notes: "Заказы только по будням", created_at: "2024-02-15T10:00:00Z" },
  { id: "c5", name: "Магазин 'Всё для дома'", address: "ул. Гагарина, 22", phone: "+7 (900) 567-89-01", contact_person: "Новикова Татьяна", notes: "Оплата по факту доставки", created_at: "2024-03-01T10:00:00Z" },
  { id: "c6", name: "Ресторан 'Сказка'", address: "пр. Победы, 10", phone: "+7 (900) 678-90-12", contact_person: "Морозов Павел", notes: "VIP-клиент", created_at: "2024-03-10T10:00:00Z" },
]

const today = new Date().toISOString().split("T")[0]

export const mockOrders: Order[] = [
  {
    id: "o1", number: "ЗК-001", client_id: "c1",
    client: mockClients[0],
    items: [
      { id: "oi1", good_id: "g1", good: mockGoods[0], quantity: 50, sale_price: 55 },
      { id: "oi2", good_id: "g2", good: mockGoods[1], quantity: 30, sale_price: 75 },
      { id: "oi3", good_id: "g6", good: mockGoods[5], quantity: 20, sale_price: 70 },
    ],
    status: "approved", delivery_date: today, created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-20T10:00:00Z", updated_at: "2024-03-20T14:00:00Z",
  },
  {
    id: "o2", number: "ЗК-002", client_id: "c2",
    client: mockClients[1],
    items: [
      { id: "oi4", good_id: "g1", good: mockGoods[0], quantity: 100, sale_price: 52 },
      { id: "oi5", good_id: "g3", good: mockGoods[2], quantity: 40, sale_price: 145 },
      { id: "oi6", good_id: "g8", good: mockGoods[7], quantity: 50, sale_price: 90 },
    ],
    status: "loading", delivery_date: today, created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-20T11:00:00Z", updated_at: "2024-03-21T09:00:00Z",
  },
  {
    id: "o3", number: "ЗК-003", client_id: "c3",
    client: mockClients[2],
    items: [
      { id: "oi7", good_id: "g5", good: mockGoods[4], quantity: 25, sale_price: 115 },
      { id: "oi8", good_id: "g7", good: mockGoods[6], quantity: 15, sale_price: 25 },
    ],
    status: "under_review", delivery_date: today, created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-21T10:00:00Z", updated_at: "2024-03-21T10:00:00Z",
  },
  {
    id: "o4", number: "ЗК-004", client_id: "c4",
    client: mockClients[3],
    items: [
      { id: "oi9", good_id: "g4", good: mockGoods[3], quantity: 20, sale_price: 95 },
      { id: "oi10", good_id: "g10", good: mockGoods[9], quantity: 30, sale_price: 120 },
      { id: "oi11", good_id: "g11", good: mockGoods[10], quantity: 10, sale_price: 420 },
    ],
    status: "draft", delivery_date: today, created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-22T10:00:00Z", updated_at: "2024-03-22T10:00:00Z",
  },
  {
    id: "o5", number: "ЗК-005", client_id: "c5",
    client: mockClients[4],
    items: [
      { id: "oi12", good_id: "g12", good: mockGoods[11], quantity: 40, sale_price: 200 },
      { id: "oi13", good_id: "g13", good: mockGoods[12], quantity: 25, sale_price: 85 },
    ],
    status: "loaded", delivery_date: today, created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-19T10:00:00Z", updated_at: "2024-03-22T16:00:00Z",
  },
  {
    id: "o6", number: "ЗК-006", client_id: "c6",
    client: mockClients[5],
    items: [
      { id: "oi14", good_id: "g1", good: mockGoods[0], quantity: 30, sale_price: 58 },
      { id: "oi15", good_id: "g9", good: mockGoods[8], quantity: 20, sale_price: 220 },
    ],
    status: "delivered", delivery_date: "2024-03-21", created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-18T10:00:00Z", updated_at: "2024-03-21T18:00:00Z",
  },
  {
    id: "o7", number: "ЗК-007", client_id: "c1",
    client: mockClients[0],
    items: [
      { id: "oi16", good_id: "g2", good: mockGoods[1], quantity: 50, sale_price: 75 },
      { id: "oi17", good_id: "g14", good: mockGoods[13], quantity: 30, sale_price: 72 },
      { id: "oi18", good_id: "g15", good: mockGoods[14], quantity: 20, sale_price: 55 },
    ],
    status: "declined", delivery_date: "2024-03-23", created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-22T14:00:00Z", updated_at: "2024-03-22T16:00:00Z",
  },
  {
    id: "o8", number: "ЗК-008", client_id: "c2",
    client: mockClients[1],
    items: [
      { id: "oi19", good_id: "g3", good: mockGoods[2], quantity: 60, sale_price: 145 },
      { id: "oi20", good_id: "g6", good: mockGoods[5], quantity: 100, sale_price: 68 },
    ],
    status: "approved", delivery_date: today, created_by: "u2",
    creator: mockUsers[1],
    created_at: "2024-03-23T09:00:00Z", updated_at: "2024-03-23T11:00:00Z",
  },
]
