import {
  users, menuCategories, menuItems, tables, orders, orderItems, inventory, promotions,
  type User, type InsertUser,
  type MenuCategory, type InsertMenuCategory,
  type MenuItem, type InsertMenuItem,
  type Table, type InsertTable,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type Inventory, type InsertInventory,
  type Promotion, type InsertPromotion,
  type CreateOrderWithItems
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lt } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Menu Categories
  getMenuCategories(): Promise<MenuCategory[]>;
  createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory>;

  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;

  // Tables
  getTables(): Promise<Table[]>;
  getTable(id: number): Promise<Table | undefined>;
  createTable(table: InsertTable): Promise<Table>;
  updateTableStatus(id: number, status: string): Promise<Table | undefined>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  getOrderWithItems(id: number): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] }) | undefined>;
  createOrderWithItems(orderData: CreateOrderWithItems): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;
  getOrdersByTable(tableId: number): Promise<Order[]>;
  getTodaysOrders(): Promise<Order[]>;

  // Order Items
  getOrderItems(orderId: number): Promise<OrderItem[]>;
  updateOrderItemStatus(id: number, status: string): Promise<OrderItem | undefined>;

  // Inventory
  getInventory(): Promise<Inventory[]>;
  getInventoryItem(id: number): Promise<Inventory | undefined>;
  createInventoryItem(item: InsertInventory): Promise<Inventory>;
  updateInventoryItem(id: number, item: Partial<InsertInventory>): Promise<Inventory | undefined>;
  getLowStockItems(): Promise<Inventory[]>;

  // Promotions
  getPromotions(): Promise<Promotion[]>;
  getActivePromotions(): Promise<Promotion[]>;
  createPromotion(promotion: InsertPromotion): Promise<Promotion>;

  // Analytics
  getDailySales(date?: Date): Promise<{ total: number; orders: number }>;
  getTableOccupancy(): Promise<{ occupied: number; total: number }>;
}

