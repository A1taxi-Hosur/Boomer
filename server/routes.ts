import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { sql } from "drizzle-orm";
import { reservations } from "@shared/schema";
import {
  insertMenuCategorySchema,
  insertMenuItemSchema,
  insertTableSchema,
  createOrderWithItemsSchema,
  updateOrderStatusSchema,
  updateTableStatusSchema,
  insertInventorySchema,
  insertPromotionSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Menu Categories
  app.get("/api/menu-categories", async (req, res) => {
    try {
      const categories = await storage.getMenuCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu categories" });
    }
  });

  app.post("/api/menu-categories", async (req, res) => {
    try {
      const categoryData = insertMenuCategorySchema.parse(req.body);
      const category = await storage.createMenuCategory(categoryData);
      res.json(category);
    } catch (error) {
      res.status(400).json({ message: "Invalid category data" });
    }
  });

  // Menu Items
  app.get("/api/menu-items", async (req, res) => {
    try {
      const { categoryId } = req.query;
      if (categoryId) {
        const items = await storage.getMenuItemsByCategory(Number(categoryId));
        res.json(items);
      } else {
        const items = await storage.getMenuItems();
        res.json(items);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu items" });
    }
  });

  app.get("/api/menu-items/:id", async (req, res) => {
    try {
      const item = await storage.getMenuItem(Number(req.params.id));
      if (!item) {
        return res.status(404).json({ message: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to get menu item" });
    }
  });

  app.post("/api/menu-items", async (req, res) => {
    try {
      const itemData = insertMenuItemSchema.parse(req.body);
      const item = await storage.createMenuItem(itemData);
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: "Invalid menu item data" });
    }
  });

  app.patch("/api/menu-items/:id", async (req, res) => {
    try {
      const updates = req.body;
      const item = await storage.updateMenuItem(Number(req.params.id), updates);
      if (!item) {
        return res.status(404).json({ message: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to update menu item" });
    }
  });

  // Tables
  app.get("/api/tables", async (req, res) => {
    try {
      const tables = await storage.getTables();
      res.json(tables);
    } catch (error) {
      res.status(500).json({ message: "Failed to get tables" });
    }
  });

  app.get("/api/tables/:id", async (req, res) => {
    try {
      const table = await storage.getTable(Number(req.params.id));
      if (!table) {
        return res.status(404).json({ message: "Table not found" });
      }
      res.json(table);
    } catch (error) {
      res.status(500).json({ message: "Failed to get table" });
    }
  });

  app.post("/api/tables", async (req, res) => {
    try {
      const tableData = insertTableSchema.parse(req.body);
      const table = await storage.createTable(tableData);
      res.json(table);
    } catch (error) {
      res.status(400).json({ message: "Invalid table data" });
    }
  });

  app.patch("/api/tables/:id/status", async (req, res) => {
    try {
      const { status } = updateTableStatusSchema.parse(req.body);
      const table = await storage.updateTableStatus(Number(req.params.id), status);
      if (!table) {
        return res.status(404).json({ message: "Table not found" });
      }
      res.json(table);
    } catch (error) {
      res.status(400).json({ message: "Invalid status update" });
    }
  });

  // Get table orders with items for billing
  app.get("/api/tables/:id/orders", async (req, res) => {
    try {
      const tableId = Number(req.params.id);
      const orders = await storage.getOrdersByTable(tableId);
      
      // Get order items with menu item details for each order
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const items = await storage.getOrderItems(order.id);
          const itemsWithMenuItems = await Promise.all(
            items.map(async (item) => {
              const menuItem = await storage.getMenuItem(item.menuItemId!);
              return { ...item, menuItem };
            })
          );
          return { ...order, items: itemsWithMenuItems };
        })
      );
      
      res.json(ordersWithItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to get table orders" });
    }
  });

  // Orders
  app.get("/api/orders", async (req, res) => {
    try {
      const { tableId } = req.query;
      if (tableId) {
        const orders = await storage.getOrdersByTable(Number(tableId));
        res.json(orders);
      } else {
        const orders = await storage.getOrders();
        res.json(orders);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrderWithItems(Number(req.params.id));
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to get order" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = createOrderWithItemsSchema.parse(req.body);
      const order = await storage.createOrderWithItems(orderData);
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid order data" });
    }
  });

  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { status } = updateOrderStatusSchema.parse(req.body);
      const order = await storage.updateOrderStatus(Number(req.params.id), status);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(400).json({ message: "Invalid status update" });
    }
  });

  app.patch("/api/order-items/:id/status", async (req, res) => {
    try {
      const { status } = updateOrderStatusSchema.parse(req.body);
      const item = await storage.updateOrderItemStatus(Number(req.params.id), status);
      if (!item) {
        return res.status(404).json({ message: "Order item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: "Invalid status update" });
    }
  });

  // Inventory
  app.get("/api/inventory", async (req, res) => {
    try {
      const inventory = await storage.getInventory();
      res.json(inventory);
    } catch (error) {
      res.status(500).json({ message: "Failed to get inventory" });
    }
  });

  app.get("/api/inventory/low-stock", async (req, res) => {
    try {
      const lowStock = await storage.getLowStockItems();
      res.json(lowStock);
    } catch (error) {
      res.status(500).json({ message: "Failed to get low stock items" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const itemData = insertInventorySchema.parse(req.body);
      const item = await storage.createInventoryItem(itemData);
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: "Invalid inventory item data" });
    }
  });

  app.patch("/api/inventory/:id", async (req, res) => {
    try {
      const updates = req.body;
      const item = await storage.updateInventoryItem(Number(req.params.id), updates);
      if (!item) {
        return res.status(404).json({ message: "Inventory item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to update inventory item" });
    }
  });

  // Promotions
  app.get("/api/promotions", async (req, res) => {
    try {
      const { active } = req.query;
      if (active === "true") {
        const promotions = await storage.getActivePromotions();
        res.json(promotions);
      } else {
        const promotions = await storage.getPromotions();
        res.json(promotions);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get promotions" });
    }
  });

  app.post("/api/promotions", async (req, res) => {
    try {
      const promotionData = insertPromotionSchema.parse(req.body);
      const promotion = await storage.createPromotion(promotionData);
      res.json(promotion);
    } catch (error) {
      res.status(400).json({ message: "Invalid promotion data" });
    }
  });

  app.patch("/api/promotions/:id", async (req, res) => {
    try {
      const updates = req.body;
      const promotion = await storage.updatePromotion(Number(req.params.id), updates);
      if (!promotion) {
        return res.status(404).json({ message: "Promotion not found" });
      }
      res.json(promotion);
    } catch (error) {
      res.status(500).json({ message: "Failed to update promotion" });
    }
  });

  app.delete("/api/promotions/:id", async (req, res) => {
    try {
      const success = await storage.deletePromotion(Number(req.params.id));
      if (!success) {
        return res.status(404).json({ message: "Promotion not found" });
      }
      res.json({ message: "Promotion deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete promotion" });
    }
  });

  // Billing
  app.post("/api/billing/process", async (req, res) => {
    try {
      const billData = req.body;
      
      // Mark all orders as completed/paid
      for (const order of billData.orders) {
        await storage.updateOrderStatus(order.id, 'delivered');
      }
      
      // Update table status to available after payment
      await storage.updateTableStatus(billData.tableId, 'available');
      
      // Create a bill record (you could extend this to store bill details)
      const billRecord = {
        id: Date.now(), // Simple ID generation
        tableId: billData.tableId,
        subtotal: billData.subtotal,
        tax: billData.tax,
        discount: billData.discount,
        total: billData.total,
        paymentMethod: billData.paymentMethod,
        customerName: billData.customerName,
        customerPhone: billData.customerPhone,
        notes: billData.notes,
        processedAt: new Date().toISOString(),
      };
      
      res.json({ success: true, bill: billRecord });
    } catch (error) {
      res.status(500).json({ message: "Failed to process bill" });
    }
  });

  // Analytics
  app.get("/api/analytics/daily-sales", async (req, res) => {
    try {
      const { date } = req.query;
      const targetDate = date ? new Date(date as string) : undefined;
      const sales = await storage.getDailySales(targetDate);
      res.json(sales);
    } catch (error) {
      res.status(500).json({ message: "Failed to get daily sales" });
    }
  });

  app.get("/api/analytics/table-occupancy", async (req, res) => {
    try {
      const occupancy = await storage.getTableOccupancy();
      res.json(occupancy);
    } catch (error) {
      res.status(500).json({ message: "Failed to get table occupancy" });
    }
  });

  // Shifts endpoints
  app.get("/api/shifts", async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT * FROM shifts 
        ORDER BY shift_date ASC, start_time ASC
      `);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ message: "Failed to get shifts" });
    }
  });

  app.get("/api/shifts/today", async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT * FROM shifts 
        WHERE shift_date = CURRENT_DATE
        ORDER BY start_time ASC
      `);
      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ message: "Failed to get today's shifts" });
    }
  });

  app.get("/api/reservations", async (req, res) => {
    try {
      const result = await db.select().from(reservations).orderBy(reservations.reservationDate, reservations.reservationTime);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to get reservations" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
