import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Wine, Package, TrendingUp, AlertTriangle, Clock, ChefHat, BookOpen, BarChart3, Users, DollarSign, ArrowUpDown, Beaker, Star, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Inventory, InsertInventory } from "shared/schema";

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
  isPopular: boolean;
}

interface CocktailSale {
  id: number;
  cocktailName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customerName?: string;
  tableNumber?: number;
  servedBy: string;
  timestamp: string;
  paymentMethod: 'cash' | 'card' | 'upi';
  notes?: string;
  ingredientsUsed: {
    itemName: string;
    quantityUsed: number;
    unit: string;
  }[];
}

interface StockMovement {
  id: number;
  itemId: number;
  itemName: string;
  movementType: 'cocktail_sale' | 'waste' | 'restock' | 'adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  timestamp: string;
  performedBy: string;
}

export default function BarEnhancedCocktails() {
  const [selectedTab, setSelectedTab] = useState("cocktails");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRecipe, setSelectedRecipe] = useState<CocktailRecipe | null>(null);
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  const [isServingModalOpen, setIsServingModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const { toast } = useToast();
  
  const [cocktailForm, setCocktailForm] = useState({
    recipeId: "",
    quantity: "1",
    customerName: "",
    tableNumber: "",
    paymentMethod: "cash" as 'cash' | 'card' | 'upi',
    notes: ""
  });

  const [inventoryForm, setInventoryForm] = useState<InsertInventory>({
    itemName: "",
    category: "spirits",
    currentStock: "",
    minStock: "",
    unit: "ml",
    cost: "",
  });

  // Cocktail recipes with mapped inventory items
  const cocktailRecipes: CocktailRecipe[] = [
    {
      id: 1,
      name: "Classic Mojito",
      description: "Refreshing rum cocktail with mint and lime",
      category: "rum",
      price: 350,
      alcoholContent: 12,
      ingredients: [
        { inventoryId: 1, itemName: "White Rum", quantity: 60, unit: "ml", type: "spirit" },
        { inventoryId: 2, itemName: "Fresh Lime Juice", quantity: 30, unit: "ml", type: "mixer" },
        { inventoryId: 3, itemName: "Sugar Syrup", quantity: 20, unit: "ml", type: "mixer" },
        { inventoryId: 4, itemName: "Fresh Mint", quantity: 10, unit: "leaves", type: "garnish" },
        { inventoryId: 5, itemName: "Soda Water", quantity: 100, unit: "ml", type: "mixer" }
      ],
      preparationSteps: [
        "Muddle mint leaves with lime juice and sugar syrup in shaker",
        "Add white rum and shake well with ice",
        "Strain into highball glass filled with fresh ice",
        "Top with soda water and stir gently",
        "Garnish with mint sprig and lime wheel"
      ],
      glassType: "Highball",
      garnish: "Mint sprig, lime wheel",
      difficulty: "easy",
      preparationTime: 3,
      isPopular: true
    },
    {
      id: 2,
      name: "Old Fashioned",
      description: "Classic whiskey cocktail with bitters and sugar",
      category: "whiskey",
      price: 450,
      alcoholContent: 25,
      ingredients: [
        { inventoryId: 6, itemName: "Bourbon Whiskey", quantity: 60, unit: "ml", type: "spirit" },
        { inventoryId: 7, itemName: "Simple Syrup", quantity: 10, unit: "ml", type: "mixer" },
        { inventoryId: 8, itemName: "Angostura Bitters", quantity: 3, unit: "dashes", type: "other" },
        { inventoryId: 9, itemName: "Orange Peel", quantity: 1, unit: "piece", type: "garnish" }
      ],
      preparationSteps: [
        "Add simple syrup and bitters to mixing glass",
        "Add bourbon whiskey and stir with ice",
        "Strain over large ice cube in rocks glass",
        "Express orange peel oils over drink",
        "Garnish with orange peel"
      ],
      glassType: "Rocks",
      garnish: "Orange peel",
      difficulty: "medium",
      preparationTime: 4,
      isPopular: true
    },
    {
      id: 3,
      name: "Cosmopolitan",
      description: "Elegant vodka cocktail with cranberry and lime",
      category: "vodka",
      price: 400,
      alcoholContent: 18,
      ingredients: [
        { inventoryId: 10, itemName: "Vodka", quantity: 45, unit: "ml", type: "spirit" },
        { inventoryId: 11, itemName: "Triple Sec", quantity: 15, unit: "ml", type: "spirit" },
        { inventoryId: 12, itemName: "Cranberry Juice", quantity: 30, unit: "ml", type: "mixer" },
        { inventoryId: 2, itemName: "Fresh Lime Juice", quantity: 15, unit: "ml", type: "mixer" }
      ],
      preparationSteps: [
        "Add all ingredients to cocktail shaker with ice",
        "Shake vigorously for 15 seconds",
        "Double strain into chilled martini glass",
        "Garnish with lime wheel on rim"
      ],
      glassType: "Martini",
      garnish: "Lime wheel",
      difficulty: "easy",
      preparationTime: 2,
      isPopular: true
    },
    {
      id: 4,
      name: "Whiskey Sour",
      description: "Balanced whiskey cocktail with lemon and egg white",
      category: "whiskey",
      price: 380,
      alcoholContent: 20,
      ingredients: [
        { inventoryId: 6, itemName: "Bourbon Whiskey", quantity: 60, unit: "ml", type: "spirit" },
        { inventoryId: 13, itemName: "Fresh Lemon Juice", quantity: 30, unit: "ml", type: "mixer" },
        { inventoryId: 3, itemName: "Sugar Syrup", quantity: 20, unit: "ml", type: "mixer" },
        { inventoryId: 14, itemName: "Egg White", quantity: 1, unit: "piece", type: "other" }
      ],
      preparationSteps: [
        "Dry shake all ingredients without ice first",
        "Add ice and shake again vigorously",
        "Double strain into coupe glass",
        "Garnish with lemon wheel and maraschino cherry"
      ],
      glassType: "Coupe",
      garnish: "Lemon wheel, maraschino cherry",
      difficulty: "medium",
      preparationTime: 5,
      isPopular: false
    },
    {
      id: 5,
      name: "Margarita",
      description: "Classic tequila cocktail with lime and triple sec",
      category: "tequila",
      price: 420,
      alcoholContent: 22,
      ingredients: [
        { inventoryId: 15, itemName: "Tequila Blanco", quantity: 50, unit: "ml", type: "spirit" },
        { inventoryId: 11, itemName: "Triple Sec", quantity: 25, unit: "ml", type: "spirit" },
        { inventoryId: 2, itemName: "Fresh Lime Juice", quantity: 25, unit: "ml", type: "mixer" },
        { inventoryId: 16, itemName: "Sea Salt", quantity: 1, unit: "pinch", type: "garnish" }
      ],
      preparationSteps: [
        "Rim glass with salt using lime wheel",
        "Add all ingredients to shaker with ice",
        "Shake well for 10-15 seconds",
        "Strain into salt-rimmed rocks glass with ice",
        "Garnish with lime wheel"
      ],
      glassType: "Rocks",
      garnish: "Lime wheel, salt rim",
      difficulty: "easy",
      preparationTime: 3,
      isPopular: true
    }
  ];

  const { data: allInventory = [] } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
  });

  // Filter only bar-related inventory items
  const inventory = allInventory.filter(item => 
    item.category && ['spirits', 'mixers', 'garnish', 'bar_tools'].includes(item.category)
  );

  // Serve cocktail with automatic inventory deduction
  const serveCocktailMutation = useMutation({
    mutationFn: async (cocktailData: {
      recipeId: number;
      quantity: number;
      customerName?: string;
      tableNumber?: string;
      paymentMethod: string;
      notes?: string;
    }) => {
      const recipe = cocktailRecipes.find(r => r.id === cocktailData.recipeId);
      if (!recipe) throw new Error("Recipe not found");

      // Check ingredient availability first
      for (const ingredient of recipe.ingredients) {
        const inventoryItem = inventory.find(item => item.id === ingredient.inventoryId);
        if (!inventoryItem) {
          throw new Error(`Ingredient ${ingredient.itemName} not found in inventory`);
        }
        
        const requiredQuantity = ingredient.quantity * cocktailData.quantity;
        const availableStock = parseFloat(inventoryItem.currentStock);
        
        if (availableStock < requiredQuantity) {
          throw new Error(`Insufficient ${ingredient.itemName}. Required: ${requiredQuantity}${ingredient.unit}, Available: ${availableStock}${ingredient.unit}`);
        }
      }

      // Calculate ingredient consumption and update inventory
      const ingredientUpdates = [];
      for (const ingredient of recipe.ingredients) {
        const inventoryItem = inventory.find(item => item.id === ingredient.inventoryId);
        if (inventoryItem) {
          const quantityUsed = ingredient.quantity * cocktailData.quantity;
          const newStock = Math.max(0, parseFloat(inventoryItem.currentStock) - quantityUsed);
          
          // Update inventory
          await apiRequest("PATCH", `/api/inventory/${ingredient.inventoryId}`, {
            currentStock: newStock.toString()
          });

          ingredientUpdates.push({
            itemName: ingredient.itemName,
            quantityUsed,
            unit: ingredient.unit
          });
        }
      }

      // Create cocktail sale record
      const saleData = {
        cocktailId: recipe.id,
        cocktailName: recipe.name,
        quantity: cocktailData.quantity,
        unitPrice: recipe.price,
        totalPrice: recipe.price * cocktailData.quantity,
        customerName: cocktailData.customerName,
        tableNumber: cocktailData.tableNumber,
        paymentMethod: cocktailData.paymentMethod,
        notes: cocktailData.notes,
        ingredientsUsed: ingredientUpdates,
        servedBy: "Bartender",
        timestamp: new Date().toISOString()
      };

      return saleData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      toast({ title: "Cocktail served successfully! Inventory updated automatically." });
      setIsServingModalOpen(false);
      setCocktailForm({
        recipeId: "",
        quantity: "1",
        customerName: "",
        tableNumber: "",
        paymentMethod: "cash",
        notes: ""
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to serve cocktail", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const addInventoryMutation = useMutation({
    mutationFn: async (itemData: InsertInventory) => {
      await apiRequest("POST", "/api/inventory", itemData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      toast({ title: "Inventory item added successfully" });
      setIsInventoryModalOpen(false);
      setInventoryForm({
        itemName: "",
        category: "spirits",
        currentStock: "",
        minStock: "",
        unit: "ml",
        cost: "",
      });
    },
    onError: () => {
      toast({ title: "Failed to add inventory item", variant: "destructive" });
    },
  });

  const handleServeCocktail = (recipeId: number) => {
    setCocktailForm({ ...cocktailForm, recipeId: recipeId.toString() });
    setIsServingModalOpen(true);
  };

  const handleViewRecipe = (recipe: CocktailRecipe) => {
    setSelectedRecipe(recipe);
    setIsRecipeModalOpen(true);
  };

  const filteredRecipes = selectedCategory === "all" 
    ? cocktailRecipes 
    : cocktailRecipes.filter(recipe => recipe.category === selectedCategory);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockStatus = (currentStock: number, minimumStock: number) => {
    const percentage = (currentStock / minimumStock) * 100;
    if (percentage <= 25) return { color: 'text-red-500', status: 'Critical' };
    if (percentage <= 50) return { color: 'text-yellow-500', status: 'Low' };
    return { color: 'text-green-500', status: 'Good' };
  };

  // Calculate inventory requirements for each cocktail
  const getInventoryRequirements = (recipe: CocktailRecipe) => {
    return recipe.ingredients.map(ingredient => {
      const inventoryItem = inventory.find(item => item.id === ingredient.inventoryId);
      const available = inventoryItem ? parseFloat(inventoryItem.currentStock) : 0;
      const canMake = Math.floor(available / ingredient.quantity);
      
      return {
        ...ingredient,
        available,
        canMake
      };
    });
  };

  const getCocktailAvailability = (recipe: CocktailRecipe) => {
    const requirements = getInventoryRequirements(recipe);
    const minCanMake = Math.min(...requirements.map(req => req.canMake));
    return Math.max(0, minCanMake);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Enhanced Bar Management</h1>
          <p className="text-gray-600">Cocktail inventory with automatic alcohol deduction</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isInventoryModalOpen} onOpenChange={setIsInventoryModalOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Package className="h-4 w-4 mr-2" />
                Add Inventory
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Bar Inventory Item</DialogTitle>
                <DialogDescription>Add spirits, mixers, and ingredients for cocktails</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Item Name</Label>
                    <Input
                      value={inventoryForm.itemName}
                      onChange={(e) => setInventoryForm({ ...inventoryForm, itemName: e.target.value })}
                      placeholder="e.g., Vodka, Lime Juice"
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={inventoryForm.category} onValueChange={(value) => setInventoryForm({ ...inventoryForm, category: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spirits">Spirits</SelectItem>
                        <SelectItem value="mixers">Mixers</SelectItem>
                        <SelectItem value="garnish">Garnish</SelectItem>
                        <SelectItem value="glassware">Glassware</SelectItem>
                        <SelectItem value="tools">Bar Tools</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Current Stock</Label>
                    <Input
                      type="number"
                      value={inventoryForm.currentStock}
                      onChange={(e) => setInventoryForm({ ...inventoryForm, currentStock: e.target.value })}
                      placeholder="1000"
                    />
                  </div>
                  <div>
                    <Label>Unit</Label>
                    <Select value={inventoryForm.unit} onValueChange={(value) => setInventoryForm({ ...inventoryForm, unit: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ml">ml</SelectItem>
                        <SelectItem value="liters">liters</SelectItem>
                        <SelectItem value="pieces">pieces</SelectItem>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="grams">grams</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Minimum Stock</Label>
                    <Input
                      type="number"
                      value={inventoryForm.minStock}
                      onChange={(e) => setInventoryForm({ ...inventoryForm, minStock: e.target.value })}
                      placeholder="100"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label>Cost per Unit (₹)</Label>
                    <Input
                      type="number"
                      value={inventoryForm.cost}
                      onChange={(e) => setInventoryForm({ ...inventoryForm, cost: e.target.value })}
                      placeholder="50"
                    />
                  </div>
                </div>
                <Button onClick={() => addInventoryMutation.mutate(inventoryForm)} disabled={addInventoryMutation.isPending}>
                  {addInventoryMutation.isPending ? "Adding..." : "Add Item"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button>
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="cocktails">Cocktail Menu</TabsTrigger>
          <TabsTrigger value="inventory">Inventory Status</TabsTrigger>
          <TabsTrigger value="sales">Sales & Analytics</TabsTrigger>
          <TabsTrigger value="movements">Stock Movements</TabsTrigger>
        </TabsList>

        <TabsContent value="cocktails" className="space-y-4">
          {/* Category Filter */}
          <div className="flex gap-2 mb-4">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              onClick={() => setSelectedCategory("all")}
              size="sm"
            >
              All Cocktails
            </Button>
            {["rum", "whiskey", "vodka", "tequila", "gin"].map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                size="sm"
                className="capitalize"
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Cocktail Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRecipes.map((recipe) => {
              const availability = getCocktailAvailability(recipe);
              const requirements = getInventoryRequirements(recipe);
              
              return (
                <Card key={recipe.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {recipe.name}
                          {recipe.isPopular && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                        </CardTitle>
                        <p className="text-sm text-gray-600">{recipe.description}</p>
                      </div>
                      <Badge className={getDifficultyColor(recipe.difficulty)}>
                        {recipe.difficulty}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-green-600">₹{recipe.price}</span>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Timer className="h-4 w-4" />
                        {recipe.preparationTime} min
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Availability:</span>
                        <Badge variant={availability > 0 ? "default" : "destructive"}>
                          {availability > 0 ? `Can make ${availability}` : "Out of stock"}
                        </Badge>
                      </div>
                      
                      <div className="text-xs space-y-1">
                        {requirements.slice(0, 3).map((req, index) => (
                          <div key={index} className="flex justify-between">
                            <span>{req.itemName}</span>
                            <span className={req.canMake > 0 ? "text-green-600" : "text-red-600"}>
                              {req.available}{req.unit}
                            </span>
                          </div>
                        ))}
                        {requirements.length > 3 && (
                          <div className="text-gray-500">+{requirements.length - 3} more ingredients</div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewRecipe(recipe)}
                        className="flex-1"
                      >
                        <BookOpen className="h-3 w-3 mr-1" />
                        Recipe
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleServeCocktail(recipe.id)}
                        disabled={availability === 0}
                        className="flex-1"
                      >
                        <Beaker className="h-3 w-3 mr-1" />
                        Serve
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{inventory.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Low Stock Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {inventory.filter(item => 
                    parseFloat(item.currentStock) <= parseFloat(item.minStock || "0")
                  ).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Out of Stock</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {inventory.filter(item => parseFloat(item.currentStock) === 0).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Value</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  ₹{inventory.reduce((total, item) => 
                    total + (parseFloat(item.currentStock) * parseFloat(item.cost || "0")), 0
                  ).toFixed(0)}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Inventory Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Minimum Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Used in Cocktails</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((item) => {
                    const currentStock = parseFloat(item.currentStock);
                    const minimumStock = parseFloat(item.minStock || "0");
                    const status = getStockStatus(currentStock, minimumStock);
                    const usedInCocktails = cocktailRecipes.filter(recipe => 
                      recipe.ingredients.some(ing => ing.inventoryId === item.id)
                    );

                    return (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.itemName}</TableCell>
                        <TableCell className="capitalize">{item.category}</TableCell>
                        <TableCell>
                          {currentStock} {item.unit}
                        </TableCell>
                        <TableCell>
                          {minimumStock} {item.unit}
                        </TableCell>
                        <TableCell>
                          <Badge className={status.color.replace('text-', 'bg-').replace('-500', '-100')} variant="outline">
                            {status.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {usedInCocktails.slice(0, 2).map(cocktail => (
                              <Badge key={cocktail.id} variant="secondary" className="text-xs">
                                {cocktail.name}
                              </Badge>
                            ))}
                            {usedInCocktails.length > 2 && (
                              <Badge variant="secondary" className="text-xs">
                                +{usedInCocktails.length - 2} more
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales" className="space-y-4">
          {/* Sales Analytics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Today's Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">₹8,450</div>
                <p className="text-xs text-gray-500">24 cocktails served</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Most Popular</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">Mojito</div>
                <p className="text-xs text-gray-500">8 served today</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Average Order</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹352</div>
                <p className="text-xs text-gray-500">Per cocktail</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Peak Hour</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-bold">8-9 PM</div>
                <p className="text-xs text-gray-500">12 orders</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Cocktail Sales */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Cocktail Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Cocktail</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Bartender</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>6:15 PM</TableCell>
                    <TableCell>Classic Mojito</TableCell>
                    <TableCell>2</TableCell>
                    <TableCell>Table 5</TableCell>
                    <TableCell>₹700</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>6:08 PM</TableCell>
                    <TableCell>Old Fashioned</TableCell>
                    <TableCell>1</TableCell>
                    <TableCell>Table 12</TableCell>
                    <TableCell>₹450</TableCell>
                    <TableCell>Mike</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>5:52 PM</TableCell>
                    <TableCell>Cosmopolitan</TableCell>
                    <TableCell>3</TableCell>
                    <TableCell>Table 8</TableCell>
                    <TableCell>₹1,200</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>5:45 PM</TableCell>
                    <TableCell>Margarita</TableCell>
                    <TableCell>2</TableCell>
                    <TableCell>Table 3</TableCell>
                    <TableCell>₹840</TableCell>
                    <TableCell>Mike</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>5:30 PM</TableCell>
                    <TableCell>Whiskey Sour</TableCell>
                    <TableCell>1</TableCell>
                    <TableCell>Table 15</TableCell>
                    <TableCell>₹380</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Cocktail Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Cocktail Performance Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Classic Mojito</span>
                  <div className="flex items-center gap-2">
                    <Progress value={80} className="w-32" />
                    <span className="text-sm">8 sold</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Old Fashioned</span>
                  <div className="flex items-center gap-2">
                    <Progress value={60} className="w-32" />
                    <span className="text-sm">6 sold</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Cosmopolitan</span>
                  <div className="flex items-center gap-2">
                    <Progress value={50} className="w-32" />
                    <span className="text-sm">5 sold</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Margarita</span>
                  <div className="flex items-center gap-2">
                    <Progress value={30} className="w-32" />
                    <span className="text-sm">3 sold</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Whiskey Sour</span>
                  <div className="flex items-center gap-2">
                    <Progress value={20} className="w-32" />
                    <span className="text-sm">2 sold</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements" className="space-y-4">
          {/* Stock Movement History */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Movement History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Movement Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Previous Stock</TableHead>
                    <TableHead>New Stock</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Performed By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>6:15 PM</TableCell>
                    <TableCell>White Rum</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Sale</Badge>
                    </TableCell>
                    <TableCell>-120 ml</TableCell>
                    <TableCell>800 ml</TableCell>
                    <TableCell>680 ml</TableCell>
                    <TableCell>2x Mojito served to Table 5</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>6:15 PM</TableCell>
                    <TableCell>Fresh Lime Juice</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Sale</Badge>
                    </TableCell>
                    <TableCell>-60 ml</TableCell>
                    <TableCell>2000 ml</TableCell>
                    <TableCell>1940 ml</TableCell>
                    <TableCell>2x Mojito served to Table 5</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>6:08 PM</TableCell>
                    <TableCell>Bourbon Whiskey</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Sale</Badge>
                    </TableCell>
                    <TableCell>-60 ml</TableCell>
                    <TableCell>500 ml</TableCell>
                    <TableCell>440 ml</TableCell>
                    <TableCell>Old Fashioned served to Table 12</TableCell>
                    <TableCell>Mike</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>5:52 PM</TableCell>
                    <TableCell>Vodka</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Sale</Badge>
                    </TableCell>
                    <TableCell>-135 ml</TableCell>
                    <TableCell>750 ml</TableCell>
                    <TableCell>615 ml</TableCell>
                    <TableCell>3x Cosmopolitan served to Table 8</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>4:30 PM</TableCell>
                    <TableCell>Gin London Dry</TableCell>
                    <TableCell>
                      <Badge variant="default">Restock</Badge>
                    </TableCell>
                    <TableCell>+750 ml</TableCell>
                    <TableCell>150 ml</TableCell>
                    <TableCell>900 ml</TableCell>
                    <TableCell>New bottle opened</TableCell>
                    <TableCell>Manager</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>4:15 PM</TableCell>
                    <TableCell>Fresh Mint Leaves</TableCell>
                    <TableCell>
                      <Badge variant="secondary">Waste</Badge>
                    </TableCell>
                    <TableCell>-15 pieces</TableCell>
                    <TableCell>100 pieces</TableCell>
                    <TableCell>85 pieces</TableCell>
                    <TableCell>Wilted leaves discarded</TableCell>
                    <TableCell>Sarah</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>3:45 PM</TableCell>
                    <TableCell>Triple Sec</TableCell>
                    <TableCell>
                      <Badge variant="outline">Adjustment</Badge>
                    </TableCell>
                    <TableCell>-25 ml</TableCell>
                    <TableCell>325 ml</TableCell>
                    <TableCell>300 ml</TableCell>
                    <TableCell>Stock count correction</TableCell>
                    <TableCell>Manager</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Movement Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Sales Today</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">24</div>
                <p className="text-xs text-gray-500">movements</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Restocks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">3</div>
                <p className="text-xs text-gray-500">new stock added</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Waste</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">2</div>
                <p className="text-xs text-gray-500">items discarded</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Adjustments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">1</div>
                <p className="text-xs text-gray-500">stock corrections</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Recipe Detail Modal */}
      <Dialog open={isRecipeModalOpen} onOpenChange={setIsRecipeModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Beaker className="h-5 w-5" />
              {selectedRecipe?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedRecipe?.description}
            </DialogDescription>
          </DialogHeader>
          {selectedRecipe && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Price</Label>
                  <p className="text-2xl font-bold text-green-600">₹{selectedRecipe.price}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Alcohol Content</Label>
                  <p className="text-lg">{selectedRecipe.alcoholContent}%</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Glass Type</Label>
                  <p>{selectedRecipe.glassType}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Preparation Time</Label>
                  <p>{selectedRecipe.preparationTime} minutes</p>
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-sm font-medium mb-2 block">Ingredients</Label>
                <div className="space-y-2">
                  {selectedRecipe.ingredients.map((ingredient, index) => {
                    const inventoryItem = inventory.find(item => item.id === ingredient.inventoryId);
                    const available = inventoryItem ? parseFloat(inventoryItem.currentStock) : 0;
                    
                    return (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span>{ingredient.itemName}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{ingredient.quantity} {ingredient.unit}</span>
                          <Badge variant={available >= ingredient.quantity ? "default" : "destructive"}>
                            {available} {ingredient.unit} available
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-sm font-medium mb-2 block">Preparation Steps</Label>
                <ol className="space-y-2">
                  {selectedRecipe.preparationSteps.map((step, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm">
                        {index + 1}
                      </span>
                      <span className="text-sm">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsRecipeModalOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => {
                  setIsRecipeModalOpen(false);
                  handleServeCocktail(selectedRecipe.id);
                }}>
                  <Beaker className="h-4 w-4 mr-2" />
                  Serve This Cocktail
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Serve Cocktail Modal */}
      <Dialog open={isServingModalOpen} onOpenChange={setIsServingModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Serve Cocktail</DialogTitle>
            <DialogDescription>
              Inventory will be automatically deducted when served
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Cocktail</Label>
              <Select value={cocktailForm.recipeId} onValueChange={(value) => setCocktailForm({ ...cocktailForm, recipeId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select cocktail" />
                </SelectTrigger>
                <SelectContent>
                  {cocktailRecipes.map((recipe) => (
                    <SelectItem key={recipe.id} value={recipe.id.toString()}>
                      {recipe.name} - ₹{recipe.price}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Quantity</Label>
                <Input
                  type="number"
                  min="1"
                  value={cocktailForm.quantity}
                  onChange={(e) => setCocktailForm({ ...cocktailForm, quantity: e.target.value })}
                />
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select value={cocktailForm.paymentMethod} onValueChange={(value: any) => setCocktailForm({ ...cocktailForm, paymentMethod: value })}>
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Customer Name (Optional)</Label>
                <Input
                  value={cocktailForm.customerName}
                  onChange={(e) => setCocktailForm({ ...cocktailForm, customerName: e.target.value })}
                  placeholder="Customer name"
                />
              </div>
              <div>
                <Label>Table Number (Optional)</Label>
                <Input
                  value={cocktailForm.tableNumber}
                  onChange={(e) => setCocktailForm({ ...cocktailForm, tableNumber: e.target.value })}
                  placeholder="Table number"
                />
              </div>
            </div>

            <div>
              <Label>Notes (Optional)</Label>
              <Textarea
                value={cocktailForm.notes}
                onChange={(e) => setCocktailForm({ ...cocktailForm, notes: e.target.value })}
                placeholder="Special instructions..."
              />
            </div>

            {cocktailForm.recipeId && (
              <Alert>
                <Beaker className="h-4 w-4" />
                <AlertDescription>
                  Serving this cocktail will automatically deduct ingredients from inventory:
                  {(() => {
                    const recipe = cocktailRecipes.find(r => r.id === parseInt(cocktailForm.recipeId));
                    const quantity = parseInt(cocktailForm.quantity);
                    if (!recipe) return null;
                    
                    return (
                      <ul className="mt-2 space-y-1">
                        {recipe.ingredients.map((ingredient, index) => (
                          <li key={index} className="text-xs">
                            • {ingredient.itemName}: -{ingredient.quantity * quantity} {ingredient.unit}
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsServingModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (cocktailForm.recipeId && cocktailForm.quantity) {
                    serveCocktailMutation.mutate({
                      recipeId: parseInt(cocktailForm.recipeId),
                      quantity: parseInt(cocktailForm.quantity),
                      customerName: cocktailForm.customerName || undefined,
                      tableNumber: cocktailForm.tableNumber || undefined,
                      paymentMethod: cocktailForm.paymentMethod,
                      notes: cocktailForm.notes || undefined
                    });
                  }
                }}
                disabled={!cocktailForm.recipeId || serveCocktailMutation.isPending}
              >
                {serveCocktailMutation.isPending ? "Serving..." : "Serve Cocktail"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}