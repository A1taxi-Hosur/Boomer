import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Clock, 
  ChefHat, 
  TrendingUp, 
  TrendingDown, 
  Timer, 
  Users, 
  CheckCircle, 
  AlertTriangle,
  Activity,
  BarChart3,
  Target,
  Zap,
  Award,
  ThermometerSun
} from "lucide-react";

interface KitchenOrder {
  id: number;
  orderNumber: string;
  tableNumber: number;
  items: {
    name: string;
    quantity: number;
    status: 'pending' | 'preparing' | 'ready' | 'served';
    prepTime: number;
    actualTime?: number;
  }[];
  orderTime: string;
  estimatedTime: number;
  actualTime?: number;
  status: 'pending' | 'preparing' | 'ready' | 'served';
  assignedChef: string;
  priority: 'low' | 'medium' | 'high';
}

interface ChefPerformance {
  id: number;
  name: string;
  shift: string;
  ordersCompleted: number;
  averageTime: number;
  efficiency: number;
  status: 'active' | 'break' | 'offline';
  speciality: string;
  currentOrders: number;
}

export default function KitchenPerformance() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sample data for kitchen orders
  const kitchenOrders: KitchenOrder[] = [
    {
      id: 1,
      orderNumber: "ORD001",
      tableNumber: 5,
      items: [
        { name: "Margherita Pizza", quantity: 1, status: 'preparing', prepTime: 15, actualTime: 12 },
        { name: "Caesar Salad", quantity: 1, status: 'ready', prepTime: 8, actualTime: 7 }
      ],
      orderTime: "6:15 PM",
      estimatedTime: 18,
      actualTime: 16,
      status: 'preparing',
      assignedChef: "Marco",
      priority: 'medium'
    },
    {
      id: 2,
      orderNumber: "ORD002",
      tableNumber: 12,
      items: [
        { name: "Grilled Salmon", quantity: 2, status: 'preparing', prepTime: 20 },
        { name: "Garlic Bread", quantity: 1, status: 'ready', prepTime: 5, actualTime: 4 }
      ],
      orderTime: "6:20 PM",
      estimatedTime: 22,
      status: 'preparing',
      assignedChef: "Julia",
      priority: 'high'
    },
    {
      id: 3,
      orderNumber: "ORD003",
      tableNumber: 8,
      items: [
        { name: "Chicken Tikka", quantity: 1, status: 'served', prepTime: 25, actualTime: 23 },
        { name: "Naan Bread", quantity: 2, status: 'served', prepTime: 8, actualTime: 8 }
      ],
      orderTime: "5:45 PM",
      estimatedTime: 28,
      actualTime: 26,
      status: 'served',
      assignedChef: "Raj",
      priority: 'medium'
    }
  ];

  // Sample data for chef performance
  const chefPerformance: ChefPerformance[] = [
    {
      id: 1,
      name: "Marco Rossi",
      shift: "Evening",
      ordersCompleted: 18,
      averageTime: 16.2,
      efficiency: 92,
      status: 'active',
      speciality: "Italian",
      currentOrders: 3
    },
    {
      id: 2,
      name: "Julia Chen",
      shift: "Evening",
      ordersCompleted: 22,
      averageTime: 14.8,
      efficiency: 95,
      status: 'active',
      speciality: "Seafood",
      currentOrders: 2
    },
    {
      id: 3,
      name: "Raj Patel",
      shift: "Evening",
      ordersCompleted: 15,
      averageTime: 18.5,
      efficiency: 88,
      status: 'break',
      speciality: "Indian",
      currentOrders: 0
    },
    {
      id: 4,
      name: "Emma Wilson",
      shift: "Evening",
      ordersCompleted: 20,
      averageTime: 15.2,
      efficiency: 90,
      status: 'active',
      speciality: "Grill",
      currentOrders: 4
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'served': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getChefStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'break': return 'bg-yellow-100 text-yellow-800';
      case 'offline': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate performance metrics
  const totalOrders = kitchenOrders.length;
  const completedOrders = kitchenOrders.filter(o => o.status === 'served').length;
  const activeOrders = kitchenOrders.filter(o => o.status === 'preparing').length;
  const averageCompletionTime = kitchenOrders
    .filter(o => o.actualTime)
    .reduce((acc, o) => acc + (o.actualTime || 0), 0) / completedOrders || 0;
  
  const onTimePercentage = kitchenOrders
    .filter(o => o.actualTime && o.estimatedTime)
    .filter(o => (o.actualTime || 0) <= o.estimatedTime).length / completedOrders * 100 || 0;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Kitchen Performance Dashboard</h1>
          <p className="text-gray-600">Real-time kitchen operations and staff performance monitoring</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">{currentTime.toLocaleTimeString()}</div>
          <div className="text-sm text-gray-500">{currentTime.toLocaleDateString()}</div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Active Orders</TabsTrigger>
          <TabsTrigger value="staff">Staff Performance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{activeOrders}</div>
                <p className="text-xs text-muted-foreground">Currently being prepared</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Completion Time</CardTitle>
                <Timer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{averageCompletionTime.toFixed(1)} min</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">↓ 2.3 min</span> from yesterday
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">On-Time Rate</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{onTimePercentage.toFixed(0)}%</div>
                <p className="text-xs text-muted-foreground">Orders completed on time</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Kitchen Efficiency</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">92%</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">↑ 3%</span> from last hour
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Real-time Kitchen Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Kitchen Temperature & Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ThermometerSun className="h-5 w-5 text-orange-500" />
                    <span>Main Kitchen</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">78°F</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">Normal</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ThermometerSun className="h-5 w-5 text-blue-500" />
                    <span>Cold Storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">38°F</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">Optimal</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-500" />
                    <span>Equipment Status</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">All Operational</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">✓</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Staff Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {chefPerformance.slice(0, 4).map((chef) => (
                    <div key={chef.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ChefHat className="h-4 w-4" />
                        <div>
                          <p className="font-medium">{chef.name}</p>
                          <p className="text-xs text-gray-500">{chef.speciality}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getChefStatusColor(chef.status)}>
                          {chef.status}
                        </Badge>
                        <span className="text-sm">{chef.currentOrders} orders</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {kitchenOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="font-bold">Table {order.tableNumber}</div>
                        <div className="text-xs text-gray-500">{order.orderTime}</div>
                      </div>
                      <div>
                        <div className="font-medium">{order.orderNumber}</div>
                        <div className="text-sm text-gray-600">
                          {order.items.length} items • {order.assignedChef}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(order.priority)}>
                        {order.priority}
                      </Badge>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status}
                      </Badge>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {order.actualTime ? `${order.actualTime} min` : `Est. ${order.estimatedTime} min`}
                        </div>
                        {order.actualTime && (
                          <div className={`text-xs ${order.actualTime <= order.estimatedTime ? 'text-green-600' : 'text-red-600'}`}>
                            {order.actualTime <= order.estimatedTime ? '✓ On time' : '⚠ Delayed'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Kitchen Orders</CardTitle>
              <CardDescription>Orders currently being prepared in the kitchen</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Chef</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {kitchenOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.orderNumber}</TableCell>
                      <TableCell>{order.tableNumber}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="text-sm">{item.quantity}x {item.name}</span>
                              <Badge variant="outline" className={getStatusColor(item.status)}>
                                {item.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{order.assignedChef}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {order.actualTime ? `${order.actualTime} min` : `${order.estimatedTime} min est.`}
                          </div>
                          <div className="text-xs text-gray-500">Ordered: {order.orderTime}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(order.priority)}>
                          {order.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {order.status !== 'served' && (
                            <Button size="sm" variant="outline">
                              Update Status
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Chef Performance</CardTitle>
              <CardDescription>Individual performance metrics for kitchen staff</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Chef</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Speciality</TableHead>
                    <TableHead>Orders Completed</TableHead>
                    <TableHead>Avg Time</TableHead>
                    <TableHead>Efficiency</TableHead>
                    <TableHead>Current Orders</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {chefPerformance.map((chef) => (
                    <TableRow key={chef.id}>
                      <TableCell className="font-medium">{chef.name}</TableCell>
                      <TableCell>{chef.shift}</TableCell>
                      <TableCell>{chef.speciality}</TableCell>
                      <TableCell>{chef.ordersCompleted}</TableCell>
                      <TableCell>{chef.averageTime.toFixed(1)} min</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={chef.efficiency} className="w-16" />
                          <span className="text-sm font-medium">{chef.efficiency}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{chef.currentOrders}</TableCell>
                      <TableCell>
                        <Badge className={getChefStatusColor(chef.status)}>
                          {chef.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Performance Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Leaderboard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {chefPerformance
                  .sort((a, b) => b.efficiency - a.efficiency)
                  .map((chef, index) => (
                    <div key={chef.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-yellow-100 rounded-full">
                          {index === 0 && <Award className="h-4 w-4 text-yellow-600" />}
                          {index !== 0 && <span className="font-bold text-gray-600">#{index + 1}</span>}
                        </div>
                        <div>
                          <div className="font-medium">{chef.name}</div>
                          <div className="text-sm text-gray-500">{chef.speciality}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">{chef.efficiency}% Efficiency</div>
                        <div className="text-sm text-gray-500">{chef.ordersCompleted} orders completed</div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Performance Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Today's Performance Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Peak Hours</span>
                    <div className="text-right">
                      <div className="font-bold">7:00 PM - 9:00 PM</div>
                      <div className="text-sm text-gray-500">28 orders processed</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Fastest Category</span>
                    <div className="text-right">
                      <div className="font-bold">Appetizers</div>
                      <div className="text-sm text-gray-500">Avg 8.2 minutes</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Most Ordered Item</span>
                    <div className="text-right">
                      <div className="font-bold">Margherita Pizza</div>
                      <div className="text-sm text-gray-500">12 orders today</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Order Accuracy</span>
                    <div className="text-right">
                      <div className="font-bold text-green-600">98.5%</div>
                      <div className="text-sm text-gray-500">2 corrections today</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Customer Satisfaction</span>
                    <div className="text-right">
                      <div className="font-bold text-green-600">4.7/5</div>
                      <div className="text-sm text-gray-500">Based on 23 reviews</div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Food Waste</span>
                    <div className="text-right">
                      <div className="font-bold text-yellow-600">2.1%</div>
                      <div className="text-sm text-gray-500">Below 3% target</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Hourly Performance Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Hourly Order Volume & Timing</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <BarChart3 className="h-4 w-4" />
                  <AlertDescription>
                    Detailed analytics charts showing hourly order volume, average preparation times, and efficiency trends will be displayed here.
                  </AlertDescription>
                </Alert>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold">45</div>
                    <div className="text-sm text-gray-500">Orders Completed</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold">16.8</div>
                    <div className="text-sm text-gray-500">Avg Prep Time (min)</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold">91%</div>
                    <div className="text-sm text-gray-500">On-time Delivery</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-2xl font-bold">₹12,850</div>
                    <div className="text-sm text-gray-500">Kitchen Revenue</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}