import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Wine, Package, TrendingUp, AlertTriangle, Clock, ChefHat, BookOpen, BarChart3, Users, DollarSign, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Inventory, InsertInventory } from "shared/schema";

interface DrinkSale {
  id: number;
  drinkName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customerName?: string;
  tableNumber?: number;
  servedBy: string;
  timestamp: string;
  paymentMethod: 'cash' | 'card' | 'upi';
  notes?: string;
}

interface StockMovement {
  id: number;
  itemId: number;
  itemName: string;
  movementType: 'sale' | 'waste' | 'restock' | 'adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  timestamp: string;
  performedBy: string;
}

interface CocktailRecipe {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  alcoholContent: number;
  ingredients: {
    inventoryId: number;
    itemName: string;
    quantity: number;
    unit: string;
    type: 'spirit' | 'mixer' | 'garnish' | 'other';
  }[];
  preparationSteps: string[];
  glassType: string;
  garnish: string;
  difficulty: 'easy' | 'medium' | 'hard';
  preparationTime: number;
}

interface BarOrder {
  id: number;
  orderNumber: string;
  cocktails: {
    recipeId: number;
    name: string;
    quantity: number;
    price: number;
    customizations?: string[];
  }[];
  status: 'pending' | 'preparing' | 'ready' | 'served';
  totalAmount: number;
  bartender?: string;
  orderTime: string;
  tableNumber?: number;
  customerNotes?: string;
}

