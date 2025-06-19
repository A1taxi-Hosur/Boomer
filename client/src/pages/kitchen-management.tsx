import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { 
  ChefHat, 
  Package, 
  Clock, 
  TrendingDown, 
  Plus, 
  Minus,
  AlertTriangle,
  CheckCircle,
  Timer,
  Flame,
  Thermometer,
  Scale,
  Utensils,
  BarChart3,
  Settings,
  Eye,
  Edit,
  Trash2,
  Calendar,
  Users,
  Target,
  Activity,
  Zap,
  Cookie,
  Coffee,
  TrendingUp
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Inventory, InsertInventory, MenuItem } from "shared/schema";
import { format } from "date-fns";

interface Recipe {
  id: number;
  name: string;
  category: string;
  preparationTime: number;
  servingSize: number;
  difficulty: 'easy' | 'medium' | 'hard';
  instructions: string[];
  ingredients: RecipeIngredient[];
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

interface RecipeIngredient {
  inventoryId: number;
  itemName: string;
  quantity: number;
  unit: string;
  isOptional?: boolean;
}

interface BulkCookingBatch {
  id: number;
  recipeId: number;
  recipeName: string;
  batchSize: number;
  servings: number;
  status: 'planned' | 'cooking' | 'completed' | 'cancelled';
  startTime: Date;
  estimatedEndTime: Date;
  actualEndTime?: Date;
  assignedChef: string;
  ingredients: BatchIngredient[];
  notes?: string;
}

interface BatchIngredient {
  inventoryId: number;
  itemName: string;
  requiredQuantity: number;
  usedQuantity: number;
  unit: string;
  currentStock: number;
  isAvailable: boolean;
}

interface InventoryUsage {
  id: number;
  inventoryId: number;
  itemName: string;
  quantityUsed: number;
  unit: string;
  usageType: 'cooking' | 'waste' | 'prep' | 'garnish';
  recipeName?: string;
  batchId?: number;
  usedBy: string;
  timestamp: Date;
  notes?: string;
}

interface KitchenStation {
  id: number;
  name: string;
  type: 'prep' | 'grill' | 'fryer' | 'oven' | 'cold' | 'dessert';
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning';
  temperature?: number;
  assignedChef?: string;
  currentBatch?: number;
  efficiency: number;
}

export default function KitchenManagement() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { data: inventory = [] } = useQuery({ queryKey: ["/api/inventory"] }) as { data: any[] };

  // Mock data - in real implementation, this would come from API
  const recipes: Recipe[] = [
    {
      id: 1,
      name: "Chicken Tikka Masala",
      category: "Main Course",
      preparationTime: 45,
      servingSize: 4,
      difficulty: "medium",
      instructions: [
        "Marinate chicken in yogurt and spices for 2 hours",
        "Grill chicken pieces until charred",
        "Prepare masala sauce with tomatoes and cream",
        "Combine chicken with sauce and simmer",
        "Garnish with cilantro and serve hot"
      ],
      ingredients: [
        { inventoryId: 1, itemName: "Chicken Breast", quantity: 500, unit: "g" },
        { inventoryId: 7, itemName: "Yogurt", quantity: 200, unit: "ml" },
        { inventoryId: 8, itemName: "Tomatoes", quantity: 300, unit: "g" },
        { inventoryId: 9, itemName: "Heavy Cream", quantity: 150, unit: "ml" },
        { inventoryId: 10, itemName: "Spice Mix", quantity: 30, unit: "g" }
      ],
      nutritionalInfo: {
        calories: 320,
        protein: 28,
        carbs: 12,
        fat: 18
      }
    },
    {
      id: 2,
      name: "Vegetable Biryani",
      category: "Main Course",
      preparationTime: 60,
      servingSize: 6,
      difficulty: "hard",
      instructions: [
        "Soak basmati rice for 30 minutes",
        "Prepare mixed vegetables",
        "Layer rice and vegetables with spices",
        "Cook on dum for 45 minutes",
        "Serve with raita and pickle"
      ],
      ingredients: [
        { inventoryId: 1, itemName: "Basmati Rice", quantity: 400, unit: "g" },
        { inventoryId: 11, itemName: "Mixed Vegetables", quantity: 500, unit: "g" },
        { inventoryId: 12, itemName: "Ghee", quantity: 50, unit: "ml" },
        { inventoryId: 13, itemName: "Biryani Spices", quantity: 25, unit: "g" }
      ],
      nutritionalInfo: {
        calories: 280,
        protein: 8,
        carbs: 52,
        fat: 6
      }
    }
  ];

