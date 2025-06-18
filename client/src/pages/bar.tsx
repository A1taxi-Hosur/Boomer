import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Wine, Package, TrendingUp, AlertTriangle } from "lucide-react";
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
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Inventory, InsertInventory } from "shared/schema";

export default function BarManagement() {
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
      return await apiRequest("/api/inventory", {
        method: "POST",
        body: JSON.stringify(drinkData),
      });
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

  const barStats = {
    totalDrinks: barItems.length,
    lowStock: barItems.filter(item => parseFloat(item.currentStock) <= parseFloat(item.minStock)).length,
    outOfStock: barItems.filter(item => parseFloat(item.currentStock) === 0).length,
    totalValue: barItems.reduce((sum, item) => sum + (parseFloat(item.cost) * parseFloat(item.currentStock)), 0)
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bar Management</h1>
          <p className="text-gray-500">Manage your bar inventory, drinks, and stock levels</p>
        </div>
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

      {/* Bar Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Wine className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Drinks</p>
                <p className="text-2xl font-bold">{barStats.totalDrinks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Low Stock</p>
                <p className="text-2xl font-bold">{barStats.lowStock}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Out of Stock</p>
                <p className="text-2xl font-bold">{barStats.outOfStock}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Inventory Value</p>
                <p className="text-2xl font-bold">₹{barStats.totalValue.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bar Inventory Table */}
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
    </div>
  );
}