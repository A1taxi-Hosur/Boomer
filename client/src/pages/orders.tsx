import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Printer, CheckCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import OrderModal from "@/components/order/order-modal";
import KOTPrintModal from "@/components/kot/kot-print-modal";
import type { Order, MenuItem } from "@shared/schema";
import type { KOTData } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Orders() {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isKOTPrintOpen, setIsKOTPrintOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedOrderForKOT, setSelectedOrderForKOT] = useState<Order | null>(null);
  const [kotData, setKotData] = useState<KOTData | null>(null);
  const { toast } = useToast();

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-gray-100 text-gray-800";
      case "preparing":
        return "bg-yellow-100 text-yellow-800";
      case "ready":
        return "bg-green-100 text-green-800";
      case "served":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredOrders = selectedStatus === "all" 
    ? orders 
    : orders.filter(order => order.status === selectedStatus);

  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleStatusUpdate = (orderId: number, status: string) => {
    updateOrderStatusMutation.mutate({ orderId, status });
  };

  const handlePrintKOT = async (order: Order) => {
    try {
      const response = await apiRequest("GET", `/api/orders/${order.id}`);
      const orderWithItems = await response.json();
      
      const kotData: KOTData = {
        orderNumber: order.orderNumber,
        tableNumber: order.tableId ? `${order.tableId}` : undefined,
        items: orderWithItems.items.map((item: any) => ({
          name: item.menuItem?.name || "Unknown Item",
          quantity: item.quantity,
          notes: item.notes || undefined,
        })),
        timestamp: new Date(order.createdAt || Date.now()),
        waiter: "Staff Member",
      };
      
      setKotData(kotData);
      setSelectedOrderForKOT(order);
      setIsKOTPrintOpen(true);
    } catch (error) {
      toast({ title: "Failed to load order details", variant: "destructive" });
    }
  };

  const formatTime = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-IN");
  };

  return (
    <>
      <Header title="Orders" onNewOrder={() => setIsOrderModalOpen(true)} />
      <main className="flex-1 overflow-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Management</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedStatus} onValueChange={setSelectedStatus}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({statusCounts.pending || 0})</TabsTrigger>
                <TabsTrigger value="preparing">Preparing ({statusCounts.preparing || 0})</TabsTrigger>
                <TabsTrigger value="ready">Ready ({statusCounts.ready || 0})</TabsTrigger>
                <TabsTrigger value="served">Served ({statusCounts.served || 0})</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled ({statusCounts.cancelled || 0})</TabsTrigger>
              </TabsList>

              <TabsContent value={selectedStatus} className="mt-6">
                <div className="space-y-4">
                  {filteredOrders.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <p>No orders found for the selected status</p>
                    </div>
                  ) : (
                    filteredOrders.map((order) => (
                      <Card key={order.id} className="border border-gray-200">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                                <span className="text-primary font-semibold text-sm">
                                  {order.tableId ? `T${order.tableId}` : "TO"}
                                </span>
                              </div>
                              <div>
                                <div className="flex items-center space-x-2 mb-1">
                                  <h3 className="font-semibold text-gray-900">{order.orderNumber}</h3>
                                  <Badge className={cn("text-xs", getStatusColor(order.status))}>
                                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600">
                                  {order.tableId ? `Table ${order.tableId}` : "Takeaway"}
                                  {order.customerName && ` - ${order.customerName}`}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {formatDate(order.createdAt)} at {formatTime(order.createdAt)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <p className="font-semibold text-gray-900">₹{order.total}</p>
                                <p className="text-sm text-gray-500">{order.orderType.replace('_', ' ')}</p>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <Button variant="outline" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handlePrintKOT(order)}
                                >
                                  <Printer className="h-4 w-4" />
                                </Button>
                                
                                {order.status === "pending" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleStatusUpdate(order.id, "preparing")}
                                    disabled={updateOrderStatusMutation.isPending}
                                  >
                                    Start Preparing
                                  </Button>
                                )}
                                
                                {order.status === "preparing" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleStatusUpdate(order.id, "ready")}
                                    disabled={updateOrderStatusMutation.isPending}
                                  >
                                    Mark Ready
                                  </Button>
                                )}
                                
                                {order.status === "ready" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleStatusUpdate(order.id, "served")}
                                    disabled={updateOrderStatusMutation.isPending}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Served
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>

                          {order.notes && (
                            <div className="mt-3 p-2 bg-yellow-50 rounded border-l-4 border-yellow-400">
                              <p className="text-sm text-yellow-800">
                                <strong>Note:</strong> {order.notes}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
        />

        <KOTPrintModal
          isOpen={isKOTPrintOpen}
          onClose={() => {
            setIsKOTPrintOpen(false);
            setKotData(null);
            setSelectedOrderForKOT(null);
          }}
          kotData={kotData}
        />
      </main>
    </>
  );
}
