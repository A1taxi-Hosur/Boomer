import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Orders from "@/pages/orders";
import KOTSimple from "@/pages/kot-simple";
import BarKOT from "@/pages/bar-kot";
import BartenderPerformance from "@/pages/bartender-performance";
import KitchenManagement from "@/pages/kitchen-management";
import KitchenPerformance from "@/pages/kitchen-performance";
import Menu from "@/pages/menu";
import Tables from "@/pages/tables";
import Inventory from "@/pages/inventory";
import Reports from "@/pages/reports";
import Promotions from "@/pages/promotions";
import Settings from "@/pages/settings";
import BarManagement from "@/pages/bar-enhanced-cocktails";
import RestaurantManagement from "@/pages/restaurant-management-enhanced";
import StaffManagement from "@/pages/staff";
import Reservations from "@/pages/reservations";
import Suppliers from "@/pages/suppliers";
import LoyaltyProgram from "@/pages/loyalty";
import ShiftsManagement from "@/pages/shifts";
import FeedbackManagement from "@/pages/feedback";
import NotificationsManagement from "@/pages/notifications";
import DeliveryIntegration from "@/pages/delivery-integration";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/orders" component={Orders} />
          <Route path="/kot" component={KOTSimple} />
          <Route path="/bar-kot" component={BarKOT} />
          <Route path="/bartender-performance" component={BartenderPerformance} />
          <Route path="/kitchen-management" component={KitchenManagement} />
          <Route path="/kitchen-performance" component={KitchenPerformance} />
          <Route path="/menu" component={Menu} />
          <Route path="/tables" component={Tables} />
          <Route path="/reservations" component={Reservations} />
          <Route path="/bar" component={BarManagement} />
          <Route path="/restaurant" component={RestaurantManagement} />
          <Route path="/inventory" component={Inventory} />
          <Route path="/staff" component={StaffManagement} />
          <Route path="/suppliers" component={Suppliers} />
          <Route path="/shifts" component={ShiftsManagement} />
          <Route path="/reports" component={Reports} />
          <Route path="/promotions" component={Promotions} />
          <Route path="/loyalty" component={LoyaltyProgram} />
          <Route path="/feedback" component={FeedbackManagement} />
          <Route path="/notifications" component={NotificationsManagement} />
          <Route path="/delivery" component={DeliveryIntegration} />
          <Route path="/settings" component={Settings} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
