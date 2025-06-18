import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Minus, Plus, Printer, ShoppingCart, X } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MenuItem, MenuCategory, Table, CreateOrderWithItems } from "@shared/schema";
import type { CartItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  tableId?: number;
  onOrderCreated?: (orderId: number) => void;
}

export default function OrderModal({ isOpen, onClose, tableId, onOrderCreated }: OrderModalProps) {
  const [selectedTable, setSelectedTable] = useState<number | undefined>(tableId);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<"dine_in" | "takeaway" | "delivery">("dine_in");
  const [notes, setNotes] = useState("");
  const { toast } = useToast();

  const { data: categories = [] } = useQuery<MenuCategory[]>({
    queryKey: ["/api/menu-categories"],
    enabled: isOpen,
  });

  const { data: menuItems = [] } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items", selectedCategory],
    enabled: isOpen,
  });

  const { data: tables = [] } = useQuery<Table[]>({
    queryKey: ["/api/tables"],
    enabled: isOpen,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: CreateOrderWithItems) => {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) {
        throw new Error("Failed to create order");
      }
      return response.json();
    },
    onSuccess: (order) => {
      toast({ title: "Order created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      onOrderCreated?.(order.id);
      handleClose();
    },
    onError: () => {
      toast({ title: "Failed to create order", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  useEffect(() => {
    setSelectedTable(tableId);
  }, [tableId]);

  const filteredMenuItems = selectedCategory
    ? menuItems.filter((item) => item.categoryId === selectedCategory)
    : menuItems;

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find((cartItem) => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map((cartItem) =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, {
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: 1,
      }]);
    }
  };

  const updateQuantity = (itemId: number, change: number) => {
    setCart(cart.map((item) => {
      if (item.id === itemId) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter((item) => item.quantity > 0));
  };

  const removeFromCart = (itemId: number) => {
    setCart(cart.filter((item) => item.id !== itemId));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      toast({ title: "Please add items to the order", variant: "destructive" });
      return;
    }

    const orderData: CreateOrderWithItems = {
      tableId: selectedTable,
      customerName: customerName || undefined,
      customerPhone: customerPhone || undefined,
      orderType,
      subtotal: subtotal.toString(),
      tax: tax.toString(),
      total: total.toString(),
      items: cart.map((item) => ({
        menuItemId: item.id,
        quantity: item.quantity,
        price: item.price,
        notes: item.notes,
      })),
      notes: notes || undefined,
    };

    createOrderMutation.mutate(orderData);
  };

  const handleClose = () => {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setNotes("");
    setSelectedTable(undefined);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0">
        <div className="flex h-full">
          {/* Menu Items Section */}
          <div className="w-2/3 border-r border-gray-200">
            <DialogHeader className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-lg font-semibold">Create New Order</DialogTitle>
                <Button variant="ghost" size="icon" onClick={handleClose}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <Tabs
                value={selectedCategory?.toString()}
                onValueChange={(value) => setSelectedCategory(Number(value))}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-3">
                  {categories.slice(0, 3).map((category) => (
                    <TabsTrigger key={category.id} value={category.id.toString()}>
                      {category.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </DialogHeader>

            <div className="p-6 overflow-y-auto" style={{ height: "calc(90vh - 200px)" }}>
              <div className="grid grid-cols-2 gap-4">
                {filteredMenuItems.map((item) => (
                  <Card
                    key={item.id}
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => addToCart(item)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-gray-900">{item.name}</h4>
                        <span className="text-primary font-semibold">₹{item.price}</span>
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-500 mb-2">{item.description}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          {categories.find(c => c.id === item.categoryId)?.name}
                        </span>
                        <div className="flex items-center space-x-2">
                          <div className={cn(
                            "w-3 h-3 rounded-full",
                            item.isAvailable ? "bg-green-500" : "bg-red-500"
                          )} />
                          <span className="text-xs text-gray-500">
                            {item.isAvailable ? "Available" : "Out of Stock"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary Section */}
          <div className="w-1/3 bg-gray-50 flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-4">Order Summary</h4>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="orderType">Order Type</Label>
                  <Select value={orderType} onValueChange={(value: any) => setOrderType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dine_in">Dine In</SelectItem>
                      <SelectItem value="takeaway">Takeaway</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {orderType === "dine_in" && (
                  <div>
                    <Label htmlFor="table">Table</Label>
                    <Select
                      value={selectedTable?.toString()}
                      onValueChange={(value) => setSelectedTable(Number(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Table" />
                      </SelectTrigger>
                      <SelectContent>
                        {tables
                          .filter((table) => table.status === "available" || table.id === selectedTable)
                          .map((table) => (
                            <SelectItem key={table.id} value={table.id.toString()}>
                              Table {table.number}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="customerName">Customer Name (Optional)</Label>
                  <Input
                    id="customerName"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>

                <div>
                  <Label htmlFor="customerPhone">Customer Phone (Optional)</Label>
                  <Input
                    id="customerPhone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
              <div className="space-y-3">
                {cart.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No items added yet</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <Card key={item.id}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-sm text-gray-500">₹{item.price} each</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => updateQuantity(item.id, -1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => updateQuantity(item.id, 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-red-500 hover:text-red-700"
                              onClick={() => removeFromCart(item.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 space-y-4">
              <div>
                <Label htmlFor="notes">Order Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special instructions..."
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">Subtotal:</span>
                  <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Tax (5%):</span>
                  <span className="text-sm">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={cart.length === 0}
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print KOT
                </Button>
                <Button
                  className="w-full"
                  onClick={handlePlaceOrder}
                  disabled={cart.length === 0 || createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? "Placing Order..." : "Place Order"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