  const bulkBatches: BulkCookingBatch[] = [
    {
      id: 1,
      recipeId: 1,
      recipeName: "Chicken Tikka Masala",
      batchSize: 20,
      servings: 80,
      status: "cooking",
      startTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      estimatedEndTime: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
      assignedChef: "Chef Rajesh",
      ingredients: [
        { inventoryId: 1, itemName: "Chicken Breast", requiredQuantity: 10000, usedQuantity: 10000, unit: "g", currentStock: 15000, isAvailable: true },
        { inventoryId: 7, itemName: "Yogurt", requiredQuantity: 4000, usedQuantity: 4000, unit: "ml", currentStock: 5000, isAvailable: true },
        { inventoryId: 8, itemName: "Tomatoes", requiredQuantity: 6000, usedQuantity: 6000, unit: "g", currentStock: 8000, isAvailable: true }
      ],
      notes: "Large batch for weekend rush"
    },
    {
      id: 2,
      recipeId: 2,
      recipeName: "Vegetable Biryani",
      batchSize: 15,
      servings: 90,
      status: "planned",
      startTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
      estimatedEndTime: new Date(Date.now() + 120 * 60 * 1000), // 2 hours from now
      assignedChef: "Chef Priya",
      ingredients: [
        { inventoryId: 1, itemName: "Basmati Rice", requiredQuantity: 6000, usedQuantity: 0, unit: "g", currentStock: 10000, isAvailable: true },
        { inventoryId: 11, itemName: "Mixed Vegetables", requiredQuantity: 7500, usedQuantity: 0, unit: "g", currentStock: 8000, isAvailable: true }
      ],
      notes: "Prep for lunch service"
    }
  ];

  const inventoryUsage: InventoryUsage[] = [
    {
      id: 1,
      inventoryId: 1,
      itemName: "Chicken Breast",
      quantityUsed: 2000,
      unit: "g",
      usageType: "cooking",
      recipeName: "Chicken Tikka",
      usedBy: "Chef Rajesh",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      notes: "Regular batch cooking"
    },
    {
      id: 2,
      inventoryId: 8,
      itemName: "Tomatoes",
      quantityUsed: 500,
      unit: "g",
      usageType: "prep",
      usedBy: "Prep Cook Maya",
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      notes: "Chopped for garnish"
    }
  ];

  const kitchenStations: KitchenStation[] = [
    {
      id: 1,
      name: "Grill Station",
      type: "grill",
      status: "occupied",
      temperature: 250,
      assignedChef: "Chef Rajesh",
      currentBatch: 1,
      efficiency: 92
    },
    {
      id: 2,
      name: "Prep Station 1",
      type: "prep",
      status: "available",
      assignedChef: "Prep Cook Maya",
      efficiency: 88
    },
    {
      id: 3,
      name: "Fryer Station",
      type: "fryer",
      status: "maintenance",
      temperature: 180,
      efficiency: 0
    },
    {
      id: 4,
      name: "Oven Station",
      type: "oven",
      status: "occupied",
      temperature: 200,
      assignedChef: "Chef Priya",
      efficiency: 95
    }
  ];

