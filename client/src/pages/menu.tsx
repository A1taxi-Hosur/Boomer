import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit, Trash2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MenuItem, MenuCategory, InsertMenuItem } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function Menu() {
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [itemForm, setItemForm] = useState<Partial<InsertMenuItem>>({
    name: "",
    description: "",
    price: "",
    categoryId: undefined,
    isAvailable: true,
    preparationTime: 0,
  });
  const { toast } = useToast();

  const { data: categories = [] } = useQuery<MenuCategory[]>({
    queryKey: ["/api/menu-categories"],
  });

  const { data: menuItems = [] } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items"],
  });

  const { data: inventory = [] } = useQuery<any[]>({
    queryKey: ["/api/inventory"],
  });

  // Filter inventory to show only alcohol and cocktail-related items
  const barInventory = inventory.filter(item => 
    item.category === 'alcohol' || 
    item.category === 'cocktail' || 
    item.itemName?.toLowerCase().includes('whiskey') ||
    item.itemName?.toLowerCase().includes('vodka') ||
    item.itemName?.toLowerCase().includes('rum') ||
    item.itemName?.toLowerCase().includes('gin') ||
    item.itemName?.toLowerCase().includes('beer') ||
    item.itemName?.toLowerCase().includes('wine') ||
    item.itemName?.toLowerCase().includes('cocktail') ||
    item.itemName?.toLowerCase().includes('mixer')
  );

  const createMenuItemMutation = useMutation({
    mutationFn: async (itemData: InsertMenuItem) => {
      await apiRequest("POST", "/api/menu-items", itemData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu-items"] });
      toast({ title: "Menu item created successfully" });
      setIsAddItemOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create menu item", variant: "destructive" });
    },
  });

  const updateMenuItemMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<InsertMenuItem> }) => {
      await apiRequest("PATCH", `/api/menu-items/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu-items"] });
      toast({ title: "Menu item updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update menu item", variant: "destructive" });
    },
  });

  const filteredItems = selectedCategory === "all" 
    ? menuItems 
    : menuItems.filter(item => item.categoryId === Number(selectedCategory));

  const resetForm = () => {
    setItemForm({
      name: "",
      description: "",
      price: "",
      categoryId: undefined,
      isAvailable: true,
      preparationTime: 0,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name || !itemForm.price || !itemForm.categoryId) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const itemData: InsertMenuItem = {
      name: itemForm.name,
      description: itemForm.description || null,
      price: itemForm.price,
      categoryId: itemForm.categoryId,
      isAvailable: itemForm.isAvailable ?? true,
      imageUrl: null,
      preparationTime: itemForm.preparationTime || 0,
    };

    createMenuItemMutation.mutate(itemData);
  };

  const toggleAvailability = (itemId: number, isAvailable: boolean) => {
    updateMenuItemMutation.mutate({
      id: itemId,
      updates: { isAvailable },
    });
  };

  const getCategoryName = (categoryId: number | null) => {
    if (!categoryId) return "Uncategorized";
    return categories.find(cat => cat.id === categoryId)?.name || "Unknown";
  };

  return (
    <>
      <Header title="Menu Management" />
      <main className="flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Menu Items</h1>
          <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Menu Item</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                    placeholder="Enter item name"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={itemForm.description || ""}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                    placeholder="Enter item description"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="price">Price *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={itemForm.categoryId?.toString()}
                    onValueChange={(value) => setItemForm({ ...itemForm, categoryId: Number(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="preparationTime">Preparation Time (minutes)</Label>
                  <Input
                    id="preparationTime"
                    type="number"
                    min="0"
                    value={itemForm.preparationTime || 0}
                    onChange={(e) => setItemForm({ ...itemForm, preparationTime: Number(e.target.value) })}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="isAvailable"
                    checked={Boolean(itemForm.isAvailable)}
                    onCheckedChange={(checked) => setItemForm({ ...itemForm, isAvailable: checked })}
                  />
                  <Label htmlFor="isAvailable">Available</Label>
                </div>

                <div className="flex space-x-2">
                  <Button type="submit" disabled={createMenuItemMutation.isPending}>
                    {createMenuItemMutation.isPending ? "Creating..." : "Create Item"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsAddItemOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="food" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="food">Food Menu</TabsTrigger>
            <TabsTrigger value="bar">Bar Menu</TabsTrigger>
          </TabsList>
          
          <TabsContent value="food">
            <Card>
              <CardHeader>
                <CardTitle>Food Menu Items</CardTitle>
                <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
                  <TabsList>
                    <TabsTrigger value="all">All Items</TabsTrigger>
                    {categories.map((category) => (
                      <TabsTrigger key={category.id} value={category.id.toString()}>
                        {category.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredItems.length === 0 ? (
                    <div className="col-span-full text-center text-gray-500 py-8">
                      <p>No menu items found</p>
                    </div>
                  ) : (
                    filteredItems.map((item) => (
                      <Card key={item.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-900">{item.name}</h3>
                            <div className="flex items-center space-x-1">
                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:text-red-700">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {item.description && (
                            <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                          )}

                          <div className="flex justify-between items-center mb-2">
                            <span className="text-lg font-bold text-primary">₹{item.price}</span>
                            <Badge variant="outline">{getCategoryName(item.categoryId)}</Badge>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                              Prep: {item.preparationTime}min
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={Boolean(item.isAvailable)}
                                onCheckedChange={(checked) => toggleAvailability(item.id, checked)}
                                disabled={updateMenuItemMutation.isPending}
                              />
                              <span className="text-xs text-gray-500">
                                {item.isAvailable ? "Available" : "Unavailable"}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bar">
            <Card>
              <CardHeader>
                <CardTitle>Bar Menu & Inventory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {barInventory.length === 0 ? (
                    <div className="col-span-full text-center text-gray-500 py-8">
                      <p>No alcoholic beverages or cocktail ingredients found</p>
                    </div>
                  ) : (
                    barInventory.map((item) => (
                      <Card key={item.id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-900">{item.itemName}</h3>
                            <Badge variant={item.category === 'alcohol' ? 'default' : 'secondary'}>
                              {item.category}
                            </Badge>
                          </div>

                          <div className="flex justify-between items-center mb-2">
                            <span className="text-lg font-bold text-primary">₹{item.costPerUnit}</span>
                            <span className="text-sm text-gray-600">{item.unit}</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                              Stock: {item.currentStock}
                            </div>
                            <div className={cn(
                              "text-xs px-2 py-1 rounded",
                              item.currentStock <= item.minimumStock 
                                ? "bg-red-100 text-red-800" 
                                : "bg-green-100 text-green-800"
                            )}>
                              {item.currentStock <= item.minimumStock ? "Low Stock" : "In Stock"}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
