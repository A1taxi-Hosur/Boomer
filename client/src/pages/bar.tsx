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

interface CocktailRecipe {
  id: number;
  name: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  preparationTime: number;
  servingGlass: string;
  garnish: string;
  instructions: string[];
  ingredients: {
    name: string;
    amount: number;
    unit: string;
    type: 'spirit' | 'mixer' | 'garnish' | 'ice';
  }[];
  image?: string;
  isPopular: boolean;
  alcoholContent: number;
  price: number;
  tags: string[];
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
  const [selectedTab, setSelectedTab] = useState("inventory");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [newDrinkForm, setNewDrinkForm] = useState({
    name: "",
    category: "",
    alcoholContent: "",
    price: "",
    cost: "",
    currentStock: "",
    minStock: "",
    unit: "bottles",
    supplier: "",
    description: "",
    isAvailable: true
  });

  const [cocktailForm, setCocktailForm] = useState({
    name: "",
    description: "",
    category: "classic",
    difficulty: "medium",
    preparationTime: "",
    servingGlass: "",
    garnish: "",
    instructions: [""],
    alcoholContent: "",
    price: "",
    tags: [] as string[]
  });

  // Mock cocktail recipes data
  const cocktailRecipes: CocktailRecipe[] = [
    {
      id: 1,
      name: "Classic Martini",
      description: "A timeless classic gin cocktail with dry vermouth",
      category: "classic",
      difficulty: "medium",
      preparationTime: 3,
      servingGlass: "Martini Glass",
      garnish: "Olive or lemon twist",
      instructions: [
        "Chill martini glass with ice",
        "Add gin and vermouth to mixing glass with ice",
        "Stir for 30 seconds",
        "Strain into chilled glass",
        "Garnish with olive or lemon twist"
      ],
      ingredients: [
        { name: "Gin", amount: 60, unit: "ml", type: "spirit" },
        { name: "Dry Vermouth", amount: 10, unit: "ml", type: "spirit" },
        { name: "Ice", amount: 1, unit: "cup", type: "ice" },
        { name: "Olive", amount: 1, unit: "piece", type: "garnish" }
      ],
      isPopular: true,
      alcoholContent: 40,
      price: 12,
      tags: ["classic", "gin", "strong"]
    },
    {
      id: 2,
      name: "Mojito",
      description: "Refreshing Cuban cocktail with mint and lime",
      category: "tropical",
      difficulty: "easy",
      preparationTime: 5,
      servingGlass: "Highball Glass",
      garnish: "Fresh mint sprig and lime wheel",
      instructions: [
        "Muddle mint leaves gently in glass",
        "Add lime juice and simple syrup",
        "Fill glass with ice",
        "Add rum and stir",
        "Top with soda water",
        "Garnish with mint and lime"
      ],
      ingredients: [
        { name: "White Rum", amount: 50, unit: "ml", type: "spirit" },
        { name: "Fresh Lime Juice", amount: 20, unit: "ml", type: "mixer" },
        { name: "Simple Syrup", amount: 15, unit: "ml", type: "mixer" },
        { name: "Fresh Mint", amount: 8, unit: "leaves", type: "garnish" },
        { name: "Soda Water", amount: 100, unit: "ml", type: "mixer" },
        { name: "Ice", amount: 1, unit: "cup", type: "ice" }
      ],
      isPopular: true,
      alcoholContent: 15,
      price: 10,
      tags: ["tropical", "rum", "refreshing", "mint"]
    },
    {
      id: 3,
      name: "Old Fashioned",
      description: "Classic whiskey cocktail with sugar and bitters",
      category: "classic",
      difficulty: "medium",
      preparationTime: 4,
      servingGlass: "Old Fashioned Glass",
      garnish: "Orange peel and cherry",
      instructions: [
        "Add sugar cube to glass",
        "Add 2-3 dashes of bitters",
        "Muddle sugar and bitters",
        "Add whiskey and stir",
        "Add ice and stir again",
        "Garnish with orange peel and cherry"
      ],
      ingredients: [
        { name: "Bourbon Whiskey", amount: 60, unit: "ml", type: "spirit" },
        { name: "Sugar Cube", amount: 1, unit: "piece", type: "mixer" },
        { name: "Angostura Bitters", amount: 3, unit: "dashes", type: "mixer" },
        { name: "Orange Peel", amount: 1, unit: "piece", type: "garnish" },
        { name: "Cherry", amount: 1, unit: "piece", type: "garnish" },
        { name: "Ice", amount: 1, unit: "cup", type: "ice" }
      ],
      isPopular: true,
      alcoholContent: 35,
      price: 14,
      tags: ["classic", "whiskey", "strong", "bitter"]
    }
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

  // Fetch bar inventory (drinks)
  const { data: barItems = [], isLoading } = useQuery({
    queryKey: ['/api/inventory'],
    select: (data: Inventory[]) => data.filter(item => 
      ['wine', 'beer', 'spirits', 'cocktails', 'non-alcoholic'].includes(item.unit?.toLowerCase() || '')
    )
  });

  // Add new drink mutation
  const addDrinkMutation = useMutation({
    mutationFn: async (drinkData: InsertInventory) => {
      const response = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(drinkData),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setNewDrinkForm({
        name: "",
        category: "",
        alcoholContent: "",
        price: "",
        cost: "",
        currentStock: "",
        minStock: "",
        unit: "bottles",
        supplier: "",
        description: "",
        isAvailable: true
      });
    },
  });

  const handleAddDrink = () => {
    if (!newDrinkForm.name || !newDrinkForm.currentStock || !newDrinkForm.cost) return;

    const drinkData: InsertInventory = {
      itemName: newDrinkForm.name,
      currentStock: newDrinkForm.currentStock,
      minStock: newDrinkForm.minStock || "5",
      unit: newDrinkForm.unit,
      cost: newDrinkForm.cost,
    };

    addDrinkMutation.mutate(drinkData);
  };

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
    totalCocktails: cocktailRecipes.length,
    popularCocktails: cocktailRecipes.filter(c => c.isPopular).length,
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
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Add Recipe
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Cocktail Recipe</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cocktailName">Cocktail Name *</Label>
                    <Input
                      id="cocktailName"
                      value={cocktailForm.name}
                      onChange={(e) => setCocktailForm({ ...cocktailForm, name: e.target.value })}
                      placeholder="e.g., Signature Martini"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cocktailCategory">Category</Label>
                    <Select value={cocktailForm.category} onValueChange={(value) => setCocktailForm({ ...cocktailForm, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {cocktailCategories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={cocktailForm.description}
                    onChange={(e) => setCocktailForm({ ...cocktailForm, description: e.target.value })}
                    placeholder="Describe the cocktail..."
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select value={cocktailForm.difficulty} onValueChange={(value) => setCocktailForm({ ...cocktailForm, difficulty: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="prepTime">Prep Time (min)</Label>
                    <Input
                      id="prepTime"
                      type="number"
                      value={cocktailForm.preparationTime}
                      onChange={(e) => setCocktailForm({ ...cocktailForm, preparationTime: e.target.value })}
                      placeholder="5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Price (₹)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={cocktailForm.price}
                      onChange={(e) => setCocktailForm({ ...cocktailForm, price: e.target.value })}
                      placeholder="12"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="glass">Serving Glass</Label>
                    <Input
                      id="glass"
                      value={cocktailForm.servingGlass}
                      onChange={(e) => setCocktailForm({ ...cocktailForm, servingGlass: e.target.value })}
                      placeholder="Martini Glass"
                    />
                  </div>
                  <div>
                    <Label htmlFor="garnish">Garnish</Label>
                    <Input
                      id="garnish"
                      value={cocktailForm.garnish}
                      onChange={(e) => setCocktailForm({ ...cocktailForm, garnish: e.target.value })}
                      placeholder="Lemon twist"
                    />
                  </div>
                </div>
                <div>
                  <Label>Instructions</Label>
                  {cocktailForm.instructions.map((instruction, index) => (
                    <div key={index} className="flex gap-2 mt-2">
                      <Input
                        value={instruction}
                        onChange={(e) => {
                          const newInstructions = [...cocktailForm.instructions];
                          newInstructions[index] = e.target.value;
                          setCocktailForm({ ...cocktailForm, instructions: newInstructions });
                        }}
                        placeholder={`Step ${index + 1}...`}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newInstructions = [...cocktailForm.instructions];
                          newInstructions.splice(index, 1);
                          setCocktailForm({ ...cocktailForm, instructions: newInstructions });
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => setCocktailForm({ ...cocktailForm, instructions: [...cocktailForm.instructions, ""] })}
                  >
                    Add Step
                  </Button>
                </div>
              </div>
              <Button className="w-full mt-4">
                Create Recipe
              </Button>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Drink
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Drink</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Drink Name *</Label>
                <Input
                  id="name"
                  value={newDrinkForm.name}
                  onChange={(e) => setNewDrinkForm({ ...newDrinkForm, name: e.target.value })}
                  placeholder="e.g., Red Wine Merlot"
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={newDrinkForm.unit} onValueChange={(value) => setNewDrinkForm({ ...newDrinkForm, unit: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wine">Wine</SelectItem>
                    <SelectItem value="beer">Beer</SelectItem>
                    <SelectItem value="spirits">Spirits</SelectItem>
                    <SelectItem value="cocktails">Cocktails</SelectItem>
                    <SelectItem value="bottles">Non-Alcoholic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="currentStock">Current Stock *</Label>
                <Input
                  id="currentStock"
                  type="number"
                  value={newDrinkForm.currentStock}
                  onChange={(e) => setNewDrinkForm({ ...newDrinkForm, currentStock: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="minStock">Minimum Stock</Label>
                <Input
                  id="minStock"
                  type="number"
                  value={newDrinkForm.minStock}
                  onChange={(e) => setNewDrinkForm({ ...newDrinkForm, minStock: e.target.value })}
                  placeholder="5"
                />
              </div>
              <div>
                <Label htmlFor="cost">Cost per Unit *</Label>
                <Input
                  id="cost"
                  type="number"
                  step="0.01"
                  value={newDrinkForm.cost}
                  onChange={(e) => setNewDrinkForm({ ...newDrinkForm, cost: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="price">Selling Price</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={newDrinkForm.price}
                  onChange={(e) => setNewDrinkForm({ ...newDrinkForm, price: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </div>
            <Button onClick={handleAddDrink} className="w-full mt-4" disabled={addDrinkMutation.isPending}>
              {addDrinkMutation.isPending ? "Adding..." : "Add Drink"}
            </Button>
          </DialogContent>
        </Dialog>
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