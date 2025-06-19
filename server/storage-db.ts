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
import { eq, and, gte, lt, desc } from "drizzle-orm";
import type { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  private initPromise: Promise<void>;

  constructor() {
    this.initPromise = this.initializeData();
  }

  private async initializeData() {
    try {
      // Check if data already exists
      const existingCategories = await db.select().from(menuCategories).limit(1);
      if (existingCategories.length > 0) return;

      // Initialize categories
      const categories = [
        { name: "Appetizers", description: "Starters and small plates", displayOrder: 1 },
        { name: "Main Course", description: "Main dishes", displayOrder: 2 },
        { name: "Beverages", description: "Drinks and cocktails", displayOrder: 3 },
        { name: "Desserts", description: "Sweet treats", displayOrder: 4 },
      ];

      const insertedCategories = await db.insert(menuCategories).values(categories).returning();

      // Initialize menu items
      const menuItemsData = [
        { name: "Chicken Tikka", description: "Grilled chicken with spices", price: "450", categoryId: insertedCategories[0].id, available: true, preparationTime: 15 },
        { name: "Paneer Butter Masala", description: "Creamy paneer curry", price: "380", categoryId: insertedCategories[1].id, available: true, preparationTime: 12 },
        { name: "Biryani", description: "Aromatic rice dish", price: "420", categoryId: insertedCategories[1].id, available: true, preparationTime: 25 },
        { name: "Naan", description: "Indian bread", price: "80", categoryId: insertedCategories[1].id, available: true, preparationTime: 8 },
        { name: "Fish Curry", description: "Spicy fish in coconut curry", price: "520", categoryId: insertedCategories[1].id, available: true, preparationTime: 18 },
        { name: "Beer", description: "Chilled beer", price: "150", categoryId: insertedCategories[2].id, available: true, preparationTime: 2 },
        { name: "Lassi", description: "Yogurt drink", price: "120", categoryId: insertedCategories[2].id, available: true, preparationTime: 3 },
        { name: "Gulab Jamun", description: "Sweet dumplings", price: "180", categoryId: insertedCategories[3].id, available: true, preparationTime: 5 },
      ];

      await db.insert(menuItems).values(menuItemsData);

      // Initialize tables
      const tablesData = Array.from({ length: 20 }, (_, i) => ({
        number: i + 1,
        capacity: Math.floor(Math.random() * 6) + 2,
        status: i < 12 ? "occupied" : "available",
        qrCode: `table-${i + 1}-qr`
      }));

      await db.insert(tables).values(tablesData);

      // Initialize inventory
      const inventoryData = [
        { itemName: "Rice", currentStock: "50", minStock: "10", unit: "kg", cost: "80" },
        { itemName: "Chicken", currentStock: "25", minStock: "5", unit: "kg", cost: "320" },
        { itemName: "Oil", currentStock: "3", minStock: "5", unit: "ltr", cost: "150" },
        { itemName: "Onions", currentStock: "8", minStock: "5", unit: "kg", cost: "60" },
        { itemName: "Beer Bottles", currentStock: "20", minStock: "30", unit: "pcs", cost: "100" },
      ];

      await db.insert(inventory).values(inventoryData);

      // Create sample orders
      await this.createSampleOrders();
    } catch (error) {
      console.error("Error initializing data:", error);
    }
  }

  private async createSampleOrders() {
    try {
      const allMenuItems = await db.select().from(menuItems);
      const allTables = await db.select().from(tables);

      const sampleOrders = [
        {
          orderNumber: "ORD00001",
          tableId: allTables[2]?.id,
          customerName: "John Doe",
          orderType: "dine_in" as const,
          status: "pending" as const,
          items: [
            { menuItemId: allMenuItems[0]?.id, quantity: 2, notes: "Medium spicy" },
            { menuItemId: allMenuItems[2]?.id, quantity: 1 },
            { menuItemId: allMenuItems[3]?.id, quantity: 2 }
          ],
          notes: "Customer has nut allergy"
        },
        {
          orderNumber: "ORD00002",
          tableId: allTables[6]?.id,
          customerName: "Sarah Smith",
          orderType: "dine_in" as const,
          status: "preparing" as const,
          items: [
            { menuItemId: allMenuItems[1]?.id, quantity: 1 },
            { menuItemId: allMenuItems[4]?.id, quantity: 1, notes: "Less coconut" },
            { menuItemId: allMenuItems[6]?.id, quantity: 2 }
          ]
        },
        {
          orderNumber: "ORD00003",
          customerName: "Mike Johnson",
          orderType: "takeaway" as const,
          status: "ready" as const,
          items: [
            { menuItemId: allMenuItems[5]?.id, quantity: 2 },
            { menuItemId: allMenuItems[7]?.id, quantity: 1 }
          ]
        },
        {
          orderNumber: "ORD00004",
          tableId: allTables[2]?.id,
          customerName: "Emily Davis",
          orderType: "dine_in" as const,
          status: "pending" as const,
          items: [
            { menuItemId: allMenuItems[0]?.id, quantity: 3, notes: "Extra spicy" },
            { menuItemId: allMenuItems[2]?.id, quantity: 1 },
            { menuItemId: allMenuItems[3]?.id, quantity: 2, notes: "Medium rare" }
          ]
        },
        {
          orderNumber: "ORD00005",
          tableId: allTables[4]?.id,
          customerName: "David Wilson",
          orderType: "dine_in" as const,
          status: "preparing" as const,
          items: [
            { menuItemId: allMenuItems[1]?.id, quantity: 2 },
            { menuItemId: allMenuItems[6]?.id, quantity: 1, notes: "No onions" },
            { menuItemId: allMenuItems[4]?.id, quantity: 1 },
            { menuItemId: allMenuItems[8]?.id, quantity: 2, notes: "Extra cheese" }
          ]
        },
        {
          orderNumber: "ORD00006",
          customerName: "Lisa Chen",
          orderType: "delivery" as const,
          status: "pending" as const,
          items: [
            { menuItemId: allMenuItems[7]?.id, quantity: 1 },
            { menuItemId: allMenuItems[5]?.id, quantity: 3, notes: "Less salt" },
            { menuItemId: allMenuItems[9]?.id, quantity: 1 }
          ]
        }
      ];

      for (const orderData of sampleOrders) {
        const { items, ...orderInfo } = orderData;
        const totalAmount = items.reduce((sum, item) => {
          const menuItem = allMenuItems.find(mi => mi.id === item.menuItemId);
          return sum + (parseFloat(menuItem?.price || "0") * item.quantity);
        }, 0);

        const [insertedOrder] = await db.insert(orders).values({
          ...orderInfo,
          subtotal: totalAmount.toString(),
          tax: "0",
          total: totalAmount.toString(),
        }).returning();

        const orderItemsData = items.map(item => {
          const menuItem = allMenuItems.find(mi => mi.id === item.menuItemId);
          const unitPrice = menuItem?.price || "0";
          const itemTotal = (parseFloat(unitPrice) * item.quantity).toString();
          return {
            orderId: insertedOrder.id,
            menuItemId: item.menuItemId!,
            quantity: item.quantity,
            unitPrice: unitPrice,
            total: itemTotal,
            notes: (item as any).notes || null,
            status: "pending" as const
          };
        });

        await db.insert(orderItems).values(orderItemsData);
      }
    } catch (error) {
      console.error("Error creating sample orders:", error);
    }
  }

  private async ensureInitialized(): Promise<void> {
    await this.initPromise;
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    await this.ensureInitialized();
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Menu Categories
  async getMenuCategories(): Promise<MenuCategory[]> {
    return await db.select().from(menuCategories).orderBy(menuCategories.displayOrder);
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const [newCategory] = await db.insert(menuCategories).values(category).returning();
    return newCategory;
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems);
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return await db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item || undefined;
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values(item).returning();
    return newItem;
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const [updatedItem] = await db.update(menuItems).set(item).where(eq(menuItems.id, id)).returning();
    return updatedItem || undefined;
  }

  // Tables
  async getTables(): Promise<Table[]> {
    return await db.select().from(tables).orderBy(tables.number);
  }

  async getTable(id: number): Promise<Table | undefined> {
    const [table] = await db.select().from(tables).where(eq(tables.id, id));
    return table || undefined;
  }

  async createTable(table: InsertTable): Promise<Table> {
    const [newTable] = await db.insert(tables).values(table).returning();
    return newTable;
  }

  async updateTableStatus(id: number, status: string): Promise<Table | undefined> {
    const [updatedTable] = await db.update(tables).set({ status }).where(eq(tables.id, id)).returning();
    return updatedTable || undefined;
  }

  // Orders
  async getOrders(): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] })[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    
    // Get items for each order with menu item details
    const ordersWithItems = await Promise.all(
      allOrders.map(async (order) => {
        const items = await db
          .select({
            id: orderItems.id,
            orderId: orderItems.orderId,
            menuItemId: orderItems.menuItemId,
            quantity: orderItems.quantity,
            unitPrice: orderItems.unitPrice,
            total: orderItems.total,
            notes: orderItems.notes,
            status: orderItems.status,
            menuItem: menuItems
          })
          .from(orderItems)
          .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
          .where(eq(orderItems.orderId, order.id));

        return { ...order, items } as Order & { items: (OrderItem & { menuItem: MenuItem })[] };
      })
    );

    return ordersWithItems;
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getOrderWithItems(id: number): Promise<(Order & { items: (OrderItem & { menuItem: MenuItem })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const items = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        menuItemId: orderItems.menuItemId,
        quantity: orderItems.quantity,
        unitPrice: orderItems.unitPrice,
        total: orderItems.total,
        notes: orderItems.notes,
        status: orderItems.status,
        menuItem: menuItems
      })
      .from(orderItems)
      .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
      .where(eq(orderItems.orderId, id));

    return { ...order, items } as Order & { items: (OrderItem & { menuItem: MenuItem })[] };
  }

  async createOrderWithItems(orderData: CreateOrderWithItems): Promise<Order> {
    const orderNumber = `ORD${Date.now().toString().slice(-5)}`;

    // Calculate totals from items if not provided
    const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.18; // 18% tax
    const total = subtotal + tax;

    const [order] = await db.insert(orders).values({
      orderNumber,
      tableId: orderData.tableId,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      orderType: orderData.orderType,
      subtotal: orderData.subtotal || subtotal.toString(),
      tax: orderData.tax || tax.toString(),
      total: orderData.total || total.toString(),
      status: "pending",
      notes: orderData.notes
    }).returning();

    const orderItemsData = orderData.items.map(item => ({
      orderId: order.id,
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      unitPrice: item.price.toString(),
      total: (item.quantity * item.price).toString(),
      notes: item.notes || null,
      status: "pending" as const
    }));

    await db.insert(orderItems).values(orderItemsData);
    return order;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const [updatedOrder] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updatedOrder || undefined;
  }

  async getOrdersByTable(tableId: number): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.tableId, tableId));
  }

  async getTodaysOrders(): Promise<Order[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await db.select().from(orders).where(and(
      gte(orders.createdAt, today),
      lt(orders.createdAt, tomorrow)
    ));
  }

  // Order Items
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async updateOrderItemStatus(id: number, status: string): Promise<OrderItem | undefined> {
    const [updatedItem] = await db.update(orderItems).set({ status }).where(eq(orderItems.id, id)).returning();
    return updatedItem || undefined;
  }

  // Inventory
  async getInventory(): Promise<Inventory[]> {
    return await db.select().from(inventory);
  }

  async getInventoryItem(id: number): Promise<Inventory | undefined> {
    const [item] = await db.select().from(inventory).where(eq(inventory.id, id));
    return item || undefined;
  }

  async createInventoryItem(item: InsertInventory): Promise<Inventory> {
    const [newItem] = await db.insert(inventory).values(item).returning();
    return newItem;
  }

  async updateInventoryItem(id: number, item: Partial<InsertInventory>): Promise<Inventory | undefined> {
    const [updatedItem] = await db.update(inventory).set({ ...item, lastUpdated: new Date() }).where(eq(inventory.id, id)).returning();
    return updatedItem || undefined;
  }

  async getLowStockItems(): Promise<Inventory[]> {
    return await db.select().from(inventory).where(
      // Using string comparison since stock values are stored as strings
      eq(inventory.currentStock, inventory.minStock) // This is a simplified check
    );
  }

  // Promotions
  async getPromotions(): Promise<Promotion[]> {
    return await db.select().from(promotions);
  }

  async getActivePromotions(): Promise<Promotion[]> {
    const now = new Date();
    return await db.select().from(promotions).where(and(
      gte(promotions.validUntil, now),
      eq(promotions.isActive, true)
    ));
  }

  async createPromotion(promotion: InsertPromotion): Promise<Promotion> {
    const [newPromotion] = await db.insert(promotions).values(promotion).returning();
    return newPromotion;
  }

  async updatePromotion(id: number, promotion: Partial<InsertPromotion>): Promise<Promotion | undefined> {
    const [updatedPromotion] = await db.update(promotions).set(promotion).where(eq(promotions.id, id)).returning();
    return updatedPromotion || undefined;
  }

  async deletePromotion(id: number): Promise<boolean> {
    const result = await db.delete(promotions).where(eq(promotions.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Analytics
  async getDailySales(date?: Date): Promise<{ total: number; orders: number }> {
    const targetDate = date || new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const todaysOrders = await db.select().from(orders).where(and(
      gte(orders.createdAt, targetDate),
      lt(orders.createdAt, nextDay)
    ));

    const total = todaysOrders.reduce((sum, order) => sum + parseFloat(order.total || "0"), 0);
    return { total, orders: todaysOrders.length };
  }

  async getTableOccupancy(): Promise<{ occupied: number; total: number }> {
    const allTables = await db.select().from(tables);
    const occupied = allTables.filter(table => table.status === "occupied").length;
    return { occupied, total: allTables.length };
  }
}