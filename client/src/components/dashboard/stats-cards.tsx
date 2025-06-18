import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, ClipboardList, Armchair, AlertTriangle } from "lucide-react";
import type { DashboardStats } from "@/lib/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Today's Sales",
      value: `₹${stats.todaySales.toLocaleString()}`,
      subtitle: "+12% from yesterday",
      icon: IndianRupee,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Active Orders",
      value: stats.activeOrders.toString(),
      subtitle: "5 pending KOT",
      icon: ClipboardList,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
    {
      title: "Tables Occupied",
      value: `${stats.occupiedTables}/${stats.totalTables}`,
      subtitle: `${Math.round((stats.occupiedTables / stats.totalTables) * 100)}% occupancy`,
      icon: Armchair,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockItems.toString(),
      subtitle: "Needs restocking",
      icon: AlertTriangle,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  <p className="text-sm text-gray-500">{card.subtitle}</p>
                </div>
                <div className={`w-12 h-12 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`${card.iconColor} h-6 w-6`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
