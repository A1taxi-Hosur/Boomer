import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Users, Clock, DollarSign, MessageSquare, CreditCard, CheckCircle, XCircle, AlertTriangle, Eye, Edit, Receipt, Star, Coffee, Wine, Activity, TrendingUp, BarChart3, ChefHat, Utensils, Timer, Target, Bell, Settings, RefreshCw, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Table as TableType, Order, OrderItem, MenuItem, MenuCategory, Inventory } from "shared/schema";

interface TableWithOrders extends TableType {
  orders: (Order & { 
    items: (OrderItem & { menuItem: MenuItem })[];
    totalAmount: number;
    itemCount: number;
  })[];
  totalBill: number;
  occupiedSince?: string;
  customerName?: string;
  customerCount?: number;
}

interface OrderForm {
  tableId: number;
  customerName?: string;
  customerPhone?: string;
  orderType: 'dine_in' | 'takeaway' | 'delivery';
  notes?: string;
  items: Array<{
    menuItemId: number;
    quantity: number;
    notes?: string;
  }>;
}

export default function RestaurantManagementEnhanced() {
  const [selectedTable, setSelectedTable] = useState<TableWithOrders | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterStatus, setFilterStatus] = useState<'all' | 'occupied' | 'available' | 'reserved'>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const { toast } = useToast();

  const [orderForm, setOrderForm] = useState<OrderForm>({
    tableId: 0,
    customerName: '',
    customerPhone: '',
    orderType: 'dine_in',
    notes: '',
    items: []
  });

  // Fetch data
  const { data: tables = [] } = useQuery<TableType[]>({
    queryKey: ["/api/tables"],
    refetchInterval: autoRefresh ? 5000 : false
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    refetchInterval: autoRefresh ? 3000 : false
  });

  const { data: menuItems = [] } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items"],
  });

  const { data: menuCategories = [] } = useQuery<MenuCategory[]>({
    queryKey: ["/api/menu-categories"],
  });

  const { data: inventory = [] } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
  });

  // Combine tables with their orders and calculate totals
  const tablesWithOrders: TableWithOrders[] = tables.map(table => {
    const tableOrders = orders.filter(order => order.tableId === table.id);
    const totalBill = tableOrders.reduce((sum, order) => sum + parseFloat(order.total), 0);
    
    return {
      ...table,
      orders: tableOrders.map(order => ({
        ...order,
        items: [],
        totalAmount: parseFloat(order.total),
        itemCount: 0
      })),
      totalBill,
      occupiedSince: tableOrders.length > 0 ? new Date(tableOrders[0].createdAt || '').toISOString() : undefined,
      customerCount: table.capacity
    };
  });

  // Filter tables based on status
  const filteredTables = tablesWithOrders.filter(table => {
    if (filterStatus === 'all') return true;
    return table.status === filterStatus;
  });

  // Calculate metrics
  const metrics = {
    activeTables: tablesWithOrders.filter(t => t.status === 'occupied').length,
    totalTables: tablesWithOrders.length,
    totalRevenue: tablesWithOrders.reduce((sum, t) => sum + t.totalBill, 0),
    occupancyRate: Math.round((tablesWithOrders.filter(t => t.status === 'occupied').length / tablesWithOrders.length) * 100),
    preparingOrders: orders.filter(o => o.status === 'preparing').length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    averageOrderValue: orders.length > 0 ? orders.reduce((sum, o) => sum + parseFloat(o.total), 0) / orders.length : 0
  };

  // Mutations
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest("/api/orders", "POST", orderData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      toast({ title: "Order created successfully" });
      setIsOrderModalOpen(false);
      setOrderForm({ tableId: 0, customerName: '', customerPhone: '', orderType: 'dine_in', notes: '', items: [] });
    },
  });

  const updateTableStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await apiRequest(`/api/tables/${id}/status`, "PATCH", { status });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      toast({ title: "Table status updated" });
    },
  });

  const addItemToOrder = (menuItem: MenuItem) => {
    const existingItem = orderForm.items.find(item => item.menuItemId === menuItem.id);
    if (existingItem) {
      setOrderForm({
        ...orderForm,
        items: orderForm.items.map(item => 
          item.menuItemId === menuItem.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      });
    } else {
      setOrderForm({
        ...orderForm,
        items: [...orderForm.items, { menuItemId: menuItem.id, quantity: 1, notes: '' }]
      });
    }
  };

  const removeItemFromOrder = (menuItemId: number) => {
    setOrderForm({
      ...orderForm,
      items: orderForm.items.filter(item => item.menuItemId !== menuItemId)
    });
  };

  const updateItemQuantity = (menuItemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItemFromOrder(menuItemId);
      return;
    }
    setOrderForm({
      ...orderForm,
      items: orderForm.items.map(item => 
        item.menuItemId === menuItemId 
          ? { ...item, quantity }
          : item
      )
    });
  };

  const getTableStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200';
      case 'occupied': return 'bg-red-100 text-red-800 border-red-200';
      case 'reserved': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cleaning': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'served': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateOrder = () => {
    if (!orderForm.tableId || orderForm.items.length === 0) {
      toast({ title: "Please select a table and add items", variant: "destructive" });
      return;
    }

    const orderData = {
      tableId: orderForm.tableId,
      customerName: orderForm.customerName,
      customerPhone: orderForm.customerPhone,
      orderType: orderForm.orderType,
      notes: orderForm.notes,
      items: orderForm.items
    };

    createOrderMutation.mutate(orderData);
  };

  // Separate menu items by category
  const foodItems = menuItems.filter(item => 
    menuCategories.find(cat => cat.id === item.categoryId && 
    !['drinks', 'cocktails', 'spirits', 'beer', 'wine'].includes(cat.name.toLowerCase()))
  );

  const barItems = menuItems.filter(item => 
    menuCategories.find(cat => cat.id === item.categoryId && 
    ['drinks', 'cocktails', 'spirits', 'beer', 'wine'].includes(cat.name.toLowerCase()))
  );

  // Add bar inventory items as menu options
  const barInventoryItems = inventory.filter(item => 
    item.category === 'beverage' || 
    ['spirit', 'wine', 'beer', 'cocktail', 'mixer'].includes(item.category)
  ).map(item => ({
    id: item.id + 1000, // Offset to avoid conflicts
    name: item.itemName,
    description: `${item.category} - ${item.unit}`,
    price: item.cost.toString(),
    categoryId: 999, // Special category for bar items
    preparationTime: 5,
    isAvailable: parseFloat(item.currentStock) > 0,
    imageUrl: null,
    createdAt: new Date(),
    updatedAt: new Date()
  }));

  const allMenuItems = [...foodItems, ...barItems, ...barInventoryItems];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-4 max-w-7xl mx-auto space-y-6">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Restaurant Operations Center</h1>
            <p className="text-blue-100 mt-1">Complete oversight of dining room, kitchen, and bar operations</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              className="bg-white/20 hover:bg-white/30 text-white"
              onClick={() => setIsQuickActionsOpen(true)}
            >
              <Settings className="h-4 w-4 mr-2" />
              Quick Actions
            </Button>
            <Button 
              className="bg-white text-blue-600 hover:bg-blue-50"
              onClick={() => setIsOrderModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Order
            </Button>
          </div>
        </div>
        
        {/* Real-time Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-7 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{metrics.activeTables}</div>
            <div className="text-sm text-blue-100">Active Tables</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{metrics.preparingOrders}</div>
            <div className="text-sm text-blue-100">Preparing</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{metrics.pendingOrders}</div>
            <div className="text-sm text-blue-100">Pending</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">₹{metrics.totalRevenue.toLocaleString()}</div>
            <div className="text-sm text-blue-100">Revenue</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{metrics.occupancyRate}%</div>
            <div className="text-sm text-blue-100">Occupancy</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">₹{Math.round(metrics.averageOrderValue)}</div>
            <div className="text-sm text-blue-100">Avg Order</div>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">18m</div>
            <div className="text-sm text-blue-100">Avg Time</div>
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="flex justify-between items-center bg-white rounded-lg p-4 shadow-sm border">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label>View:</Label>
            <Select value={viewMode} onValueChange={(value: 'grid' | 'list') => setViewMode(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="grid">Grid View</SelectItem>
                <SelectItem value="list">List View</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <Label>Filter:</Label>
            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tables</SelectItem>
                <SelectItem value="occupied">Occupied</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="reserved">Reserved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
            <Label>Auto Refresh</Label>
          </div>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tables Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTables.map((table) => (
            <Card 
              key={table.id} 
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-2 ${getTableStatusColor(table.status)}`}
              onClick={() => setSelectedTable(table)}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Table {table.number}</CardTitle>
                  <Badge className={getTableStatusColor(table.status)}>
                    {table.status}
                  </Badge>
                </div>
                <div className="text-sm text-gray-600">
                  Capacity: {table.capacity} guests
                </div>
              </CardHeader>
              <CardContent>
                {table.status === 'occupied' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total Bill:</span>
                      <span className="font-bold text-green-600">₹{table.totalBill.toLocaleString()}</span>
                    </div>
                    <div className="space-y-1">
                      {table.orders.map((order) => (
                        <div key={order.id} className="flex justify-between items-center text-xs">
                          <span className="flex items-center gap-1">
                            {order.orderType === 'dine_in' ? <Coffee className="h-3 w-3" /> : <Wine className="h-3 w-3" />}
                            Order #{order.orderNumber.slice(-4)}
                          </span>
                          <Badge className={getOrderStatusColor(order.status)} variant="outline">
                            {order.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button size="sm" className="flex-1">
                        <Plus className="h-3 w-3 mr-1" />
                        Add Order
                      </Button>
                    </div>
                  </div>
                )}
                {table.status === 'available' && (
                  <div className="text-center py-4">
                    <Users className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500 mb-3">Ready for guests</p>
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTableStatusMutation.mutate({ id: table.id, status: 'occupied' });
                      }}
                    >
                      Seat Guests
                    </Button>
                  </div>
                )}
                {table.status === 'reserved' && (
                  <div className="text-center py-4">
                    <Clock className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                    <p className="text-sm text-gray-500 mb-3">Reserved</p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTableStatusMutation.mutate({ id: table.id, status: 'available' });
                      }}
                    >
                      Cancel Reservation
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Tables Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Table</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Bill</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTables.map((table) => (
                  <TableRow key={table.id}>
                    <TableCell className="font-medium">Table {table.number}</TableCell>
                    <TableCell>
                      <Badge className={getTableStatusColor(table.status)}>
                        {table.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{table.capacity} guests</TableCell>
                    <TableCell>{table.orders.length}</TableCell>
                    <TableCell>₹{table.totalBill.toLocaleString()}</TableCell>
                    <TableCell>
                      {table.occupiedSince ? (
                        <span className="text-sm">
                          {Math.round((Date.now() - new Date(table.occupiedSince).getTime()) / (1000 * 60))} min
                        </span>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Enhanced Order Creation Modal */}
      <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* Order Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="table">Table</Label>
                <Select value={orderForm.tableId.toString()} onValueChange={(value) => setOrderForm({...orderForm, tableId: parseInt(value)})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select table" />
                  </SelectTrigger>
                  <SelectContent>
                    {tables.map((table) => (
                      <SelectItem key={table.id} value={table.id.toString()}>
                        Table {table.number} (Capacity: {table.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="orderType">Order Type</Label>
                <Select value={orderForm.orderType} onValueChange={(value: any) => setOrderForm({...orderForm, orderType: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dine_in">Dine In</SelectItem>
                    <SelectItem value="takeaway">Takeaway</SelectItem>
                    <SelectItem value="delivery">Delivery</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  value={orderForm.customerName}
                  onChange={(e) => setOrderForm({...orderForm, customerName: e.target.value})}
                  placeholder="Enter customer name"
                />
              </div>
              <div>
                <Label htmlFor="customerPhone">Customer Phone</Label>
                <Input
                  id="customerPhone"
                  value={orderForm.customerPhone}
                  onChange={(e) => setOrderForm({...orderForm, customerPhone: e.target.value})}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            {/* Menu Items Selection */}
            <div>
              <Label className="text-lg font-semibold">Select Items</Label>
              <Tabs defaultValue="food" className="mt-4">
                <TabsList>
                  <TabsTrigger value="food">Food Menu</TabsTrigger>
                  <TabsTrigger value="bar">Bar & Beverages</TabsTrigger>
                </TabsList>
                
                <TabsContent value="food" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                    {foodItems.map((item) => (
                      <Card key={item.id} className="cursor-pointer hover:shadow-md">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-medium">{item.name}</h4>
                              <p className="text-sm text-gray-600">{item.description}</p>
                              <p className="text-lg font-bold text-green-600">₹{item.price}</p>
                            </div>
                            <Button 
                              size="sm" 
                              onClick={() => addItemToOrder(item)}
                              className="ml-2"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="bar" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                    {[...barItems, ...barInventoryItems].map((item) => (
                      <Card key={item.id} className="cursor-pointer hover:shadow-md">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-medium">{item.name}</h4>
                              <p className="text-sm text-gray-600">{item.description}</p>
                              <p className="text-lg font-bold text-green-600">₹{item.price}</p>
                            </div>
                            <Button 
                              size="sm" 
                              onClick={() => addItemToOrder(item)}
                              className="ml-2"
                              disabled={!item.isAvailable}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Selected Items */}
            {orderForm.items.length > 0 && (
              <div>
                <Label className="text-lg font-semibold">Selected Items</Label>
                <div className="space-y-2 mt-2">
                  {orderForm.items.map((item) => {
                    const menuItem = allMenuItems.find(mi => mi.id === item.menuItemId);
                    if (!menuItem) return null;
                    
                    return (
                      <div key={item.menuItemId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <span className="font-medium">{menuItem.name}</span>
                          <span className="text-gray-500 ml-2">₹{menuItem.price}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateItemQuantity(item.menuItemId, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateItemQuantity(item.menuItemId, item.quantity + 1)}
                          >
                            +
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => removeItemFromOrder(item.menuItemId)}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Order Notes */}
            <div>
              <Label htmlFor="notes">Order Notes</Label>
              <Textarea
                id="notes"
                value={orderForm.notes}
                onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                placeholder="Any special instructions..."
                rows={3}
              />
            </div>

            {/* Order Summary */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Order Summary</h4>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Items:</span>
                  <span>{orderForm.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Total:</span>
                  <span>₹{orderForm.items.reduce((sum, item) => {
                    const menuItem = allMenuItems.find(mi => mi.id === item.menuItemId);
                    return sum + (menuItem ? parseFloat(menuItem.price) * item.quantity : 0);
                  }, 0).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsOrderModalOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateOrder}
                disabled={createOrderMutation.isPending || orderForm.items.length === 0}
              >
                {createOrderMutation.isPending ? "Creating..." : "Create Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Quick Actions Modal */}
      <Dialog open={isQuickActionsOpen} onOpenChange={setIsQuickActionsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quick Actions</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <Button className="h-20 flex-col">
              <CheckCircle className="h-8 w-8 mb-2" />
              Mark All Ready
            </Button>
            <Button className="h-20 flex-col" variant="outline">
              <Bell className="h-8 w-8 mb-2" />
              Send Notifications
            </Button>
            <Button className="h-20 flex-col" variant="outline">
              <Receipt className="h-8 w-8 mb-2" />
              Generate Reports
            </Button>
            <Button className="h-20 flex-col" variant="outline">
              <Settings className="h-8 w-8 mb-2" />
              System Settings
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}