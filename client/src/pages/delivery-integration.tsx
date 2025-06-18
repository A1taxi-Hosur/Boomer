import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { 
  Smartphone, 
  Truck, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw, 
  Settings, 
  Eye,
  Edit,
  Phone,
  MapPin,
  Star,
  TrendingUp,
  Package,
  DollarSign,
  Users
} from "lucide-react";

interface DeliveryOrder {
  id: string;
  platform: 'zomato' | 'swiggy';
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    specialInstructions?: string;
  }[];
  status: 'received' | 'confirmed' | 'preparing' | 'ready' | 'dispatched' | 'delivered' | 'cancelled';
  orderTime: string;
  estimatedDeliveryTime: string;
  actualDeliveryTime?: string;
  totalAmount: number;
  platformFee: number;
  restaurantEarnings: number;
  deliveryPartner?: string;
  customerRating?: number;
  customerReview?: string;
  specialInstructions?: string;
  paymentMethod: 'online' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

interface PlatformStats {
  platform: 'zomato' | 'swiggy';
  todayOrders: number;
  totalRevenue: number;
  avgRating: number;
  completionRate: number;
  activeOrders: number;
  isConnected: boolean;
  lastSync: string;
}

interface PlatformSettings {
  platform: 'zomato' | 'swiggy';
  isEnabled: boolean;
  apiKey: string;
  restaurantId: string;
  autoAcceptOrders: boolean;
  maxPreparationTime: number;
  minimumOrderValue: number;
  deliveryRadius: number;
  operatingHours: {
    start: string;
    end: string;
  };
}

