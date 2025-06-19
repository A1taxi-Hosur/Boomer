import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Receipt,
  UtensilsCrossed,
  Armchair,
  Package,
  BarChart3,
  Megaphone,
  Settings,
  User,
  ChefHat,
  Users,
  Calendar,
  Clock,
  DollarSign,
  Wine,
  ShoppingCart,
  Truck,
  MessageSquare,
  Bell,
  CreditCard,
  Smartphone,
  Activity,
  Trophy,
  Utensils,
} from "lucide-react";

const navigation = [
  { 
    name: "Main",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "Orders", href: "/orders", icon: Receipt },
      { name: "KOT Kitchen", href: "/kot", icon: ChefHat },
      { name: "Bar KOT", href: "/bar-kot", icon: Wine },
    ]
  },
  {
    name: "Restaurant",
    items: [
      { name: "Menu", href: "/menu", icon: UtensilsCrossed },
      { name: "Tables", href: "/tables", icon: Armchair },
      { name: "Reservations", href: "/reservations", icon: Calendar },
      { name: "Restaurant Management", href: "/restaurant", icon: ChefHat },
      { name: "Kitchen Management", href: "/kitchen-management", icon: Utensils },
      { name: "Bar Management", href: "/bar", icon: Wine },
      { name: "Delivery Integration", href: "/delivery", icon: Smartphone },
    ]
  },
  {
    name: "Operations",
    items: [
      { name: "Inventory", href: "/inventory", icon: Package },
      { name: "Staff", href: "/staff", icon: Users },
      { name: "Suppliers", href: "/suppliers", icon: Truck },
      { name: "Shifts", href: "/shifts", icon: Clock },
    ]
  },
  {
    name: "Business",
    items: [
      { name: "Reports", href: "/reports", icon: BarChart3 },
      { name: "Promotions", href: "/promotions", icon: Megaphone },
      { name: "Loyalty", href: "/loyalty", icon: CreditCard },
      { name: "Feedback", href: "/feedback", icon: MessageSquare },
    ]
  },
  {
    name: "Performance",
    items: [
      { name: "Kitchen Performance", href: "/kitchen-performance", icon: Activity },
      { name: "Bartender Performance", href: "/bartender-performance", icon: Trophy },
    ]
  },
  {
    name: "System",
    items: [
      { name: "Settings", href: "/settings", icon: Settings },
      { name: "Notifications", href: "/notifications", icon: Bell },
    ]
  }
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 bg-primary text-white">
        <h1 className="text-xl font-bold">Boomer's Club</h1>
        <p className="text-blue-100 text-sm">Restaurant & Bar Management</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
        {navigation.map((section) => (
          <div key={section.name}>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
              {section.name}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;

                return (
                  <Link key={item.name} href={item.href}>
                    <a
                      className={cn(
                        "flex items-center space-x-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 group",
                        isActive
                          ? "bg-primary text-white shadow-md"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      )}
                    >
                      <Icon className={cn("h-5 w-5", isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700")} />
                      <span className="text-sm">{item.name}</span>
                    </a>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-gray-900">Manager</p>
            <p className="text-sm text-gray-500">Online</p>
          </div>
        </div>
      </div>
    </div>
  );
}
