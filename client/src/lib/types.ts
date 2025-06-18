export type OrderStatus = "pending" | "preparing" | "ready" | "served" | "cancelled";
export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";
export type OrderType = "dine_in" | "takeaway" | "delivery";

export interface DashboardStats {
  todaySales: number;
  activeOrders: number;
  occupiedTables: number;
  totalTables: number;
  lowStockItems: number;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface KOTData {
  orderNumber: string;
  tableNumber?: string;
  items: Array<{
    name: string;
    quantity: number;
    notes?: string;
  }>;
  timestamp: Date;
  waiter?: string;
}
