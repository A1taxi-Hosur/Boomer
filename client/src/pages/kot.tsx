import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Clock, 
  ChefHat, 
  CheckCircle, 
  AlertTriangle, 
  Timer, 
  Users,
  Utensils,
  PlayCircle,
  Pause,
  RotateCcw
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Order, OrderItem, MenuItem } from "@shared/schema";
import { cn } from "@/lib/utils";

type OrderWithItems = Order & { 
  items: (OrderItem & { menuItem: MenuItem })[] 
};

export default function KOT() {
  const [selectedTab, setSelectedTab] = useState("pending");
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-refresh orders every 10 seconds
  const { data: orders = [], refetch } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: string }) => {
      await apiRequest("PATCH", `/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Order status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update order status", variant: "destructive" });
    },
  });

  const updateOrderItemStatusMutation = useMutation({
    mutationFn: async ({ itemId, status }: { itemId: number; status: string }) => {
      await apiRequest("PATCH", `/api/order-items/${itemId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: () => {
      toast({ title: "Failed to update item status", variant: "destructive" });
    },
  });

  // Get detailed order information
  const getOrderWithItems = async (orderId: number): Promise<OrderWithItems | null> => {
    try {
      const response = await apiRequest("GET", `/api/orders/${orderId}`);
      return await response.json();
    } catch (error) {
      return null;
    }
  };

  // Filter orders by status
  const pendingOrders = orders.filter(order => order.status === "pending");
  const preparingOrders = orders.filter(order => order.status === "preparing");
  const readyOrders = orders.filter(order => order.status === "ready");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-red-100 text-red-800 border-red-200";
      case "preparing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "ready":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getElapsedTime = (createdAt: Date | null) => {
    if (!createdAt) return "0m";
    const elapsed = Math.floor((currentTime.getTime() - new Date(createdAt).getTime()) / 1000 / 60);
    return `${elapsed}m`;
  };

  const formatTime = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleStartCooking = (orderId: number) => {
    updateOrderStatusMutation.mutate({ orderId, status: "preparing" });
  };

  const handleMarkReady = (orderId: number) => {
    updateOrderStatusMutation.mutate({ orderId, status: "ready" });
  };

  const handleRestart = (orderId: number) => {
    updateOrderStatusMutation.mutate({ orderId, status: "pending" });
  };

  const OrderCard = ({ order }: { order: Order }) => {
    const [orderDetails, setOrderDetails] = useState<OrderWithItems | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
      const loadOrderDetails = async () => {
        setIsLoading(true);
        const details = await getOrderWithItems(order.id);
        setOrderDetails(details);
        setIsLoading(false);
      };
      loadOrderDetails();
    }, [order.id]);

    const elapsedTime = getElapsedTime(order.createdAt);
    const isUrgent = order.createdAt && 
      (currentTime.getTime() - new Date(order.createdAt).getTime()) / 1000 / 60 > 15;

    return (
      <Card className={cn(
        "border-2 transition-all duration-200",
        getStatusColor(order.status),
        isUrgent && order.status !== "ready" && "ring-2 ring-red-400 animate-pulse"
      )}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                <span className="font-bold text-gray-900">
                  {order.tableId ? `T${order.tableId}` : "TO"}
                </span>
              </div>
              <div>
                <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                <p className="text-sm opacity-75">
                  {order.tableId ? `Table ${order.tableId}` : "Takeaway"}
                  {order.customerName && ` - ${order.customerName}`}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2 mb-1">
                <Clock className="h-4 w-4" />
                <span className="font-semibold">{elapsedTime}</span>
                {isUrgent && <AlertTriangle className="h-4 w-4 text-red-600" />}
              </div>
              <p className="text-xs opacity-75">{formatTime(order.createdAt)}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-4 bg-white/50 rounded animate-pulse"></div>
              <div className="h-4 bg-white/50 rounded w-3/4 animate-pulse"></div>
            </div>
          ) : orderDetails?.items ? (
            <div className="space-y-3">
              {/* Order Items */}
              <div className="space-y-2">
                {orderDetails.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between bg-white/50 rounded-lg p-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{item.quantity}x</span>
                        <span className="font-semibold">{item.menuItem?.name || "Unknown Item"}</span>
                      </div>
                      {item.notes && (
                        <p className="text-sm text-gray-600 mt-1">
                          <strong>Note:</strong> {item.notes}
                        </p>
                      )}
                      {item.menuItem?.preparationTime && (
                        <div className="flex items-center space-x-1 mt-1">
                          <Timer className="h-3 w-3 text-gray-500" />
                          <span className="text-xs text-gray-500">
                            {item.menuItem.preparationTime}min prep
                          </span>
                        </div>
                      )}
                    </div>
                    <Badge variant="outline" className="ml-2">
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>

              {order.notes && (
                <Alert className="bg-yellow-50 border-yellow-200">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    <strong>Special Instructions:</strong> {order.notes}
                  </AlertDescription>
                </Alert>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-2 pt-2">
                {order.status === "pending" && (
                  <Button
                    onClick={() => handleStartCooking(order.id)}
                    disabled={updateOrderStatusMutation.isPending}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Start Cooking
                  </Button>
                )}
                
                {order.status === "preparing" && (
                  <Button
                    onClick={() => handleMarkReady(order.id)}
                    disabled={updateOrderStatusMutation.isPending}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark Ready
                  </Button>
                )}

                {(order.status === "preparing" || order.status === "ready") && (
                  <Button
                    variant="outline"
                    onClick={() => handleRestart(order.id)}
                    disabled={updateOrderStatusMutation.isPending}
                    className="border-gray-400"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500">No items found</p>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Kitchen Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center">
              <ChefHat className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Kitchen Display System</h1>
              <p className="text-gray-300">Boomer's Club - Live Orders</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">
              {currentTime.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              })}
            </p>
            <p className="text-gray-300">
              {currentTime.toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="bg-red-600 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{pendingOrders.length}</div>
            <div className="text-red-100">Pending</div>
          </div>
          <div className="bg-yellow-600 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{preparingOrders.length}</div>
            <div className="text-yellow-100">Preparing</div>
          </div>
          <div className="bg-green-600 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{readyOrders.length}</div>
            <div className="text-green-100">Ready</div>
          </div>
          <div className="bg-blue-600 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{orders.length}</div>
            <div className="text-blue-100">Total Orders</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-4 bg-gray-800 border-gray-700">
            <TabsTrigger value="pending" className="data-[state=active]:bg-red-600">
              Pending ({pendingOrders.length})
            </TabsTrigger>
            <TabsTrigger value="preparing" className="data-[state=active]:bg-yellow-600">
              Preparing ({preparingOrders.length})
            </TabsTrigger>
            <TabsTrigger value="ready" className="data-[state=active]:bg-green-600">
              Ready ({readyOrders.length})
            </TabsTrigger>
            <TabsTrigger value="all" className="data-[state=active]:bg-blue-600">
              All Orders ({orders.length})
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="pending">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {pendingOrders.length === 0 ? (
                  <div className="col-span-full text-center text-gray-400 py-12">
                    <Utensils className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-xl">No pending orders</p>
                    <p>All caught up! Great work!</p>
                  </div>
                ) : (
                  pendingOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="preparing">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {preparingOrders.length === 0 ? (
                  <div className="col-span-full text-center text-gray-400 py-12">
                    <ChefHat className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-xl">No orders being prepared</p>
                    <p>Ready to start cooking!</p>
                  </div>
                ) : (
                  preparingOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="ready">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {readyOrders.length === 0 ? (
                  <div className="col-span-full text-center text-gray-400 py-12">
                    <CheckCircle className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-xl">No orders ready</p>
                    <p>Keep cooking!</p>
                  </div>
                ) : (
                  readyOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="all">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {orders.length === 0 ? (
                  <div className="col-span-full text-center text-gray-400 py-12">
                    <Utensils className="h-16 w-16 mx-auto mb-4" />
                    <p className="text-xl">No orders today</p>
                    <p>Waiting for orders to come in...</p>
                  </div>
                ) : (
                  orders
                    .filter(order => order.status !== "served" && order.status !== "cancelled")
                    .map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </main>

      {/* Sound Notification for New Orders */}
      <audio id="newOrderSound" preload="auto">
        <source src="/notification.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}