export default function DeliveryIntegration() {
  const [selectedTab, setSelectedTab] = useState("orders");
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'zomato' | 'swiggy'>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<DeliveryOrder | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedSettingsPlatform, setSelectedSettingsPlatform] = useState<'zomato' | 'swiggy'>('zomato');

  // Mock data for demonstration
  const [deliveryOrders] = useState<DeliveryOrder[]>([
    {
      id: "ZOM001",
      platform: "zomato",
      orderNumber: "ZOMATO-2024-001",
      customerName: "Rajesh Kumar",
      customerPhone: "+91 9876543210",
      customerAddress: "123 MG Road, Bangalore, Karnataka 560001",
      items: [
        { name: "Chicken Biryani", quantity: 2, price: 250 },
        { name: "Paneer Butter Masala", quantity: 1, price: 180 },
        { name: "Garlic Naan", quantity: 3, price: 45 }
      ],
      status: "preparing",
      orderTime: "2024-06-18T14:30:00Z",
      estimatedDeliveryTime: "2024-06-18T15:15:00Z",
      totalAmount: 785,
      platformFee: 78.5,
      restaurantEarnings: 706.5,
      deliveryPartner: "Suresh (Zomato)",
      specialInstructions: "Please ring the bell twice",
      paymentMethod: "online",
      paymentStatus: "paid"
    },
    {
      id: "SWG001",
      platform: "swiggy",
      orderNumber: "SWIGGY-2024-001",
      customerName: "Priya Sharma",
      customerPhone: "+91 9876543211",
      customerAddress: "456 Koramangala, Bangalore, Karnataka 560034",
      items: [
        { name: "Masala Dosa", quantity: 2, price: 120 },
        { name: "Filter Coffee", quantity: 2, price: 40 }
      ],
      status: "ready",
      orderTime: "2024-06-18T14:45:00Z",
      estimatedDeliveryTime: "2024-06-18T15:30:00Z",
      totalAmount: 320,
      platformFee: 32,
      restaurantEarnings: 288,
      deliveryPartner: "Amit (Swiggy)",
      paymentMethod: "cod",
      paymentStatus: "pending"
    }
  ]);

  const [platformStats] = useState<PlatformStats[]>([
    {
      platform: "zomato",
      todayOrders: 24,
      totalRevenue: 12450,
      avgRating: 4.3,
      completionRate: 95,
      activeOrders: 6,
      isConnected: true,
      lastSync: "2024-06-18T15:00:00Z"
    },
    {
      platform: "swiggy",
      todayOrders: 18,
      totalRevenue: 8960,
      avgRating: 4.1,
      completionRate: 92,
      activeOrders: 4,
      isConnected: true,
      lastSync: "2024-06-18T14:58:00Z"
    }
  ]);

  const [platformSettings, setPlatformSettings] = useState<PlatformSettings[]>([
    {
      platform: "zomato",
      isEnabled: true,
      apiKey: "zomato_api_key_here",
      restaurantId: "zomato_restaurant_id",
      autoAcceptOrders: true,
      maxPreparationTime: 30,
      minimumOrderValue: 100,
      deliveryRadius: 5,
      operatingHours: { start: "10:00", end: "23:00" }
    },
    {
      platform: "swiggy",
      isEnabled: true,
      apiKey: "swiggy_api_key_here",
      restaurantId: "swiggy_restaurant_id",
      autoAcceptOrders: false,
      maxPreparationTime: 25,
      minimumOrderValue: 80,
      deliveryRadius: 4,
      operatingHours: { start: "09:00", end: "22:00" }
    }
  ]);

  const filteredOrders = deliveryOrders.filter(order => {
    if (selectedPlatform !== 'all' && order.platform !== selectedPlatform) return false;
    if (selectedStatus !== 'all' && order.status !== selectedStatus) return false;
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'preparing': return 'bg-yellow-100 text-yellow-800';
      case 'ready': return 'bg-orange-100 text-orange-800';
      case 'dispatched': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: string) => {
    return platform === 'zomato' ? '🍽️' : '🛵';
  };

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    // In a real app, this would make an API call to update the order status
    console.log(`Updating order ${orderId} to status ${newStatus}`);
  };

  const syncOrders = (platform?: 'zomato' | 'swiggy') => {
    // In a real app, this would sync orders from the platform APIs
    console.log(`Syncing orders${platform ? ` for ${platform}` : ''}`);
  };

  const updatePlatformSettings = (platform: 'zomato' | 'swiggy', settings: Partial<PlatformSettings>) => {
    setPlatformSettings(prev => 
      prev.map(s => s.platform === platform ? { ...s, ...settings } : s)
    );
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Delivery Integration</h1>
          <p className="text-gray-600">Manage orders from Zomato and Swiggy</p>
        </div>
        <Button onClick={() => syncOrders()} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          Sync All Orders
        </Button>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {platformStats.map((stats) => (
          <Card key={stats.platform}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium capitalize flex items-center gap-2">
                {getPlatformIcon(stats.platform)} {stats.platform}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={stats.isConnected ? 'default' : 'destructive'}>
                  {stats.isConnected ? 'Connected' : 'Disconnected'}
                </Badge>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => syncOrders(stats.platform)}
                >
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.todayOrders}</p>
                    <p className="text-xs text-gray-500">Today's Orders</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">₹{stats.totalRevenue}</p>
                    <p className="text-xs text-gray-500">Revenue</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.avgRating}</p>
                    <p className="text-xs text-gray-500">Avg Rating</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.completionRate}%</p>
                    <p className="text-xs text-gray-500">Completion</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-gray-500">
                  Last synced: {new Date(stats.lastSync).toLocaleTimeString()}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Platform Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filter Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label>Platform</Label>
                  <Select value={selectedPlatform} onValueChange={(value: any) => setSelectedPlatform(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Platforms</SelectItem>
                      <SelectItem value="zomato">Zomato</SelectItem>
                      <SelectItem value="swiggy">Swiggy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Label>Status</Label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="received">Received</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="preparing">Preparing</SelectItem>
                      <SelectItem value="ready">Ready</SelectItem>
                      <SelectItem value="dispatched">Dispatched</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-2xl">{getPlatformIcon(order.platform)}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{order.orderNumber}</h3>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{order.customerName}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(order.orderTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">₹{order.totalAmount}</p>
                      <p className="text-sm text-gray-500">
                        {order.items.length} items
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" onClick={() => setSelectedOrder(order)}>
                              <Eye className="h-3 w-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Order Details - {order.orderNumber}</DialogTitle>
                            </DialogHeader>
                            {selectedOrder && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label>Customer</Label>
                                    <div className="flex items-center gap-2 mt-1">
                                      <Users className="h-4 w-4" />
                                      <span>{selectedOrder.customerName}</span>
                                    </div>
                                  </div>
                                  <div>
                                    <Label>Phone</Label>
                                    <div className="flex items-center gap-2 mt-1">
                                      <Phone className="h-4 w-4" />
                                      <span>{selectedOrder.customerPhone}</span>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <Label>Address</Label>
                                  <div className="flex items-center gap-2 mt-1">
                                    <MapPin className="h-4 w-4" />
                                    <span>{selectedOrder.customerAddress}</span>
                                  </div>
                                </div>
                                <Separator />
                                <div>
                                  <Label>Order Items</Label>
                                  <div className="space-y-2 mt-2">
                                    {selectedOrder.items.map((item, index) => (
                                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                        <span>{item.name} x {item.quantity}</span>
                                        <span>₹{item.price * item.quantity}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <Separator />
                                <div className="flex justify-between items-center">
                                  <span>Platform Fee</span>
                                  <span>₹{selectedOrder.platformFee}</span>
                                </div>
                                <div className="flex justify-between items-center font-semibold">
                                  <span>Restaurant Earnings</span>
                                  <span>₹{selectedOrder.restaurantEarnings}</span>
                                </div>
                                {selectedOrder.specialInstructions && (
                                  <div>
                                    <Label>Special Instructions</Label>
                                    <p className="text-sm text-gray-600 mt-1">{selectedOrder.specialInstructions}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Select 
                          value={order.status} 
                          onValueChange={(value) => updateOrderStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="received">Received</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="preparing">Preparing</SelectItem>
                            <SelectItem value="ready">Ready</SelectItem>
                            <SelectItem value="dispatched">Dispatched</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders Today</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">42</div>
                <p className="text-xs text-muted-foreground">+12% from yesterday</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹21,410</div>
                <p className="text-xs text-muted-foreground">+8% from yesterday</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4.2</div>
                <p className="text-xs text-muted-foreground">Across all platforms</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">10</div>
                <p className="text-xs text-muted-foreground">Currently processing</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Platform Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {platformStats.map((stats) => (
                  <div key={stats.platform} className="flex items-center justify-between p-4 border rounded">
                    <div className="flex items-center gap-4">
                      <div className="text-2xl">{getPlatformIcon(stats.platform)}</div>
                      <div>
                        <h3 className="font-semibold capitalize">{stats.platform}</h3>
                        <p className="text-sm text-gray-600">{stats.todayOrders} orders today</p>
                      </div>
                    </div>
                    <div className="flex gap-8">
                      <div className="text-center">
                        <p className="text-lg font-semibold">₹{stats.totalRevenue}</p>
                        <p className="text-xs text-gray-500">Revenue</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">{stats.avgRating}</p>
                        <p className="text-xs text-gray-500">Rating</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">{stats.completionRate}%</p>
                        <p className="text-xs text-gray-500">Completion</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Platform Settings</h3>
              <p className="text-sm text-gray-600">Configure integration settings for each platform</p>
            </div>
            <Select value={selectedSettingsPlatform} onValueChange={(value: any) => setSelectedSettingsPlatform(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="zomato">Zomato</SelectItem>
                <SelectItem value="swiggy">Swiggy</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {platformSettings
            .filter(settings => settings.platform === selectedSettingsPlatform)
            .map((settings) => (
              <Card key={settings.platform}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    {getPlatformIcon(settings.platform)} {settings.platform} Integration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enable Platform</Label>
                      <p className="text-sm text-gray-600">Turn on/off order integration</p>
                    </div>
                    <Switch 
                      checked={settings.isEnabled}
                      onCheckedChange={(checked) => 
                        updatePlatformSettings(settings.platform, { isEnabled: checked })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>API Key</Label>
                      <Input 
                        type="password"
                        value={settings.apiKey}
                        onChange={(e) => 
                          updatePlatformSettings(settings.platform, { apiKey: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Restaurant ID</Label>
                      <Input 
                        value={settings.restaurantId}
                        onChange={(e) => 
                          updatePlatformSettings(settings.platform, { restaurantId: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto Accept Orders</Label>
                      <p className="text-sm text-gray-600">Automatically accept incoming orders</p>
                    </div>
                    <Switch 
                      checked={settings.autoAcceptOrders}
                      onCheckedChange={(checked) => 
                        updatePlatformSettings(settings.platform, { autoAcceptOrders: checked })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Max Preparation Time (minutes)</Label>
                      <Input 
                        type="number"
                        value={settings.maxPreparationTime}
                        onChange={(e) => 
                          updatePlatformSettings(settings.platform, { maxPreparationTime: parseInt(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <Label>Minimum Order Value (₹)</Label>
                      <Input 
                        type="number"
                        value={settings.minimumOrderValue}
                        onChange={(e) => 
                          updatePlatformSettings(settings.platform, { minimumOrderValue: parseInt(e.target.value) })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Delivery Radius (km)</Label>
                    <Input 
                      type="number"
                      value={settings.deliveryRadius}
                      onChange={(e) => 
                        updatePlatformSettings(settings.platform, { deliveryRadius: parseInt(e.target.value) })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Opening Time</Label>
                      <Input 
                        type="time"
                        value={settings.operatingHours.start}
                        onChange={(e) => 
                          updatePlatformSettings(settings.platform, { 
                            operatingHours: { ...settings.operatingHours, start: e.target.value }
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Closing Time</Label>
                      <Input 
                        type="time"
                        value={settings.operatingHours.end}
                        onChange={(e) => 
                          updatePlatformSettings(settings.platform, { 
                            operatingHours: { ...settings.operatingHours, end: e.target.value }
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={() => syncOrders(settings.platform)}>
                      Test Connection
                    </Button>
                    <Button variant="outline">
                      Save Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              To enable real-time order synchronization, you'll need to provide API credentials from your Zomato and Swiggy merchant accounts. 
              Contact your platform representatives to obtain these credentials.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}