export default function BarManagement() {
  const [selectedTab, setSelectedTab] = useState("cocktails");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRecipe, setSelectedRecipe] = useState<CocktailRecipe | null>(null);
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [isServingModalOpen, setIsServingModalOpen] = useState(false);
  
  const [cocktailForm, setCocktailForm] = useState({
    recipeId: "",
    quantity: "1",
    customerName: "",
    tableNumber: "",
    paymentMethod: "cash" as 'cash' | 'card' | 'upi',
    customizations: [] as string[],
    notes: ""
  });

  const [stockForm, setStockForm] = useState({
    itemId: "",
    movementType: "adjustment" as 'waste' | 'restock' | 'adjustment',
    quantity: "",
    reason: ""
  });

  // Cocktail recipes with inventory ingredient mapping
  const cocktailRecipes: CocktailRecipe[] = [
    {
      id: 1,
      name: "Classic Mojito",
      description: "Refreshing rum cocktail with mint and lime",
      category: "rum",
      price: 350,
      alcoholContent: 12,
      ingredients: [
        { inventoryId: 11, itemName: "White Rum", quantity: 60, unit: "ml", type: "spirit" },
        { inventoryId: 12, itemName: "Fresh Lime Juice", quantity: 30, unit: "ml", type: "mixer" },
        { inventoryId: 13, itemName: "Sugar Syrup", quantity: 20, unit: "ml", type: "mixer" },
        { inventoryId: 14, itemName: "Fresh Mint", quantity: 10, unit: "leaves", type: "garnish" },
        { inventoryId: 15, itemName: "Soda Water", quantity: 100, unit: "ml", type: "mixer" }
      ],
      preparationSteps: [
        "Muddle mint leaves with lime juice and sugar syrup",
        "Add white rum and stir",
        "Fill with ice and top with soda water",
        "Garnish with mint sprig and lime wheel"
      ],
      glassType: "Highball",
      garnish: "Mint sprig, lime wheel",
      difficulty: "easy",
      preparationTime: 3
    },
    {
      id: 2,
      name: "Old Fashioned",
      description: "Classic whiskey cocktail with bitters and sugar",
      category: "whiskey",
      price: 450,
      alcoholContent: 25,
      ingredients: [
        { inventoryId: 16, itemName: "Bourbon Whiskey", quantity: 60, unit: "ml", type: "spirit" },
        { inventoryId: 17, itemName: "Simple Syrup", quantity: 10, unit: "ml", type: "mixer" },
        { inventoryId: 18, itemName: "Angostura Bitters", quantity: 3, unit: "dashes", type: "other" },
        { inventoryId: 19, itemName: "Orange Peel", quantity: 1, unit: "piece", type: "garnish" }
      ],
      preparationSteps: [
        "Add simple syrup and bitters to glass",
        "Add bourbon and stir with ice",
        "Strain over large ice cube",
        "Express orange peel oils and garnish"
      ],
      glassType: "Rocks",
      garnish: "Orange peel",
      difficulty: "medium",
      preparationTime: 4
    },
    {
      id: 3,
      name: "Cosmopolitan",
      description: "Elegant vodka cocktail with cranberry and lime",
      category: "vodka",
      price: 400,
      alcoholContent: 18,
      ingredients: [
        { inventoryId: 20, itemName: "Vodka", quantity: 45, unit: "ml", type: "spirit" },
        { inventoryId: 21, itemName: "Triple Sec", quantity: 15, unit: "ml", type: "spirit" },
        { inventoryId: 22, itemName: "Cranberry Juice", quantity: 30, unit: "ml", type: "mixer" },
        { inventoryId: 12, itemName: "Fresh Lime Juice", quantity: 15, unit: "ml", type: "mixer" }
      ],
      preparationSteps: [
        "Add all ingredients to shaker with ice",
        "Shake vigorously for 15 seconds",
        "Strain into chilled martini glass",
        "Garnish with lime wheel"
      ],
      glassType: "Martini",
      garnish: "Lime wheel",
      difficulty: "easy",
      preparationTime: 2
    },
    {
      id: 4,
      name: "Whiskey Sour",
      description: "Balanced whiskey cocktail with lemon and egg white",
      category: "whiskey",
      price: 380,
      alcoholContent: 20,
      ingredients: [
        { inventoryId: 16, itemName: "Bourbon Whiskey", quantity: 60, unit: "ml", type: "spirit" },
        { inventoryId: 23, itemName: "Fresh Lemon Juice", quantity: 30, unit: "ml", type: "mixer" },
        { inventoryId: 13, itemName: "Sugar Syrup", quantity: 20, unit: "ml", type: "mixer" },
        { inventoryId: 24, itemName: "Egg White", quantity: 1, unit: "piece", type: "other" }
      ],
      preparationSteps: [
        "Dry shake all ingredients without ice",
        "Add ice and shake again vigorously",
        "Strain into coupe glass",
        "Garnish with lemon wheel and cherry"
      ],
      glassType: "Coupe",
      garnish: "Lemon wheel, maraschino cherry",
      difficulty: "medium",
      preparationTime: 5
    }
  ];

  // Current day's drink sales data
  const drinkSales: DrinkSale[] = [
    {
      id: 1,
      drinkName: "Whiskey (Peg)",
      category: "spirits",
      quantity: 2,
      unitPrice: 150,
      totalPrice: 300,
      customerName: "John Smith",
      tableNumber: 5,
      servedBy: "Sarah",
      timestamp: "2025-06-18T15:30:00Z",
      paymentMethod: "card",
      notes: "Double peg requested"
    },
    {
      id: 2,
      drinkName: "Beer Bottle",
      category: "beer",
      quantity: 4,
      unitPrice: 120,
      totalPrice: 480,
      tableNumber: 12,
      servedBy: "Mike",
      timestamp: "2025-06-18T16:15:00Z",
      paymentMethod: "cash"
    },
    {
      id: 3,
      drinkName: "Wine Glass",
      category: "wine",
      quantity: 1,
      unitPrice: 200,
      totalPrice: 200,
      customerName: "Emma Davis",
      tableNumber: 8,
      servedBy: "Sarah",
      timestamp: "2025-06-18T17:00:00Z",
      paymentMethod: "upi"
    }
  ];

  // Stock movement history
  const stockMovements: StockMovement[] = [
    {
      id: 1,
      itemId: 5,
      itemName: "Beer Bottles",
      movementType: "sale",
      quantity: -4,
      previousStock: 24,
      newStock: 20,
      reason: "Served to Table 12",
      timestamp: "2025-06-18T16:15:00Z",
      performedBy: "Mike"
    },
    {
      id: 2,
      itemId: 7,
      itemName: "Whiskey Bottle",
      movementType: "sale",
      quantity: -0.12,
      previousStock: 0.75,
      newStock: 0.63,
      reason: "2 pegs served to Table 5",
      timestamp: "2025-06-18T15:30:00Z",
      performedBy: "Sarah"
    },
    {
      id: 3,
      itemId: 8,
      itemName: "Wine Bottle",
      movementType: "sale",
      quantity: -0.15,
      previousStock: 2.5,
      newStock: 2.35,
      reason: "1 glass served to Table 8",
      timestamp: "2025-06-18T17:00:00Z",
      performedBy: "Sarah"
    }
  ];

  // Popular drinks menu for quick serving
  const popularDrinks = [
    { id: 1, name: "Beer Bottle", price: 120, category: "beer" },
    { id: 2, name: "Whiskey Peg", price: 150, category: "spirits" },
    { id: 3, name: "Wine Glass", price: 200, category: "wine" },
    { id: 4, name: "Vodka Shot", price: 100, category: "spirits" },
    { id: 5, name: "Rum & Coke", price: 180, category: "mixed" },
    { id: 6, name: "Gin & Tonic", price: 170, category: "mixed" }
  ];

  // Active bar orders
  const barOrders: BarOrder[] = [
    {
      id: 1,
      orderNumber: "BAR001",
      drinks: [
        { drinkId: 2, name: "Whiskey Peg", quantity: 2, price: 150 },
        { drinkId: 1, name: "Beer Bottle", quantity: 1, price: 120 }
      ],
      status: "preparing",
      totalAmount: 420,
      bartender: "Sarah",
      orderTime: "2025-06-18T15:30:00Z",
      tableNumber: 5,
      customerNotes: "Anniversary celebration"
    },
    {
      id: 2,
      orderNumber: "BAR002",
      drinks: [
        { drinkId: 3, name: "Wine Glass", quantity: 1, price: 200 }
      ],
      status: "pending",
      totalAmount: 200,
      orderTime: "2025-06-18T15:35:00Z",
      tableNumber: 12
    }
  ];

  // Fetch bar inventory
  const { data: barItems = [], isLoading } = useQuery({
    queryKey: ['/api/inventory'],
    select: (data: Inventory[]) => data.filter(item => 
      ['wine', 'beer', 'spirits', 'bottles', 'ml', 'ltr'].includes(item.unit?.toLowerCase() || '')
    )
  });

  const categories = [
    { value: "all", label: "All Drinks" },
    { value: "wine", label: "Wine" },
    { value: "beer", label: "Beer" },
    { value: "spirits", label: "Spirits" },
    { value: "mixed", label: "Mixed Drinks" },
    { value: "non-alcoholic", label: "Non-Alcoholic" }
  ];

  const barStats = {
    totalDrinks: barItems.length,
    lowStock: barItems.filter(item => parseFloat(item.currentStock) <= parseFloat(item.minStock)).length,
    outOfStock: barItems.filter(item => parseFloat(item.currentStock) === 0).length,
    totalValue: barItems.reduce((sum, item) => sum + (parseFloat(item.cost) * parseFloat(item.currentStock)), 0),
    todaySales: drinkSales.reduce((sum, sale) => sum + sale.totalPrice, 0),
    salesCount: drinkSales.length,
    pendingOrders: barOrders.filter(o => o.status === 'pending').length,
    preparingOrders: barOrders.filter(o => o.status === 'preparing').length
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'destructive';
      case 'preparing': return 'default';
      case 'ready': return 'secondary';
      case 'served': return 'outline';
      default: return 'outline';
    }
  };

  const getMovementTypeColor = (type: string) => {
    switch (type) {
      case 'sale': return 'default';
      case 'waste': return 'destructive';
      case 'restock': return 'secondary';
      case 'adjustment': return 'outline';
      default: return 'outline';
    }
  };

  const handleServeCustomer = () => {
    // Simulate serving a customer and updating inventory
    console.log("Serving customer with:", serveForm);
    // Reset form
    setServeForm({
      drinkId: "",
      quantity: "1",
      customerName: "",
      tableNumber: "",
      paymentMethod: "cash",
      notes: ""
    });
  };

  const handleStockMovement = () => {
    // Simulate stock movement
    console.log("Recording stock movement:", stockForm);
    // Reset form
    setStockForm({
      itemId: "",
      movementType: "adjustment",
      quantity: "",
      reason: ""
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bar Management</h1>
          <p className="text-gray-500">Complete bar operations: serving, inventory tracking, and sales management</p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4" />
                Stock Movement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Record Stock Movement</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="stockItem">Select Item</Label>
                  <Select value={stockForm.itemId} onValueChange={(value) => setStockForm({ ...stockForm, itemId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select item" />
                    </SelectTrigger>
                    <SelectContent>
                      {barItems.map((item) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          {item.itemName} (Current: {item.currentStock} {item.unit})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="movementType">Movement Type</Label>
                  <Select value={stockForm.movementType} onValueChange={(value) => setStockForm({ ...stockForm, movementType: value as any })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="restock">Restock</SelectItem>
                      <SelectItem value="waste">Waste/Spoilage</SelectItem>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={stockForm.quantity}
                    onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
                    placeholder="Enter quantity"
                  />
                </div>
                <div>
                  <Label htmlFor="reason">Reason</Label>
                  <Textarea
                    id="reason"
                    value={stockForm.reason}
                    onChange={(e) => setStockForm({ ...stockForm, reason: e.target.value })}
                    placeholder="Reason for stock movement..."
                    rows={2}
                  />
                </div>
              </div>
              <Button onClick={handleStockMovement} className="w-full mt-4">
                Record Movement
              </Button>
            </DialogContent>
          </Dialog>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Drink
          </Button>
        </div>
      </div>

      {/* Enhanced Bar Stats */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Wine className="h-6 w-6 text-purple-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Total Items</p>
                <p className="text-xl font-bold">{barStats.totalDrinks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <DollarSign className="h-6 w-6 text-green-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Today's Sales</p>
                <p className="text-xl font-bold">₹{barStats.todaySales}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="h-6 w-6 text-blue-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Customers Served</p>
                <p className="text-xl font-bold">{barStats.salesCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-6 w-6 text-orange-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Pending Orders</p>
                <p className="text-xl font-bold">{barStats.pendingOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Low Stock</p>
                <p className="text-xl font-bold">{barStats.lowStock}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <TrendingUp className="h-6 w-6 text-purple-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Inventory Value</p>
                <p className="text-xl font-bold">₹{barStats.totalValue.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bar Management Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="serving">Customer Serving</TabsTrigger>
          <TabsTrigger value="orders">Active Orders</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="movements">Stock Movements</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="serving" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Serve Panel */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Serve Customer</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customerName">Customer Name</Label>
                    <Input
                      id="customerName"
                      value={serveForm.customerName}
                      onChange={(e) => setServeForm({ ...serveForm, customerName: e.target.value })}
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tableNumber">Table Number</Label>
                    <Input
                      id="tableNumber"
                      value={serveForm.tableNumber}
                      onChange={(e) => setServeForm({ ...serveForm, tableNumber: e.target.value })}
                      placeholder="Table #"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="drink">Select Drink</Label>
                  <Select value={serveForm.drinkId} onValueChange={(value) => setServeForm({ ...serveForm, drinkId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select drink" />
                    </SelectTrigger>
                    <SelectContent>
                      {popularDrinks.map((drink) => (
                        <SelectItem key={drink.id} value={drink.id.toString()}>
                          {drink.name} - ₹{drink.price}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={serveForm.quantity}
                      onChange={(e) => setServeForm({ ...serveForm, quantity: e.target.value })}
                      min="1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Select value={serveForm.paymentMethod} onValueChange={(value) => setServeForm({ ...serveForm, paymentMethod: value as any })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="upi">UPI</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={serveForm.notes}
                    onChange={(e) => setServeForm({ ...serveForm, notes: e.target.value })}
                    placeholder="Any special instructions..."
                    rows={2}
                  />
                </div>
                <Button onClick={handleServeCustomer} className="w-full" size="lg">
                  Serve Customer & Update Stock
                </Button>
              </CardContent>
            </Card>

            {/* Today's Sales */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {drinkSales.map((sale) => (
                    <div key={sale.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{sale.drinkName}</p>
                        <p className="text-sm text-gray-600">
                          {sale.quantity}x • Table {sale.tableNumber} • {sale.servedBy}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(sale.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{sale.totalPrice}</p>
                        <Badge variant="outline" className="text-xs">
                          {sale.paymentMethod.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Bar Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {barOrders.map((order) => (
                  <Card key={order.id} className="border-2">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold">{order.orderNumber}</h3>
                          <p className="text-sm text-gray-600">
                            Table {order.tableNumber} • {new Date(order.orderTime).toLocaleTimeString()}
                          </p>
                          {order.bartender && (
                            <p className="text-sm text-gray-600">Bartender: {order.bartender}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <Badge variant={getOrderStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                          <p className="text-lg font-bold mt-1">₹{order.totalAmount}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {order.drinks.map((drink, index) => (
                          <div key={index} className="flex justify-between items-center">
                            <span className="font-medium">{drink.quantity}x {drink.name}</span>
                            <span>₹{drink.price * drink.quantity}</span>
                          </div>
                        ))}
                      </div>
                      
                      {order.customerNotes && (
                        <div className="mt-3 p-2 bg-gray-100 rounded">
                          <p className="text-sm"><strong>Notes:</strong> {order.customerNotes}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-end gap-2 mt-4">
                        <Button variant="outline" size="sm">
                          Mark Ready
                        </Button>
                        <Button size="sm">
                          Complete Order
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Bar Inventory</CardTitle>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Current Stock</TableHead>
                      <TableHead>Min Stock</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {barItems.map((item) => {
                      const isLowStock = parseFloat(item.currentStock) <= parseFloat(item.minStock);
                      const isOutOfStock = parseFloat(item.currentStock) === 0;
                      
                      return (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.itemName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.unit}</Badge>
                          </TableCell>
                          <TableCell>{item.currentStock}</TableCell>
                          <TableCell>{item.minStock}</TableCell>
                          <TableCell>₹{parseFloat(item.cost).toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={isOutOfStock ? "destructive" : isLowStock ? "secondary" : "default"}
                            >
                              {isOutOfStock ? "Out of Stock" : isLowStock ? "Low Stock" : "In Stock"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">
                              Update Stock
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Stock Movement History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Stock Change</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Performed By</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockMovements.map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell className="font-medium">{movement.itemName}</TableCell>
                      <TableCell>
                        <Badge variant={getMovementTypeColor(movement.movementType)}>
                          {movement.movementType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={movement.quantity < 0 ? "text-red-600" : "text-green-600"}>
                          {movement.quantity > 0 ? "+" : ""}{movement.quantity}
                        </span>
                      </TableCell>
                      <TableCell>
                        {movement.previousStock} → {movement.newStock}
                      </TableCell>
                      <TableCell>{movement.reason}</TableCell>
                      <TableCell>{movement.performedBy}</TableCell>
                      <TableCell>{new Date(movement.timestamp).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Popular Drinks Today</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {popularDrinks.slice(0, 5).map((drink) => (
                    <div key={drink.id} className="flex justify-between items-center">
                      <span className="font-medium">{drink.name}</span>
                      <div className="text-right">
                        <Badge variant="outline">₹{drink.price}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Bar Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Sales Today</span>
                    <span className="font-semibold">₹{barStats.todaySales}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customers Served</span>
                    <span className="font-semibold">{barStats.salesCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Order Value</span>
                    <span className="font-semibold">₹{barStats.salesCount > 0 ? (barStats.todaySales / barStats.salesCount).toFixed(0) : 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Inventory Turnover</span>
                    <span className="font-semibold">8.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Stock Efficiency</span>
                    <span className="font-semibold">92%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}