export class DatabaseStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private menuCategories: Map<number, MenuCategory> = new Map();
  private menuItems: Map<number, MenuItem> = new Map();
  private tables: Map<number, Table> = new Map();
  private orders: Map<number, Order> = new Map();
  private orderItems: Map<number, OrderItem> = new Map();
  private inventory: Map<number, Inventory> = new Map();
  private promotions: Map<number, Promotion> = new Map();
  
  private currentUserId = 1;
  private currentCategoryId = 1;
  private currentMenuItemId = 1;
  private currentTableId = 1;
  private currentOrderId = 1;
  private currentOrderItemId = 1;
  private currentInventoryId = 1;
  private currentPromotionId = 1;
  private currentOrderNumber = 1;

  constructor() {
    this.initializeData();
    setTimeout(() => this.createSampleOrders(), 100);
  }

  private initializeData() {
    // Initialize sample data
    const categories = [
      { id: 1, name: "Appetizers", displayOrder: 1 },
      { id: 2, name: "Main Course", displayOrder: 2 },
      { id: 3, name: "Beverages", displayOrder: 3 },
      { id: 4, name: "Desserts", displayOrder: 4 },
      { id: 5, name: "Bar", displayOrder: 5 },
    ];
    categories.forEach(cat => {
      this.menuCategories.set(cat.id, cat);
      this.currentCategoryId = Math.max(this.currentCategoryId, cat.id + 1);
    });

    const items = [
      { id: 1, name: "Butter Chicken", description: "Rich creamy curry with tender chicken", price: "380", categoryId: 2, isAvailable: true, imageUrl: null, preparationTime: 25 },
      { id: 2, name: "Biryani", description: "Aromatic basmati rice with spices", price: "420", categoryId: 2, isAvailable: true, imageUrl: null, preparationTime: 30 },
      { id: 3, name: "Naan", description: "Soft Indian bread", price: "60", categoryId: 2, isAvailable: true, imageUrl: null, preparationTime: 10 },
      { id: 4, name: "Lassi", description: "Traditional yogurt drink", price: "80", categoryId: 3, isAvailable: true, imageUrl: null, preparationTime: 5 },
      { id: 5, name: "Fish Curry", description: "Spicy fish curry with coconut", price: "320", categoryId: 2, isAvailable: true, imageUrl: null, preparationTime: 20 },
      { id: 6, name: "Chicken Tikka", description: "Grilled chicken with spices", price: "280", categoryId: 1, isAvailable: true, imageUrl: null, preparationTime: 15 },
      { id: 7, name: "Beer", description: "Chilled beer", price: "150", categoryId: 5, isAvailable: true, imageUrl: null, preparationTime: 2 },
      { id: 8, name: "Gulab Jamun", description: "Sweet milk dumplings", price: "120", categoryId: 4, isAvailable: true, imageUrl: null, preparationTime: 5 },
    ];
    items.forEach(item => {
      this.menuItems.set(item.id, item);
      this.currentMenuItemId = Math.max(this.currentMenuItemId, item.id + 1);
    });

    // Initialize tables
    for (let i = 1; i <= 20; i++) {
      const table = {
        id: i,
        number: i,
        capacity: i <= 10 ? 4 : 6,
        status: i <= 12 ? "occupied" : "available",
        qrCode: `QR_TABLE_${i}`,
      };
      this.tables.set(i, table);
    }
    this.currentTableId = 21;

    // Initialize inventory
    const inventoryItems = [
      { id: 1, itemName: "Chicken", currentStock: "15", minStock: "5", unit: "kg", cost: "200", lastUpdated: new Date() },
      { id: 2, itemName: "Rice", currentStock: "25", minStock: "10", unit: "kg", cost: "80", lastUpdated: new Date() },
      { id: 3, itemName: "Oil", currentStock: "3", minStock: "5", unit: "ltr", cost: "150", lastUpdated: new Date() },
      { id: 4, itemName: "Onions", currentStock: "8", minStock: "5", unit: "kg", cost: "60", lastUpdated: new Date() },
      { id: 5, itemName: "Beer Bottles", currentStock: "20", minStock: "30", unit: "pcs", cost: "100", lastUpdated: new Date() },
    ];
    inventoryItems.forEach(item => {
      this.inventory.set(item.id, item);
      this.currentInventoryId = Math.max(this.currentInventoryId, item.id + 1);
    });
  }

  private async createSampleOrders() {
    // Create sample orders for KOT demonstration
    const sampleOrders = [
      {
        tableId: 3,
        customerName: "John Doe",
        orderType: "dine_in" as const,
        items: [
          { menuItemId: 1, quantity: 2, notes: "Medium spicy" },
          { menuItemId: 3, quantity: 3 },
          { menuItemId: 4, quantity: 1 }
        ],
        notes: "Customer has nut allergy"
      },
      {
        tableId: 7,
        customerName: "Sarah Smith",
        orderType: "dine_in" as const,
        items: [
          { menuItemId: 2, quantity: 1 },
          { menuItemId: 5, quantity: 1, notes: "Less coconut" },
          { menuItemId: 7, quantity: 2 }
        ]
      },
      {
        customerName: "Mike Johnson",
        orderType: "takeaway" as const,
        items: [
          { menuItemId: 6, quantity: 2 },
          { menuItemId: 8, quantity: 1 }
        ]
      }
    ];

    for (const orderData of sampleOrders) {
      await this.createOrderWithItems(orderData);
    }

    // Set one order to preparing status
    const orders = Array.from(this.orders.values());
    if (orders.length > 0) {
      orders[1].status = "preparing";
      orders[1].updatedAt = new Date();
    }
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id, role: insertUser.role || "staff", createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  // Menu Categories
  async getMenuCategories(): Promise<MenuCategory[]> {
    return Array.from(this.menuCategories.values()).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const id = this.currentCategoryId++;
    const newCategory: MenuCategory = { ...category, id, displayOrder: category.displayOrder ?? null };
    this.menuCategories.set(id, newCategory);
    return newCategory;
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(item => item.categoryId === categoryId);
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = this.currentMenuItemId++;
    const newItem: MenuItem = { 
      ...item, 
      id,
      description: item.description ?? null,
      categoryId: item.categoryId ?? null,
      isAvailable: item.isAvailable ?? true,
      imageUrl: item.imageUrl ?? null,
      preparationTime: item.preparationTime ?? null
    };
    this.menuItems.set(id, newItem);
    return newItem;
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const existing = this.menuItems.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...item };
    this.menuItems.set(id, updated);
    return updated;
  }

  // Tables
  async getTables(): Promise<Table[]> {
    return Array.from(this.tables.values()).sort((a, b) => a.number - b.number);
  }

  async getTable(id: number): Promise<Table | undefined> {
    return this.tables.get(id);
  }

  async createTable(table: InsertTable): Promise<Table> {
    const id = this.currentTableId++;
    const newTable: Table = { 
      ...table, 
      id,
      status: table.status || "available",
      qrCode: table.qrCode ?? null
    };
    this.tables.set(id, newTable);
    return newTable;
  }

  async updateTableStatus(id: number, status: string): Promise<Table | undefined> {
    const table = this.tables.get(id);
    if (!table) return undefined;
    const updated = { ...table, status };
    this.tables.set(id, updated);
    return updated;
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getOrder(id: number): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getOrderWithItems(id: number): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] }) | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const items = Array.from(this.orderItems.values())
      .filter(item => item.orderId === id)
      .map(item => {
        const menuItem = this.menuItems.get(item.menuItemId!);
        return { ...item, menuItem: menuItem! };
      })
      .filter(item => item.menuItem);

    return { ...order, items };
  }

  async createOrderWithItems(orderData: CreateOrderWithItems): Promise<Order> {
    const orderId = this.currentOrderId++;
    const orderNumber = `ORD${this.currentOrderNumber.toString().padStart(5, '0')}`;
    this.currentOrderNumber++;

    let subtotal = 0;
    const items: OrderItem[] = [];

    // Calculate totals and create order items
    for (const itemData of orderData.items) {
      const menuItem = this.menuItems.get(itemData.menuItemId);
      if (!menuItem) continue;

      const unitPrice = parseFloat(menuItem.price);
      const total = unitPrice * itemData.quantity;
      subtotal += total;

      const orderItem: OrderItem = {
        id: this.currentOrderItemId++,
        orderId,
        menuItemId: itemData.menuItemId,
        quantity: itemData.quantity,
        unitPrice: unitPrice.toString(),
        total: total.toString(),
        notes: itemData.notes || null,
        status: "pending",
      };

      items.push(orderItem);
      this.orderItems.set(orderItem.id, orderItem);
    }

    const tax = subtotal * 0.05; // 5% tax
    const total = subtotal + tax;

    const order: Order = {
      id: orderId,
      orderNumber,
      tableId: orderData.tableId || null,
      customerName: orderData.customerName || null,
      customerPhone: orderData.customerPhone || null,
      status: "pending",
      orderType: orderData.orderType,
      subtotal: subtotal.toString(),
      tax: tax.toString(),
      total: total.toString(),
      notes: orderData.notes || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.orders.set(orderId, order);

    // Update table status if dine-in
    if (orderData.tableId && orderData.orderType === "dine_in") {
      await this.updateTableStatus(orderData.tableId, "occupied");
    }

    return order;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, status, updatedAt: new Date() };
    this.orders.set(id, updated);
    return updated;
  }

  async getOrdersByTable(tableId: number): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.tableId === tableId);
  }

  async getTodaysOrders(): Promise<Order[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from(this.orders.values()).filter(order => {
      const orderDate = new Date(order.createdAt || 0);
      return orderDate >= today;
    });
  }

  // Order Items
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(item => item.orderId === orderId);
  }

  async updateOrderItemStatus(id: number, status: string): Promise<OrderItem | undefined> {
    const item = this.orderItems.get(id);
    if (!item) return undefined;
    const updated = { ...item, status };
    this.orderItems.set(id, updated);
    return updated;
  }

  // Inventory
  async getInventory(): Promise<Inventory[]> {
    return Array.from(this.inventory.values());
  }

  async getInventoryItem(id: number): Promise<Inventory | undefined> {
    return this.inventory.get(id);
  }

  async createInventoryItem(item: InsertInventory): Promise<Inventory> {
    const id = this.currentInventoryId++;
    const newItem: Inventory = { ...item, id, lastUpdated: new Date() };
    this.inventory.set(id, newItem);
    return newItem;
  }

  async updateInventoryItem(id: number, item: Partial<InsertInventory>): Promise<Inventory | undefined> {
    const existing = this.inventory.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...item, lastUpdated: new Date() };
    this.inventory.set(id, updated);
    return updated;
  }

  async getLowStockItems(): Promise<Inventory[]> {
    return Array.from(this.inventory.values()).filter(
      item => parseFloat(item.currentStock) <= parseFloat(item.minStock)
    );
  }

  // Promotions
  async getPromotions(): Promise<Promotion[]> {
    return Array.from(this.promotions.values());
  }

  async getActivePromotions(): Promise<Promotion[]> {
    const now = new Date();
    return Array.from(this.promotions.values()).filter(
      promo => promo.isActive && new Date(promo.validFrom) <= now && new Date(promo.validUntil) >= now
    );
  }

  async createPromotion(promotion: InsertPromotion): Promise<Promotion> {
    const id = this.currentPromotionId++;
    const newPromotion: Promotion = { 
      ...promotion, 
      id,
      description: promotion.description ?? null,
      qrCode: promotion.qrCode ?? null,
      minOrderValue: promotion.minOrderValue ?? null,
      isActive: promotion.isActive ?? true
    };
    this.promotions.set(id, newPromotion);
    return newPromotion;
  }

  // Analytics
  async getDailySales(date?: Date): Promise<{ total: number; orders: number }> {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const todayOrders = Array.from(this.orders.values()).filter(order => {
      const orderDate = new Date(order.createdAt || 0);
      return orderDate >= targetDate && orderDate < nextDay && order.status !== "cancelled";
    });

    const total = todayOrders.reduce((sum, order) => sum + parseFloat(order.total), 0);
    return { total, orders: todayOrders.length };
  }

  async getTableOccupancy(): Promise<{ occupied: number; total: number }> {
    const tables = await this.getTables();
    const occupied = tables.filter(table => table.status === "occupied").length;
    return { occupied, total: tables.length };
  }
}

import { DatabaseStorage as DbStorage } from "./storage-db";
export const storage = new DbStorage();