  const recordInventoryUsageMutation = useMutation({
    mutationFn: async (usageData: {
      inventoryId: number;
      quantityUsed: number;
      usageType: string;
      notes?: string;
    }) => {
      // Update inventory quantity
      const response = await fetch(`/api/inventory/${usageData.inventoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          currentStock: usageData.quantityUsed // This would need proper calculation in real implementation
        })
      });
      if (!response.ok) throw new Error('Failed to update inventory');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      toast({
        title: "Usage Recorded",
        description: "Inventory has been updated successfully.",
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800';
      case 'cooking': return 'bg-orange-100 text-orange-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'available': return 'bg-green-100 text-green-800';
      case 'occupied': return 'bg-yellow-100 text-yellow-800';
      case 'maintenance': return 'bg-red-100 text-red-800';
      case 'cleaning': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStationIcon = (type: string) => {
    switch (type) {
      case 'grill': return Flame;
      case 'fryer': return Thermometer;
      case 'oven': return Cookie;
      case 'prep': return Utensils;
      case 'cold': return Coffee;
      case 'dessert': return Cookie;
      default: return ChefHat;
    }
  };

  const calculateBatchProgress = (batch: BulkCookingBatch) => {
    if (batch.status === 'completed') return 100;
    if (batch.status === 'planned') return 0;
    
    const totalTime = batch.estimatedEndTime.getTime() - batch.startTime.getTime();
    const elapsed = currentTime.getTime() - batch.startTime.getTime();
    return Math.min((elapsed / totalTime) * 100, 100);
  };

  const getTimeRemaining = (endTime: Date) => {
    const diff = endTime.getTime() - currentTime.getTime();
    if (diff <= 0) return "Overdue";
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <ChefHat className="h-8 w-8" />
              Kitchen Management Center
            </h1>
            <p className="text-orange-100 mt-2">Advanced cooking operations, inventory tracking, and bulk preparation management</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono">
              {format(currentTime, "HH:mm:ss")}
            </div>
            <div className="text-orange-100">
              {format(currentTime, "MMM dd, yyyy")}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-800 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Active Batches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">
              {bulkBatches.filter(b => b.status === 'cooking').length}
            </div>
            <p className="text-xs text-blue-600">Currently cooking</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-800 flex items-center gap-2">
              <Target className="h-4 w-4" />
              Station Efficiency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {Math.round(kitchenStations.filter(s => s.status !== 'maintenance').reduce((acc, s) => acc + s.efficiency, 0) / kitchenStations.filter(s => s.status !== 'maintenance').length)}%
            </div>
            <p className="text-xs text-green-600">Average efficiency</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-800 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">
              {Array.isArray(inventory) ? inventory.filter((item: any) => item.currentStock <= (item.minStock || 10)).length : 0}
            </div>
            <p className="text-xs text-orange-600">Need restocking</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-800 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Active Chefs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">
              {kitchenStations.filter(s => s.assignedChef && s.status === 'occupied').length}
            </div>
            <p className="text-xs text-purple-600">Currently working</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="recipes" className="flex items-center gap-2">
            <Utensils className="h-4 w-4" />
            Recipes
          </TabsTrigger>
          <TabsTrigger value="bulk-cooking" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Bulk Cooking
          </TabsTrigger>
          <TabsTrigger value="inventory-usage" className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4" />
            Usage Tracking
          </TabsTrigger>
          <TabsTrigger value="stations" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Kitchen Stations
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Current Batches */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="h-5 w-5" />
                  Active Cooking Batches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {bulkBatches.filter(batch => batch.status === 'cooking').map((batch) => (
                      <div key={batch.id} className="p-3 border rounded-lg bg-gray-50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-semibold">{batch.recipeName}</div>
                          <Badge className={getStatusColor(batch.status)}>{batch.status}</Badge>
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          Chef: {batch.assignedChef} • {batch.servings} servings
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{Math.round(calculateBatchProgress(batch))}%</span>
                          </div>
                          <Progress value={calculateBatchProgress(batch)} className="h-2" />
                          <div className="text-xs text-gray-500">
                            Time remaining: {getTimeRemaining(batch.estimatedEndTime)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Kitchen Stations Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="h-5 w-5" />
                  Kitchen Stations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {kitchenStations.map((station) => {
                      const StationIcon = getStationIcon(station.type);
                      return (
                        <div key={station.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <StationIcon className="h-4 w-4" />
                              <span className="font-semibold">{station.name}</span>
                            </div>
                            <Badge className={getStatusColor(station.status)}>{station.status}</Badge>
                          </div>
                          {station.assignedChef && (
                            <div className="text-sm text-gray-600 mb-1">
                              Chef: {station.assignedChef}
                            </div>
                          )}
                          {station.temperature && (
                            <div className="text-sm text-gray-600 mb-1">
                              Temperature: {station.temperature}°C
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Efficiency</span>
                            <span className="text-sm font-medium">{station.efficiency}%</span>
                          </div>
                          <Progress value={station.efficiency} className="h-1 mt-1" />
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Recent Usage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5" />
                Recent Inventory Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {inventoryUsage.slice(0, 5).map((usage) => (
                  <div key={usage.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-semibold">{usage.itemName}</div>
                      <div className="text-sm text-gray-600">
                        {usage.quantityUsed} {usage.unit} • {usage.usageType} • {usage.usedBy}
                      </div>
                      {usage.recipeName && (
                        <div className="text-xs text-gray-500">Recipe: {usage.recipeName}</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {format(usage.timestamp, "HH:mm")}
                      </div>
                      <div className="text-xs text-gray-500">
                        {format(usage.timestamp, "MMM dd")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recipes Tab */}
        <TabsContent value="recipes" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Recipe Management</h3>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Recipe
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{recipe.name}</CardTitle>
                    <Badge className={getDifficultyColor(recipe.difficulty)}>
                      {recipe.difficulty}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-600">{recipe.category}</div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{recipe.preparationTime} min</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{recipe.servingSize} servings</span>
                    </div>
                  </div>

                  {recipe.nutritionalInfo && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="text-xs font-semibold mb-2">Nutritional Info (per serving)</div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>Calories: {recipe.nutritionalInfo.calories}</div>
                        <div>Protein: {recipe.nutritionalInfo.protein}g</div>
                        <div>Carbs: {recipe.nutritionalInfo.carbs}g</div>
                        <div>Fat: {recipe.nutritionalInfo.fat}g</div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="text-sm font-semibold">Ingredients:</div>
                    <ScrollArea className="h-24">
                      <div className="space-y-1 text-xs">
                        {recipe.ingredients.map((ingredient, index) => (
                          <div key={index} className="flex justify-between">
                            <span>{ingredient.itemName}</span>
                            <span>{ingredient.quantity} {ingredient.unit}</span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>

                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelectedRecipe(recipe)}>
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>{recipe.name}</DialogTitle>
                        </DialogHeader>
                        {selectedRecipe && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div><strong>Category:</strong> {selectedRecipe.category}</div>
                              <div><strong>Prep Time:</strong> {selectedRecipe.preparationTime} min</div>
                              <div><strong>Servings:</strong> {selectedRecipe.servingSize}</div>
                            </div>
                            <div>
                              <h4 className="font-semibold mb-2">Ingredients:</h4>
                              <div className="space-y-1">
                                {selectedRecipe.ingredients.map((ingredient, index) => (
                                  <div key={index} className="flex justify-between py-1 border-b">
                                    <span>{ingredient.itemName}</span>
                                    <span>{ingredient.quantity} {ingredient.unit}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-semibold mb-2">Instructions:</h4>
                              <ol className="space-y-2">
                                {selectedRecipe.instructions.map((instruction, index) => (
                                  <li key={index} className="flex gap-3">
                                    <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                                      {index + 1}
                                    </span>
                                    <span className="text-sm">{instruction}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      <Package className="h-3 w-3 mr-1" />
                      Bulk Cook
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Bulk Cooking Tab */}
        <TabsContent value="bulk-cooking" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Bulk Cooking Management</h3>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Batch
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bulkBatches.map((batch) => (
              <Card key={batch.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{batch.recipeName}</CardTitle>
                    <Badge className={getStatusColor(batch.status)}>{batch.status}</Badge>
                  </div>
                  <div className="text-sm text-gray-600">
                    Batch #{batch.id} • {batch.servings} servings • {batch.assignedChef}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {batch.status === 'cooking' && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Cooking Progress</span>
                        <span>{Math.round(calculateBatchProgress(batch))}%</span>
                      </div>
                      <Progress value={calculateBatchProgress(batch)} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Started: {format(batch.startTime, "HH:mm")}</span>
                        <span>ETA: {getTimeRemaining(batch.estimatedEndTime)}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold mb-2 text-sm">Ingredient Status:</h4>
                    <div className="space-y-2">
                      {batch.ingredients.map((ingredient, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${ingredient.isAvailable ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            <span>{ingredient.itemName}</span>
                          </div>
                          <div className="text-right">
                            <div>{ingredient.usedQuantity}/{ingredient.requiredQuantity} {ingredient.unit}</div>
                            <div className="text-xs text-gray-500">Stock: {ingredient.currentStock}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {batch.notes && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="font-semibold text-sm mb-1">Notes:</div>
                      <div className="text-sm text-gray-700">{batch.notes}</div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-3 w-3 mr-1" />
                      Details
                    </Button>
                    {batch.status === 'cooking' && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Complete
                      </Button>
                    )}
                    {batch.status === 'planned' && (
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        <Timer className="h-3 w-3 mr-1" />
                        Start
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Inventory Usage Tab */}
        <TabsContent value="inventory-usage" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Inventory Usage Tracking</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-orange-600 hover:bg-orange-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Record Usage
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record Inventory Usage</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="item-select">Inventory Item</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select inventory item" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(inventory) ? inventory.map((item: any) => (
                          <SelectItem key={item.id} value={item.id.toString()}>
                            {item.itemName} (Stock: {item.currentStock} {item.unit})
                          </SelectItem>
                        )) : []}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="quantity">Quantity Used</Label>
                      <Input type="number" placeholder="Enter quantity" />
                    </div>
                    <div>
                      <Label htmlFor="usage-type">Usage Type</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cooking">Cooking</SelectItem>
                          <SelectItem value="prep">Preparation</SelectItem>
                          <SelectItem value="waste">Waste</SelectItem>
                          <SelectItem value="garnish">Garnish</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea placeholder="Additional notes about usage" />
                  </div>
                  <Button className="w-full">Record Usage</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Usage History</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {inventoryUsage.map((usage) => (
                    <div key={usage.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className="font-semibold">{usage.itemName}</div>
                          <Badge variant="outline" className="text-xs">
                            {usage.usageType}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          Used by: {usage.usedBy}
                          {usage.recipeName && ` • Recipe: ${usage.recipeName}`}
                        </div>
                        {usage.notes && (
                          <div className="text-xs text-gray-500 mt-1">{usage.notes}</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-red-600">
                          -{usage.quantityUsed} {usage.unit}
                        </div>
                        <div className="text-xs text-gray-500">
                          {format(usage.timestamp, "MMM dd, HH:mm")}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kitchen Stations Tab */}
        <TabsContent value="stations" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Kitchen Station Management</h3>
            <Button className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Station
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kitchenStations.map((station) => {
              const StationIcon = getStationIcon(station.type);
              return (
                <Card key={station.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <StationIcon className="h-5 w-5" />
                        {station.name}
                      </CardTitle>
                      <Badge className={getStatusColor(station.status)}>
                        {station.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 capitalize">{station.type} Station</div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {station.assignedChef && (
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{station.assignedChef}</span>
                      </div>
                    )}

                    {station.temperature && (
                      <div className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{station.temperature}°C</span>
                      </div>
                    )}

                    {station.currentBatch && (
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">Batch #{station.currentBatch}</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Efficiency</span>
                        <span className="font-medium">{station.efficiency}%</span>
                      </div>
                      <Progress value={station.efficiency} className="h-2" />
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Settings className="h-3 w-3 mr-1" />
                        Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Usage Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center text-gray-500">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                    <p>Usage charts will be displayed here</p>
                    <p className="text-sm">Integration with charting library required</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Efficiency Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <div className="text-center text-gray-500">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                    <p>Efficiency trends will be displayed here</p>
                    <p className="text-sm">Integration with charting library required</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Top Used Ingredients</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {inventoryUsage.reduce((acc: any[], usage) => {
                    const existing = acc.find(item => item.itemName === usage.itemName);
                    if (existing) {
                      existing.totalUsed += usage.quantityUsed;
                    } else {
                      acc.push({ itemName: usage.itemName, totalUsed: usage.quantityUsed, unit: usage.unit });
                    }
                    return acc;
                  }, []).sort((a, b) => b.totalUsed - a.totalUsed).slice(0, 5).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{item.itemName}</span>
                      <span className="font-medium">{item.totalUsed} {item.unit}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Station Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {kitchenStations.sort((a, b) => b.efficiency - a.efficiency).map((station) => (
                    <div key={station.id} className="flex justify-between text-sm">
                      <span>{station.name}</span>
                      <span className="font-medium">{station.efficiency}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Batch Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {Math.round((bulkBatches.filter(b => b.status === 'completed').length / bulkBatches.length) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">
                    {bulkBatches.filter(b => b.status === 'completed').length} of {bulkBatches.length} batches completed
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