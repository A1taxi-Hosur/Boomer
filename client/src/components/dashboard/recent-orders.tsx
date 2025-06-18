import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";
import type { Order } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RecentOrdersProps {
  orders: Order[];
  onViewOrder: (orderId: number) => void;
}

export default function RecentOrders({ orders, onViewOrder }: RecentOrdersProps) {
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

  const formatTime = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Recent Orders</CardTitle>
          <Button variant="ghost" className="text-primary hover:text-blue-700 text-sm font-medium">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p>No recent orders</p>
            </div>
          ) : (
            orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-primary font-semibold text-sm">
                      {order.tableId ? `#T${order.tableId}` : "#TO"}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {order.tableId ? `Table ${order.tableId}` : "Takeaway"} 
                      {order.customerName && ` - ${order.customerName}`}
                    </p>
                    <p className="text-sm text-gray-500">{order.orderNumber}</p>
                    <p className="text-xs text-gray-400">{formatTime(order.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Badge className={cn("text-xs font-medium", getStatusColor(order.status))}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                  <span className="font-semibold text-gray-900">₹{order.total}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onViewOrder(order.id)}
                    className="text-green-600 hover:text-green-700"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
