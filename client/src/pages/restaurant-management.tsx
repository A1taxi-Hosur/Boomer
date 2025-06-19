import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Users, Clock, DollarSign, MessageSquare, CreditCard, CheckCircle, XCircle, AlertTriangle, Eye, Edit, Receipt, Star, Coffee, Wine, Activity, TrendingUp, BarChart3, ChefHat, Utensils, Timer, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Table as TableType, Order, OrderItem, MenuItem } from "shared/schema";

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

interface PaymentForm {
  tableId: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'card' | 'upi' | 'split';
  cashAmount?: number;
  cardAmount?: number;
  upiAmount?: number;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

interface FeedbackForm {
  tableId: number;
  customerName: string;
  rating: number;
  foodQuality: number;
  service: number;
  ambiance: number;
  comments: string;
  suggestions?: string;
}

export default function RestaurantManagement() {
  const [selectedTable, setSelectedTable] = useState<TableWithOrders | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState("overview");
  const { toast } = useToast();

  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    tableId: 0,
    totalAmount: 0,
    paymentMethod: 'cash',
    customerName: '',
    customerPhone: '',
    notes: ''
  });

  const [feedbackForm, setFeedbackForm] = useState<FeedbackForm>({
    tableId: 0,
    customerName: '',
    rating: 5,
    foodQuality: 5,
    service: 5,
    ambiance: 5,
    comments: '',
    suggestions: ''
  });

  // Fetch tables with orders
  const { data: tables = [] } = useQuery<TableType[]>({
    queryKey: ["/api/tables"],
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  // Handler functions
  const handleViewOrder = (table: TableWithOrders) => {
    setSelectedTable(table);
  };

  const handleAddOrder = (table: TableWithOrders) => {
    setSelectedTable(table);
    setIsOrderModalOpen(true);
  };

  // Combine tables with their orders and calculate totals
  const tablesWithOrders: TableWithOrders[] = tables.map(table => {
    const tableOrders = orders.filter(order => order.tableId === table.id);
    const totalBill = tableOrders.reduce((sum, order) => sum + parseFloat(order.total), 0);
    const itemCount = tableOrders.reduce((sum, order) => sum + 0, 0); // Simplified for now
    
    return {
      ...table,
      orders: tableOrders.map(order => ({
        ...order,
        items: [], // Simplified for now
        totalAmount: parseFloat(order.total),
        itemCount: 0 // Simplified for now
      })),
      totalBill,
      occupiedSince: tableOrders.length > 0 ? new Date(tableOrders[0].createdAt || '').toISOString() : undefined,
      customerCount: table.capacity
    };
  });

  // Update table status
  const updateTableStatusMutation = useMutation({
    mutationFn: async ({ tableId, status }: { tableId: number; status: string }) => {
      await apiRequest("PATCH", `/api/tables/${tableId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      toast({ title: "Table status updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update table status", variant: "destructive" });
    },
  });

  // Update order status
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

  // Process payment
  const processPaymentMutation = useMutation({
    mutationFn: async (paymentData: PaymentForm) => {
      // Create payment record
      await apiRequest("POST", "/api/payments", {
        tableId: paymentData.tableId,
        totalAmount: paymentData.totalAmount,
        paymentMethod: paymentData.paymentMethod,
        cashAmount: paymentData.cashAmount,
        cardAmount: paymentData.cardAmount,
        upiAmount: paymentData.upiAmount,
        customerName: paymentData.customerName,
        customerPhone: paymentData.customerPhone,
        notes: paymentData.notes,
        timestamp: new Date().toISOString()
      });
      
      // Update table status to available
      await apiRequest("PATCH", `/api/tables/${paymentData.tableId}/status`, { status: "available" });
      
      // Update all orders for this table to completed
      const tableOrders = orders.filter(order => order.tableId === paymentData.tableId);
      for (const order of tableOrders) {
        await apiRequest("PATCH", `/api/orders/${order.id}/status`, { status: "completed" });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Payment processed successfully" });
      setIsPaymentModalOpen(false);
      setSelectedTable(null);
    },
    onError: () => {
      toast({ title: "Failed to process payment", variant: "destructive" });
    },
  });

  // Submit feedback
  const submitFeedbackMutation = useMutation({
    mutationFn: async (feedbackData: FeedbackForm) => {
      await apiRequest("POST", "/api/feedback", {
        tableId: feedbackData.tableId,
        customerName: feedbackData.customerName,
        rating: feedbackData.rating,
        foodQuality: feedbackData.foodQuality,
        service: feedbackData.service,
        ambiance: feedbackData.ambiance,
        comments: feedbackData.comments,
        suggestions: feedbackData.suggestions,
        timestamp: new Date().toISOString()
      });
    },
    onSuccess: () => {
      toast({ title: "Feedback submitted successfully" });
      setIsFeedbackModalOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to submit feedback", variant: "destructive" });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'occupied': return 'bg-blue-100 text-blue-800';
      case 'reserved': return 'bg-yellow-100 text-yellow-800';
      case 'cleaning': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'served': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleOpenPayment = (table: TableWithOrders) => {
    setPaymentForm({
      tableId: table.id,
      totalAmount: table.totalBill,
      paymentMethod: 'cash',
      customerName: '',
      customerPhone: '',
      notes: ''
    });
    setIsPaymentModalOpen(true);
  };

  const handleOpenFeedback = (table: TableWithOrders) => {
    setFeedbackForm({
      tableId: table.id,
      customerName: '',
      rating: 5,
      foodQuality: 5,
      service: 5,
      ambiance: 5,
      comments: '',
      suggestions: ''
    });
    setIsFeedbackModalOpen(true);
  };

  // Statistics
  const stats = {
    totalTables: tables.length,
    occupiedTables: tablesWithOrders.filter(t => t.status === 'occupied').length,
    totalRevenue: tablesWithOrders.reduce((sum, t) => sum + t.totalBill, 0),
    activeOrders: orders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Restaurant Management</h1>
          <p className="text-gray-600">Complete table and order management for kitchen and bar</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Tables
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTables}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Occupied Tables
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.occupiedTables}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{stats.totalRevenue.toFixed(0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Active Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.activeOrders}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Table Overview</TabsTrigger>
          <TabsTrigger value="orders">Order Management</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tablesWithOrders.map((table) => (
              <Card key={table.id} className={`relative ${table.status === 'occupied' ? 'ring-2 ring-blue-500' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">Table {table.number}</CardTitle>
                    <Badge className={getStatusColor(table.status)}>
                      {table.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-gray-600">
                    Capacity: {table.capacity} people
                  </div>
                  
                  {table.status === 'occupied' && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Active Orders:</span>
                          <span className="text-sm">{table.orders.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Total Bill:</span>
                          <span className="text-lg font-bold text-green-600">₹{table.totalBill.toFixed(0)}</span>
                        </div>
                        
                        {/* Order Status Summary */}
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
                      </div>
                      
                      <Separator />
                      
                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewOrder(table)}
                          className="flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenPayment(table)}
                          className="flex items-center gap-1"
                        >
                          <CreditCard className="h-3 w-3" />
                          Pay
                        </Button>
                      </div>
                    </>
                  )}

                  {table.status === 'available' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => updateTableStatusMutation.mutate({ tableId: table.id, status: 'occupied' })}
                        className="flex-1"
                      >
                        Seat Customers
                      </Button>
                    </div>
                  )}

                  {table.status !== 'available' && table.status !== 'occupied' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateTableStatusMutation.mutate({ tableId: table.id, status: 'available' })}
                        className="flex-1"
                      >
                        Mark Available
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Orders - Kitchen & Bar</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">#{order.orderNumber.slice(-6)}</TableCell>
                      <TableCell>Table {tables.find(t => t.id === order.tableId)?.number}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {order.orderType === 'dine_in' ? <Coffee className="h-4 w-4" /> : <Wine className="h-4 w-4" />}
                          {order.orderType === 'dine_in' ? 'Kitchen' : 'Bar'}
                        </div>
                      </TableCell>
                      <TableCell>0 items</TableCell>
                      <TableCell className="font-medium">₹{parseFloat(order.total).toFixed(0)}</TableCell>
                      <TableCell>
                        <Badge className={getOrderStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.createdAt ? new Date(order.createdAt).toLocaleTimeString() : 'N/A'}</TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(status) => updateOrderStatusMutation.mutate({ orderId: order.id, status })}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="preparing">Preparing</SelectItem>
                            <SelectItem value="ready">Ready</SelectItem>
                            <SelectItem value="served">Served</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Alert>
            <DollarSign className="h-4 w-4" />
            <AlertDescription>
              Detailed analytics including revenue trends, popular items, and performance metrics will be displayed here.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>

      {/* Table Detail Modal */}
      {selectedTable && (
        <Dialog open={!!selectedTable} onOpenChange={() => setSelectedTable(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Table {selectedTable.number} - Order Details</DialogTitle>
              <DialogDescription>
                Manage orders, view bill, and process payment
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={getStatusColor(selectedTable.status)}>
                    {selectedTable.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Capacity</Label>
                  <p>{selectedTable.capacity} people</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Total Bill</Label>
                  <p className="text-xl font-bold text-green-600">₹{selectedTable.totalBill.toFixed(0)}</p>
                </div>
              </div>

              <Separator />

              <div>
                <Label className="text-sm font-medium mb-2 block">Orders</Label>
                <div className="space-y-3">
                  {selectedTable.orders.map((order) => (
                    <Card key={order.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            {order.type === 'dine_in' ? <Coffee className="h-4 w-4" /> : <Wine className="h-4 w-4" />}
                            <span className="font-medium">Order #{order.orderNumber.slice(-6)}</span>
                            <Badge className={getOrderStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                          <span className="font-bold">₹{order.totalAmount.toFixed(0)}</span>
                        </div>
                        <div className="text-sm text-gray-600">
                          {order.itemCount} items • {new Date(order.createdAt).toLocaleString()}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleOpenPayment(selectedTable)}
                  className="flex items-center gap-2"
                >
                  <CreditCard className="h-4 w-4" />
                  Process Payment
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleOpenFeedback(selectedTable)}
                  className="flex items-center gap-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  Collect Feedback
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsBillModalOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Receipt className="h-4 w-4" />
                  Generate Bill
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Payment Modal */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              Complete the payment for Table {paymentForm.tableId}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Total Amount</Label>
                <Input
                  type="number"
                  value={paymentForm.totalAmount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, totalAmount: parseFloat(e.target.value) })}
                  readOnly
                />
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select value={paymentForm.paymentMethod} onValueChange={(value: any) => setPaymentForm({ ...paymentForm, paymentMethod: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="split">Split Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {paymentForm.paymentMethod === 'split' && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Cash Amount</Label>
                  <Input
                    type="number"
                    value={paymentForm.cashAmount || ''}
                    onChange={(e) => setPaymentForm({ ...paymentForm, cashAmount: parseFloat(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Card Amount</Label>
                  <Input
                    type="number"
                    value={paymentForm.cardAmount || ''}
                    onChange={(e) => setPaymentForm({ ...paymentForm, cardAmount: parseFloat(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>UPI Amount</Label>
                  <Input
                    type="number"
                    value={paymentForm.upiAmount || ''}
                    onChange={(e) => setPaymentForm({ ...paymentForm, upiAmount: parseFloat(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Customer Name</Label>
                <Input
                  value={paymentForm.customerName}
                  onChange={(e) => setPaymentForm({ ...paymentForm, customerName: e.target.value })}
                  placeholder="Customer name"
                />
              </div>
              <div>
                <Label>Customer Phone</Label>
                <Input
                  value={paymentForm.customerPhone}
                  onChange={(e) => setPaymentForm({ ...paymentForm, customerPhone: e.target.value })}
                  placeholder="Phone number"
                />
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea
                value={paymentForm.notes}
                onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                placeholder="Payment notes..."
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => processPaymentMutation.mutate(paymentForm)}
                disabled={processPaymentMutation.isPending}
              >
                {processPaymentMutation.isPending ? "Processing..." : "Process Payment"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Feedback Modal */}
      <Dialog open={isFeedbackModalOpen} onOpenChange={setIsFeedbackModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Collect Customer Feedback</DialogTitle>
            <DialogDescription>
              Get feedback from customers for Table {feedbackForm.tableId}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Customer Name</Label>
              <Input
                value={feedbackForm.customerName}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, customerName: e.target.value })}
                placeholder="Customer name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Overall Rating</Label>
                <Select value={feedbackForm.rating.toString()} onValueChange={(value) => setFeedbackForm({ ...feedbackForm, rating: parseInt(value) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(rating => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} Star{rating !== 1 ? 's' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Food Quality</Label>
                <Select value={feedbackForm.foodQuality.toString()} onValueChange={(value) => setFeedbackForm({ ...feedbackForm, foodQuality: parseInt(value) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(rating => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} Star{rating !== 1 ? 's' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Service Quality</Label>
                <Select value={feedbackForm.service.toString()} onValueChange={(value) => setFeedbackForm({ ...feedbackForm, service: parseInt(value) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(rating => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} Star{rating !== 1 ? 's' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Ambiance</Label>
                <Select value={feedbackForm.ambiance.toString()} onValueChange={(value) => setFeedbackForm({ ...feedbackForm, ambiance: parseInt(value) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(rating => (
                      <SelectItem key={rating} value={rating.toString()}>
                        {rating} Star{rating !== 1 ? 's' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Comments</Label>
              <Textarea
                value={feedbackForm.comments}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })}
                placeholder="Customer comments..."
              />
            </div>

            <div>
              <Label>Suggestions</Label>
              <Textarea
                value={feedbackForm.suggestions}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, suggestions: e.target.value })}
                placeholder="Suggestions for improvement..."
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsFeedbackModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => submitFeedbackMutation.mutate(feedbackForm)}
                disabled={submitFeedbackMutation.isPending}
              >
                {submitFeedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}