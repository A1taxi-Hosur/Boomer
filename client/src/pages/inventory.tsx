import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Plus, AlertTriangle, Package, Edit, TrendingDown } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Inventory, InsertInventory } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function Inventory() {
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Inventory | null>(null);
  const [itemForm, setItemForm] = useState<InsertInventory>({
    itemName: "",
    currentStock: "0",
    minStock: "0",
    unit: "kg",
    cost: "0",
  });
  const { toast } = useToast();

  const { data: inventory = [], isLoading } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: lowStockItems = [] } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory/low-stock"],
  });

  const createInventoryMutation = useMutation({
    mutationFn: async (itemData: InsertInventory) => {
      await apiRequest("POST", "/api/inventory", itemData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory/low-stock"] });
      toast({ title: "Inventory item created successfully" });
      setIsAddItemOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create inventory item", variant: "destructive" });
    },
  });

  const updateInventoryMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<InsertInventory> }) => {
      await apiRequest("PATCH", `/api/inventory/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory/low-stock"] });
      toast({ title: "Inventory item updated successfully" });
      setEditingItem(null);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update inventory item", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setItemForm({
      itemName: "",
      currentStock: "0",
      minStock: "0",
      unit: "kg",
      cost: "0",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.itemName || !itemForm.currentStock || !itemForm.minStock || !itemForm.cost) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    if (editingItem) {
      updateInventoryMutation.mutate({
        id: editingItem.id,
        updates: itemForm,
      });
    } else {
      createInventoryMutation.mutate(itemForm);
    }
  };

  const handleEdit = (item: Inventory) => {
    setEditingItem(item);
    setItemForm({
      itemName: item.itemName,
      currentStock: item.currentStock,
      minStock: item.minStock,
      unit: item.unit,
      cost: item.cost,
    });
    setIsAddItemOpen(true);
  };

  const handleCloseDialog = () => {
    setIsAddItemOpen(false);
    setEditingItem(null);
    resetForm();
  };

  const getStockStatus = (current: string, minimum: string) => {
    const currentStock = parseFloat(current);
    const minStock = parseFloat(minimum);
    
    if (currentStock <= minStock) {
      return { status: "critical", color: "bg-red-500", label: "Critical" };
    } else if (currentStock <= minStock * 1.5) {
      return { status: "low", color: "bg-yellow-500", label: "Low" };
    } else {
      return { status: "good", color: "bg-green-500", label: "Good" };
    }
  };

  const getStockPercentage = (current: string, minimum: string) => {
    const currentStock = parseFloat(current);
    const minStock = parseFloat(minimum);
    const maxStock = minStock * 3; // Assume max stock is 3x minimum
    return Math.min((currentStock / maxStock) * 100, 100);
  };

  const totalInventoryValue = inventory.reduce((sum, item) => {
    return sum + (parseFloat(item.currentStock) * parseFloat(item.cost));
  }, 0);

  const units = ["kg", "ltr", "pcs", "gm", "ml", "bottles", "cans", "packets"];

  return (
    <>
      <Header title="Inventory Management" />
      <main className="flex-1 overflow-auto p-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Items</p>
                  <p className="text-2xl font-bold text-gray-900">{inventory.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="text-blue-600 h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Low Stock Items</p>
                  <p className="text-2xl font-bold text-gray-900">{lowStockItems.length}</p>
                  <p className="text-sm text-red-600">Need attention</p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="text-red-600 h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Inventory Value</p>
                  <p className="text-2xl font-bold text-gray-900">₹{totalInventoryValue.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">Current stock value</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="text-green-600 h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              <strong>{lowStockItems.length} items</strong> are running low on stock and need restocking:
              <span className="ml-2">
                {lowStockItems.map(item => item.itemName).join(", ")}
              </span>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Inventory Items</h1>
          <Dialog open={isAddItemOpen} onOpenChange={handleCloseDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? "Edit Inventory Item" : "Add New Inventory Item"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="itemName">Item Name *</Label>
                  <Input
                    id="itemName"
                    value={itemForm.itemName}
                    onChange={(e) => setItemForm({ ...itemForm, itemName: e.target.value })}
                    placeholder="Enter item name"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="currentStock">Current Stock *</Label>
                    <Input
                      id="currentStock"
                      type="number"
                      step="0.001"
                      min="0"
                      value={itemForm.currentStock}
                      onChange={(e) => setItemForm({ ...itemForm, currentStock: e.target.value })}
                      placeholder="0"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="minStock">Minimum Stock *</Label>
                    <Input
                      id="minStock"
                      type="number"
                      step="0.001"
                      min="0"
                      value={itemForm.minStock}
                      onChange={(e) => setItemForm({ ...itemForm, minStock: e.target.value })}
                      placeholder="0"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="unit">Unit *</Label>
                    <select
                      id="unit"
                      value={itemForm.unit}
                      onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      required
                    >
                      {units.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="cost">Cost per Unit *</Label>
                    <Input
                      id="cost"
                      type="number"
                      step="0.01"
                      min="0"
                      value={itemForm.cost}
                      onChange={(e) => setItemForm({ ...itemForm, cost: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    type="submit"
                    disabled={createInventoryMutation.isPending || updateInventoryMutation.isPending}
                  >
                    {createInventoryMutation.isPending || updateInventoryMutation.isPending
                      ? "Saving..."
                      : editingItem
                      ? "Update Item"
                      : "Create Item"}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCloseDialog}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Inventory Items</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                    </div>
                    <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>
            ) : inventory.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No inventory items found</p>
                <p className="text-sm">Add your first inventory item to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {inventory.map((item) => {
                  const stockStatus = getStockStatus(item.currentStock, item.minStock);
                  const stockPercentage = getStockPercentage(item.currentStock, item.minStock);
                  const itemValue = parseFloat(item.currentStock) * parseFloat(item.cost);

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center justify-between p-4 border rounded-lg transition-colors",
                        stockStatus.status === "critical" && "border-red-200 bg-red-50",
                        stockStatus.status === "low" && "border-yellow-200 bg-yellow-50"
                      )}
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{item.itemName}</h3>
                          <Badge
                            className={cn(
                              "text-xs",
                              stockStatus.status === "critical" && "bg-red-100 text-red-800",
                              stockStatus.status === "low" && "bg-yellow-100 text-yellow-800",
                              stockStatus.status === "good" && "bg-green-100 text-green-800"
                            )}
                          >
                            {stockStatus.label}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <p className="text-xs text-gray-400">Current Stock</p>
                            <p className="font-medium">
                              {item.currentStock} {item.unit}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Minimum Stock</p>
                            <p className="font-medium">
                              {item.minStock} {item.unit}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Cost per Unit</p>
                            <p className="font-medium">₹{item.cost}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Total Value</p>
                            <p className="font-medium">₹{itemValue.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                            <span>Stock Level</span>
                            <span>{stockPercentage.toFixed(0)}%</span>
                          </div>
                          <Progress value={stockPercentage} className="h-2" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
