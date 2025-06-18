import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Wine, Package, TrendingUp, AlertTriangle, Clock, ChefHat, BookOpen, BarChart3, Thermometer, Droplets } from "lucide-react";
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

interface BarOrder {
  id: number;
  orderNumber: string;
  cocktails: {
    cocktailId: number;
    name: string;
    quantity: number;
    customizations: string[];
  }[];
  status: 'pending' | 'preparing' | 'ready' | 'served';
  prepTime: number;
  bartender?: string;
  orderTime: string;
  tableNumber?: number;
  customerNotes?: string;
}

export default function BarManagement() {
  const [selectedTab, setSelectedTab] = useState("serving");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [serveForm, setServeForm] = useState({
    drinkId: "",
    quantity: "",
    customerName: "",
    tableNumber: "",
    paymentMethod: "cash" as 'cash' | 'card' | 'upi',
    notes: ""
  });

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

  // Mock bar orders data
  const barOrders: BarOrder[] = [
    {
      id: 1,
      orderNumber: "BAR001",
      cocktails: [
        { cocktailId: 1, name: "Classic Martini", quantity: 2, customizations: ["Extra dry", "No garnish"] },
        { cocktailId: 2, name: "Mojito", quantity: 1, customizations: ["Extra mint"] }
      ],
      status: "preparing",
      prepTime: 8,
      bartender: "Sarah",
      orderTime: "2025-06-18T15:30:00Z",
      tableNumber: 5,
      customerNotes: "Anniversary celebration"
    },
    {
      id: 2,
      orderNumber: "BAR002",
      cocktails: [
        { cocktailId: 3, name: "Old Fashioned", quantity: 1, customizations: [] }
      ],
      status: "pending",
      prepTime: 4,
      orderTime: "2025-06-18T15:35:00Z",
      tableNumber: 12
    }
  ];

  // Fetch bar inventory
  const { data: barItems = [], isLoading } = useQuery({
    queryKey: ['/api/inventory'],
    select: (data: Inventory[]) => data.filter(item => 
      ['wine', 'beer', 'spirits', 'cocktails', 'non-alcoholic'].includes(item.unit?.toLowerCase() || '')
    )
  });

  const categories = [
    { value: "all", label: "All Drinks" },
    { value: "wine", label: "Wine" },
    { value: "beer", label: "Beer" },
    { value: "spirits", label: "Spirits" },
    { value: "cocktails", label: "Cocktails" },
    { value: "non-alcoholic", label: "Non-Alcoholic" }
  ];

  const cocktailCategories = [
    { value: "classic", label: "Classic Cocktails" },
    { value: "tropical", label: "Tropical" },
    { value: "whiskey", label: "Whiskey Based" },
    { value: "gin", label: "Gin Based" },
    { value: "vodka", label: "Vodka Based" },
    { value: "rum", label: "Rum Based" },
    { value: "signature", label: "Signature Drinks" }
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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bar Management</h1>
          <p className="text-gray-500">Complete bar operations: inventory, cocktails, and orders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Add Recipe
          </Button>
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
                <p className="text-xs font-medium text-gray-600">Total Drinks</p>
                <p className="text-xl font-bold">{barStats.totalDrinks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <BookOpen className="h-6 w-6 text-blue-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Cocktail Recipes</p>
                <p className="text-xl font-bold">{barStats.totalCocktails}</p>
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
              <ChefHat className="h-6 w-6 text-green-600" />
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">Preparing</p>
                <p className="text-xl font-bold">{barStats.preparingOrders}</p>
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="cocktails">Cocktail Recipes</TabsTrigger>
          <TabsTrigger value="orders">Bar Orders</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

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
                      <TableHead>Drink Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Current Stock</TableHead>
                      <TableHead>Min Stock</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Updated</TableHead>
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
                          <TableCell>{item.lastUpdated ? new Date(item.lastUpdated).toLocaleDateString() : 'N/A'}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cocktails" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cocktailRecipes.map((cocktail) => (
              <Card key={cocktail.id} className="border-2">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg">{cocktail.name}</h3>
                      <p className="text-gray-600 text-sm">{cocktail.description}</p>
                    </div>
                    <div className="text-right">
                      <Badge className={getDifficultyColor(cocktail.difficulty)}>
                        {cocktail.difficulty}
                      </Badge>
                      {cocktail.isPopular && (
                        <Badge variant="secondary" className="ml-1">Popular</Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {cocktail.preparationTime} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Droplets className="h-4 w-4" />
                        {cocktail.alcoholContent}% ABV
                      </span>
                    </div>
                    
                    <div className="text-sm">
                      <p><strong>Glass:</strong> {cocktail.servingGlass}</p>
                      <p><strong>Garnish:</strong> {cocktail.garnish}</p>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <p className="font-semibold text-sm mb-2">Ingredients:</p>
                      <div className="space-y-1">
                        {cocktail.ingredients.map((ingredient, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span>{ingredient.name}</span>
                            <span>{ingredient.amount} {ingredient.unit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-2">
                      <span className="font-bold text-lg">₹{cocktail.price}</span>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm">Edit</Button>
                        <Button size="sm">Make</Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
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
                          <p className="text-sm text-gray-600 mt-1">
                            Est: {order.prepTime} min
                          </p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {order.cocktails.map((cocktail, index) => (
                          <div key={index} className="flex justify-between items-center">
                            <div>
                              <span className="font-medium">{cocktail.quantity}x {cocktail.name}</span>
                              {cocktail.customizations.length > 0 && (
                                <p className="text-sm text-gray-600">
                                  Notes: {cocktail.customizations.join(", ")}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {order.customerNotes && (
                        <div className="mt-3 p-2 bg-gray-100 rounded">
                          <p className="text-sm"><strong>Customer Notes:</strong> {order.customerNotes}</p>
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

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Popular Cocktails</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {cocktailRecipes.filter(c => c.isPopular).map((cocktail) => (
                    <div key={cocktail.id} className="flex justify-between items-center">
                      <span className="font-medium">{cocktail.name}</span>
                      <Badge variant="outline">₹{cocktail.price}</Badge>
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
                    <span>Average Prep Time</span>
                    <span className="font-semibold">6 min</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Orders Today</span>
                    <span className="font-semibold">{barOrders.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Revenue Today</span>
                    <span className="font-semibold">₹2,450</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Efficiency</span>
                    <span className="font-semibold">94%</span>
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