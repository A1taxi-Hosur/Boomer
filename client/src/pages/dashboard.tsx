import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatsCards from "@/components/dashboard/stats-cards";
import RecentOrders from "@/components/dashboard/recent-orders";
import QuickActions from "@/components/dashboard/quick-actions";
import TableStatus from "@/components/dashboard/table-status";
import OrderModal from "@/components/order/order-modal";
import type { Order, Table, Inventory } from "@shared/schema";
import type { DashboardStats } from "@/lib/types";

export default function Dashboard() {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedTableId, setSelectedTableId] = useState<number | undefined>();

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: tables = [] } = useQuery<Table[]>({
    queryKey: ["/api/tables"],
  });

  const { data: lowStockItems = [] } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory/low-stock"],
  });

  const { data: salesData } = useQuery({
    queryKey: ["/api/analytics/daily-sales"],
  });

  const { data: occupancyData } = useQuery({
    queryKey: ["/api/analytics/table-occupancy"],
  });

  const stats: DashboardStats = {
    todaySales: salesData?.total || 0,
    activeOrders: orders.filter(order => ["pending", "preparing", "ready"].includes(order.status)).length,
    occupiedTables: occupancyData?.occupied || 0,
    totalTables: occupancyData?.total || 0,
    lowStockItems: lowStockItems.length,
  };

  const handleNewOrder = () => {
    setSelectedTableId(undefined);
    setIsOrderModalOpen(true);
  };

  const handleTableClick = (tableId: number) => {
    const table = tables.find(t => t.id === tableId);
    if (table?.status === "available") {
      setSelectedTableId(tableId);
      setIsOrderModalOpen(true);
    }
  };

  const handleViewOrder = (orderId: number) => {
    // TODO: Implement order details view
    console.log("View order:", orderId);
  };

  const handlePrintKOT = () => {
    // TODO: Implement KOT printing
    console.log("Print KOT");
  };

  const handleGenerateQR = () => {
    // TODO: Implement QR generation
    console.log("Generate QR");
  };

  const handleSendPromo = () => {
    // TODO: Implement promotion sending
    console.log("Send Promo");
  };

  return (
    <>
      <Header title="Dashboard" onNewOrder={handleNewOrder} />
      <main className="flex-1 overflow-auto p-6">
        <StatsCards stats={stats} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <RecentOrders orders={orders} onViewOrder={handleViewOrder} />

          <div className="space-y-6">
            <QuickActions
              onNewOrder={handleNewOrder}
              onPrintKOT={handlePrintKOT}
              onGenerateQR={handleGenerateQR}
              onSendPromo={handleSendPromo}
            />
            <TableStatus tables={tables} onTableClick={handleTableClick} />
          </div>
        </div>

        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          tableId={selectedTableId}
          onOrderCreated={() => {
            // Refresh data after order creation
            // Query invalidation is handled in the mutation
          }}
        />
      </main>
    </>
  );
}
