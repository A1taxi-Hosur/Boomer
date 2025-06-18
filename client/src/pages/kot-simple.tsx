import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Clock, 
  ChefHat, 
  CheckCircle, 
  PlayCircle,
  RotateCcw,
  Users,
  Utensils
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Order, OrderItem, MenuItem } from "@shared/schema";
import { cn } from "@/lib/utils";

type OrderWithItems = Order & { 
  items: (OrderItem & { menuItem: MenuItem })[] 
};

export default function KOTSimple() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { toast } = useToast();

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-refresh orders every 15 seconds for real-time updates
  const { data: orders = [], refetch } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    refetchInterval: 15000,
    staleTime: 5000,
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: string }) => {
      await apiRequest("PATCH", `/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Order status updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update order status", variant: "destructive" });
    },
  });

  // Filter orders that need kitchen attention
  const pendingOrders = orders.filter(order => order.status === "pending");
  const preparingOrders = orders.filter(order => order.status === "preparing");
  const readyOrders = orders.filter(order => order.status === "ready");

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

  const OrderCard = ({ order }: { order: Order }) => {
    const { data: orderDetails, isLoading } = useQuery<OrderWithItems>({
      queryKey: ["/api/orders", order.id],
      queryFn: async () => {
        const response = await apiRequest("GET", `/api/orders/${order.id}`);
        return response.json();
      },
      staleTime: 10000,
    });

    const elapsedTime = getElapsedTime(order.createdAt);
    const isUrgent = order.createdAt && 
      (currentTime.getTime() - new Date(order.createdAt).getTime()) / 1000 / 60 > 15;

    return (
      <Card className={cn(
        "border-2 transition-all duration-200 shadow-lg",
        order.status === "pending" && "border-red-200 bg-red-50",
        order.status === "preparing" && "border-yellow-200 bg-yellow-50",
        order.status === "ready" && "border-green-200 bg-green-50",
        isUrgent && order.status !== "ready" && "ring-4 ring-red-400 animate-pulse"
      )}>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-md">
                <span className="font-bold text-xl text-gray-900">
                  {order.tableId ? `T${order.tableId}` : "TO"}
                </span>
              </div>
              <div>
                <CardTitle className="text-2xl font-bold">{order.orderNumber}</CardTitle>
                <p className="text-lg text-gray-600">
                  {order.tableId ? `Table ${order.tableId}` : "Takeaway"}
                  {order.customerName && ` - ${order.customerName}`}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="h-6 w-6" />
                <span className="font-bold text-xl">{elapsedTime}</span>
              </div>
              <p className="text-sm text-gray-500">{formatTime(order.createdAt)}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Order Items */}
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            </div>
          ) : orderDetails ? (
            <div className="space-y-3">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-4 bg-white rounded-lg border shadow-sm">
                  <div className="flex-1">
                    <p className="font-semibold text-lg">{item.menuItem?.name || "Unknown Item"}</p>
                    <p className="text-lg font-medium text-blue-600">Quantity: {item.quantity}</p>
                    {item.notes && (
                      <p className="text-sm text-orange-700 mt-2 font-medium p-2 bg-orange-100 rounded">
                        <strong>Special Note:</strong> {item.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              Loading order details...
            </div>
          )}

          {/* Order Notes */}
          {order.notes && (
            <Alert className="border-orange-200 bg-orange-50">
              <AlertDescription className="text-orange-800 font-medium">
                <strong>Customer Note:</strong> {order.notes}
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons - Large and Easy to Use */}
          <div className="pt-4 space-y-3">
            {order.status === "pending" && (
              <Button
                onClick={() => updateOrderStatusMutation.mutate({ orderId: order.id, status: "preparing" })}
                disabled={updateOrderStatusMutation.isPending}
                className="w-full h-16 text-xl font-bold bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <PlayCircle className="h-8 w-8 mr-3" />
                START COOKING
              </Button>
            )}

            {order.status === "preparing" && (
              <div className="space-y-3">
                <Button
                  onClick={() => updateOrderStatusMutation.mutate({ orderId: order.id, status: "ready" })}
                  disabled={updateOrderStatusMutation.isPending}
                  className="w-full h-16 text-xl font-bold bg-green-600 hover:bg-green-700"
                  size="lg"
                >
                  <CheckCircle className="h-8 w-8 mr-3" />
                  MARK READY
                </Button>
                <Button
                  onClick={() => updateOrderStatusMutation.mutate({ orderId: order.id, status: "pending" })}
                  disabled={updateOrderStatusMutation.isPending}
                  variant="outline"
                  className="w-full h-12 text-lg font-semibold border-2"
                  size="lg"
                >
                  <RotateCcw className="h-6 w-6 mr-2" />
                  Reset to Pending
                </Button>
              </div>
            )}

            {order.status === "ready" && (
              <div className="space-y-3">
                <div className="text-center p-4 bg-green-100 rounded-lg">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <p className="text-xl font-bold text-green-800">ORDER READY FOR PICKUP</p>
                </div>
                <Button
                  onClick={() => updateOrderStatusMutation.mutate({ orderId: order.id, status: "preparing" })}
                  disabled={updateOrderStatusMutation.isPending}
                  variant="outline"
                  className="w-full h-12 text-lg font-semibold border-2"
                  size="lg"
                >
                  <RotateCcw className="h-6 w-6 mr-2" />
                  Back to Cooking
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <ChefHat className="h-12 w-12 text-orange-600" />
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Kitchen Orders</h1>
                <p className="text-xl text-gray-600">Real-time order management for kitchen staff</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">{currentTime.toLocaleTimeString()}</p>
              <p className="text-lg text-gray-600">{currentTime.toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold text-red-600 mb-2">{pendingOrders.length}</div>
              <div className="text-xl font-semibold text-red-800">New Orders</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold text-yellow-600 mb-2">{preparingOrders.length}</div>
              <div className="text-xl font-semibold text-yellow-800">Cooking</div>
            </CardContent>
          </Card>
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">{readyOrders.length}</div>
              <div className="text-xl font-semibold text-green-800">Ready</div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Grid */}
        <div className="space-y-8">
          {/* Pending Orders */}
          {pendingOrders.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-red-600 mb-4 flex items-center">
                <Users className="h-8 w-8 mr-3" />
                New Orders ({pendingOrders.length})
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {pendingOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* Preparing Orders */}
          {preparingOrders.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-yellow-600 mb-4 flex items-center">
                <Utensils className="h-8 w-8 mr-3" />
                Currently Cooking ({preparingOrders.length})
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {preparingOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* Ready Orders */}
          {readyOrders.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-green-600 mb-4 flex items-center">
                <CheckCircle className="h-8 w-8 mr-3" />
                Ready for Pickup ({readyOrders.length})
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {readyOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* No Orders */}
          {orders.length === 0 && (
            <div className="text-center py-16">
              <ChefHat className="h-24 w-24 text-gray-400 mx-auto mb-4" />
              <h3 className="text-3xl font-bold text-gray-500 mb-2">No Orders</h3>
              <p className="text-xl text-gray-400">All caught up! No orders in the kitchen queue.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}