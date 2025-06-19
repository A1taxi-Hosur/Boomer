import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Clock, User, Phone, MapPin, CheckCircle, AlertCircle, Timer, Wine, Coffee, Zap } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Order, OrderItem, MenuItem } from "shared/schema";
import { format } from "date-fns";

interface OrderWithItems extends Order {
  items: (OrderItem & { menuItem: MenuItem })[];
}

const statusColors = {
  pending: "bg-yellow-500",
  preparing: "bg-blue-500", 
  ready: "bg-green-500",
  served: "bg-gray-500"
};

const statusIcons = {
  pending: AlertCircle,
  preparing: Timer,
  ready: CheckCircle,
  served: CheckCircle
};

export default function BarKOT() {
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["/api/orders"],
    select: (data: OrderWithItems[]) => {
      // Filter orders that contain bar items (drinks, cocktails)
      return data.filter(order => 
        order.items.some(item => 
          item.menuItem.name.toLowerCase().includes('beer') ||
          item.menuItem.name.toLowerCase().includes('wine') ||
          item.menuItem.name.toLowerCase().includes('whiskey') ||
          item.menuItem.name.toLowerCase().includes('vodka') ||
          item.menuItem.name.toLowerCase().includes('rum') ||
          item.menuItem.name.toLowerCase().includes('gin') ||
          item.menuItem.name.toLowerCase().includes('cocktail') ||
          item.menuItem.name.toLowerCase().includes('martini') ||
          item.menuItem.name.toLowerCase().includes('mojito') ||
          item.menuItem.name.toLowerCase().includes('lassi') ||
          item.menuItem.name.toLowerCase().includes('drink')
        )
      ).map(order => ({
        ...order,
        items: order.items.filter(item => 
          item.menuItem.name.toLowerCase().includes('beer') ||
          item.menuItem.name.toLowerCase().includes('wine') ||
          item.menuItem.name.toLowerCase().includes('whiskey') ||
          item.menuItem.name.toLowerCase().includes('vodka') ||
          item.menuItem.name.toLowerCase().includes('rum') ||
          item.menuItem.name.toLowerCase().includes('gin') ||
          item.menuItem.name.toLowerCase().includes('cocktail') ||
          item.menuItem.name.toLowerCase().includes('martini') ||
          item.menuItem.name.toLowerCase().includes('mojito') ||
          item.menuItem.name.toLowerCase().includes('lassi') ||
          item.menuItem.name.toLowerCase().includes('drink')
        )
      })).filter(order => order.items.length > 0);
    }
  });

  const updateItemStatusMutation = useMutation({
    mutationFn: async ({ itemId, status }: { itemId: number; status: string }) => {
      const response = await fetch(`/api/order-items/${itemId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Failed to update item status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Status Updated",
        description: "Item status has been updated successfully.",
      });
    }
  });

  const markOrderReadyMutation = useMutation({
    mutationFn: async (orderId: number) => {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ready" })
      });
      if (!response.ok) throw new Error('Failed to update order status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order Ready",
        description: "Order marked as ready for serving!",
      });
    }
  });

  const handleItemStatusUpdate = (itemId: number, status: string) => {
    updateItemStatusMutation.mutate({ itemId, status });
  };

  const handleMarkOrderReady = (orderId: number) => {
    markOrderReadyMutation.mutate(orderId);
  };

  const getOrderTime = (createdAt: Date | null) => {
    if (!createdAt) return "Unknown";
    const orderTime = new Date(createdAt);
    const diffMinutes = Math.floor((currentTime.getTime() - orderTime.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return `${hours}h ${minutes}m ago`;
  };

  const getOrderPriority = (createdAt: Date | null) => {
    if (!createdAt) return "normal";
    const diffMinutes = Math.floor((currentTime.getTime() - new Date(createdAt).getTime()) / (1000 * 60));
    if (diffMinutes > 15) return "urgent";
    if (diffMinutes > 10) return "high";
    return "normal";
  };

  const priorityColors = {
    urgent: "border-red-500 bg-red-50",
    high: "border-orange-500 bg-orange-50", 
    normal: "border-gray-200"
  };

  const getDrinkIcon = (itemName: string) => {
    const name = itemName.toLowerCase();
    if (name.includes('coffee') || name.includes('tea')) return Coffee;
    if (name.includes('wine') || name.includes('cocktail') || name.includes('martini') || name.includes('mojito')) return Wine;
    return Coffee;
  };

  const getCompletionPercentage = (items: (OrderItem & { menuItem: MenuItem })[]) => {
    const completedItems = items.filter(item => item.status === 'ready' || item.status === 'served').length;
    return items.length > 0 ? Math.round((completedItems / items.length) * 100) : 0;
  };

  const pendingOrders = orders.filter(order => order.status === "pending" || order.status === "preparing");
  const readyOrders = orders.filter(order => order.status === "ready");
  const completedOrders = orders.filter(order => order.status === "served");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading bar orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Wine className="h-8 w-8" />
              Bar KOT System
            </h1>
            <p className="text-blue-100 mt-2">Manage drink orders and cocktail preparations</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono">
              {format(currentTime, "HH:mm:ss")}
            </div>
            <div className="text-blue-100">
              {format(currentTime, "MMM dd, yyyy")}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-800">Pending Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-900">{pendingOrders.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Preparing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">
              {orders.filter(order => order.status === "preparing").length}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Ready to Serve</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{readyOrders.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-gray-50 border-gray-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-800">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{completedOrders.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Management */}
      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Active Orders ({pendingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="ready" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Ready to Serve ({readyOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Completed ({completedOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <ScrollArea className="h-[600px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 pr-4">
              {pendingOrders.map((order) => {
                const priority = getOrderPriority(order.createdAt);
                const completion = getCompletionPercentage(order.items);
                const StatusIcon = statusIcons[order.status as keyof typeof statusIcons];
                
                return (
                  <Card key={order.id} className={`${priorityColors[priority]} hover:shadow-lg transition-shadow`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-bold text-gray-900">
                          {order.orderNumber}
                        </CardTitle>
                        <Badge 
                          variant="secondary" 
                          className={`${statusColors[order.status as keyof typeof statusColors]} text-white`}
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {order.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {getOrderTime(order.createdAt)}
                        </div>
                        {order.tableId && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            Table {order.tableId}
                          </div>
                        )}
                      </div>
                      {order.customerName && (
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {order.customerName}
                          </div>
                          {order.customerPhone && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-4 w-4" />
                              {order.customerPhone}
                            </div>
                          )}
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Completion</span>
                          <span>{completion}%</span>
                        </div>
                        <Progress value={completion} className="h-2" />
                      </div>

                      {/* Order Items */}
                      <div className="space-y-3">
                        {order.items.map((item) => {
                          const DrinkIcon = getDrinkIcon(item.menuItem.name);
                          return (
                            <div key={item.id} className="bg-white p-3 rounded-lg border">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <DrinkIcon className="h-4 w-4 text-gray-500" />
                                  <span className="font-medium">{item.menuItem.name}</span>
                                  <Badge variant="outline">Qty: {item.quantity}</Badge>
                                </div>
                                <Badge 
                                  variant="secondary"
                                  className={`${statusColors[item.status as keyof typeof statusColors]} text-white`}
                                >
                                  {item.status}
                                </Badge>
                              </div>
                              {item.notes && (
                                <p className="text-sm text-gray-600 mb-2 bg-yellow-50 p-2 rounded">
                                  <strong>Special Notes:</strong> {item.notes}
                                </p>
                              )}
                              <div className="flex gap-2">
                                {item.status === 'pending' && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleItemStatusUpdate(item.id, 'preparing')}
                                    className="bg-blue-600 hover:bg-blue-700"
                                  >
                                    Start Preparing
                                  </Button>
                                )}
                                {item.status === 'preparing' && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleItemStatusUpdate(item.id, 'ready')}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    Mark Ready
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Order Actions */}
                      <Separator />
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="flex-1" onClick={() => setSelectedOrder(order)}>
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Order Details - {order.orderNumber}</DialogTitle>
                            </DialogHeader>
                            {selectedOrder && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div><strong>Customer:</strong> {selectedOrder.customerName || 'Walk-in'}</div>
                                  <div><strong>Phone:</strong> {selectedOrder.customerPhone || 'N/A'}</div>
                                  <div><strong>Table:</strong> {selectedOrder.tableId ? `Table ${selectedOrder.tableId}` : 'Takeaway/Delivery'}</div>
                                  <div><strong>Order Type:</strong> {selectedOrder.orderType}</div>
                                  <div><strong>Status:</strong> {selectedOrder.status}</div>
                                  <div><strong>Total:</strong> ₹{selectedOrder.total}</div>
                                </div>
                                {selectedOrder.notes && (
                                  <div className="bg-yellow-50 p-3 rounded">
                                    <strong>Order Notes:</strong> {selectedOrder.notes}
                                  </div>
                                )}
                                <div className="space-y-2">
                                  <h4 className="font-semibold">Items:</h4>
                                  {selectedOrder.items.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center py-2 border-b">
                                      <div>
                                        <span className="font-medium">{item.menuItem.name}</span>
                                        <span className="text-gray-500 ml-2">x{item.quantity}</span>
                                        {item.notes && <div className="text-sm text-gray-600">{item.notes}</div>}
                                      </div>
                                      <Badge variant="secondary">{item.status}</Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        {completion === 100 && order.status !== 'ready' && (
                          <Button
                            onClick={() => handleMarkOrderReady(order.id)}
                            className="bg-green-600 hover:bg-green-700 flex-1"
                          >
                            Mark Order Ready
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            {pendingOrders.length === 0 && (
              <div className="text-center py-12">
                <Wine className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Bar Orders</h3>
                <p className="text-gray-500">All bar orders are completed or there are no new drink orders.</p>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="ready" className="space-y-4">
          <ScrollArea className="h-[600px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 pr-4">
              {readyOrders.map((order) => (
                <Card key={order.id} className="border-green-200 bg-green-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-bold">{order.orderNumber}</CardTitle>
                      <Badge className="bg-green-600 text-white">READY TO SERVE</Badge>
                    </div>
                    <div className="text-sm text-gray-600">
                      {order.tableId && `Table ${order.tableId} • `}
                      {order.customerName || 'Walk-in Customer'}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between">
                          <span>{item.menuItem.name} x{item.quantity}</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Ready
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {readyOrders.length === 0 && (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Orders Ready</h3>
                <p className="text-gray-500">No bar orders are currently ready for serving.</p>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <ScrollArea className="h-[600px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 pr-4">
              {completedOrders.map((order) => (
                <Card key={order.id} className="border-gray-200 bg-gray-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-bold">{order.orderNumber}</CardTitle>
                      <Badge variant="secondary">COMPLETED</Badge>
                    </div>
                    <div className="text-sm text-gray-600">
                      {order.tableId && `Table ${order.tableId} • `}
                      {order.customerName || 'Walk-in Customer'}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between">
                          <span className="text-gray-600">{item.menuItem.name} x{item.quantity}</span>
                          <Badge variant="secondary">Served</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {completedOrders.length === 0 && (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Completed Orders</h3>
                <p className="text-gray-500">Completed bar orders will appear here.</p>
              </div>
            )}
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}