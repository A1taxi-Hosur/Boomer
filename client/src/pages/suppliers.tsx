import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Truck, Package, Phone, Mail, MapPin, Star, TrendingUp, AlertCircle } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Supplier {
  id: number;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  rating: number;
  status: 'active' | 'inactive';
  paymentTerms: string;
  deliveryDays: string[];
  minimumOrder: number;
  lastOrderDate: string;
  totalOrders: number;
  notes: string;
}

export default function SuppliersManagement() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [supplierForm, setSupplierForm] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    category: "",
    paymentTerms: "",
    minimumOrder: "",
    notes: "",
    deliveryDays: [] as string[],
    status: true
  });

  // Mock suppliers data
  const suppliersData: Supplier[] = [
    {
      id: 1,
      name: "Fresh Foods Co.",
      contactPerson: "John Smith",
      email: "john@freshfoods.com",
      phone: "+1234567890",
      address: "123 Market Street, City, State 12345",
      category: "produce",
      rating: 4.5,
      status: "active",
      paymentTerms: "Net 30",
      deliveryDays: ["monday", "wednesday", "friday"],
      minimumOrder: 500,
      lastOrderDate: "2025-06-15",
      totalOrders: 45,
      notes: "Reliable supplier for fresh vegetables and fruits"
    },
    {
      id: 2,
      name: "Premium Meats Ltd.",
      contactPerson: "Sarah Johnson",
      email: "sarah@premiummeats.com",
      phone: "+1234567891",
      address: "456 Butcher Lane, City, State 12345",
      category: "meat",
      rating: 4.8,
      status: "active",
      paymentTerms: "Net 15",
      deliveryDays: ["tuesday", "thursday"],
      minimumOrder: 1000,
      lastOrderDate: "2025-06-16",
      totalOrders: 32,
      notes: "High-quality meat supplier with excellent service"
    },
    {
      id: 3,
      name: "Dairy Direct",
      contactPerson: "Mike Wilson",
      email: "mike@dairydirect.com",
      phone: "+1234567892",
      address: "789 Dairy Farm Road, City, State 12345",
      category: "dairy",
      rating: 4.2,
      status: "active",
      paymentTerms: "Net 30",
      deliveryDays: ["monday", "wednesday", "friday"],
      minimumOrder: 300,
      lastOrderDate: "2025-06-17",
      totalOrders: 28,
      notes: "Local dairy supplier with fresh products"
    },
    {
      id: 4,
      name: "Beverage World",
      contactPerson: "Lisa Chen",
      email: "lisa@beverageworld.com",
      phone: "+1234567893",
      address: "321 Beverage Blvd, City, State 12345",
      category: "beverages",
      rating: 4.0,
      status: "inactive",
      paymentTerms: "Net 45",
      deliveryDays: ["monday", "thursday"],
      minimumOrder: 750,
      lastOrderDate: "2025-05-20",
      totalOrders: 18,
      notes: "Wide selection of beverages and soft drinks"
    }
  ];

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "produce", label: "Produce" },
    { value: "meat", label: "Meat & Seafood" },
    { value: "dairy", label: "Dairy" },
    { value: "beverages", label: "Beverages" },
    { value: "dry-goods", label: "Dry Goods" },
    { value: "cleaning", label: "Cleaning Supplies" },
    { value: "packaging", label: "Packaging" }
  ];

  const weekDays = [
    { id: "monday", label: "Monday" },
    { id: "tuesday", label: "Tuesday" },
    { id: "wednesday", label: "Wednesday" },
    { id: "thursday", label: "Thursday" },
    { id: "friday", label: "Friday" },
    { id: "saturday", label: "Saturday" },
    { id: "sunday", label: "Sunday" }
  ];

  const supplierStats = {
    totalSuppliers: suppliersData.length,
    activeSuppliers: suppliersData.filter(s => s.status === 'active').length,
    avgRating: suppliersData.reduce((sum, s) => sum + s.rating, 0) / suppliersData.length,
    totalOrders: suppliersData.reduce((sum, s) => sum + s.totalOrders, 0)
  };

  const filteredSuppliers = selectedCategory === "all" 
    ? suppliersData 
    : suppliersData.filter(s => s.category === selectedCategory);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  const handleDeliveryDayToggle = (day: string) => {
    setSupplierForm(prev => ({
      ...prev,
      deliveryDays: prev.deliveryDays.includes(day) 
        ? prev.deliveryDays.filter(d => d !== day)
        : [...prev.deliveryDays, day]
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Suppliers Management</h1>
          <p className="text-gray-500">Manage your suppliers, orders, and vendor relationships</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Supplier
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Add New Supplier</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Company Name *</Label>
                <Input
                  id="name"
                  value={supplierForm.name}
                  onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                  placeholder="Enter company name"
                />
              </div>
              <div>
                <Label htmlFor="contactPerson">Contact Person *</Label>
                <Input
                  id="contactPerson"
                  value={supplierForm.contactPerson}
                  onChange={(e) => setSupplierForm({ ...supplierForm, contactPerson: e.target.value })}
                  placeholder="Enter contact person"
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={supplierForm.email}
                  onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                  placeholder="supplier@company.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={supplierForm.phone}
                  onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={supplierForm.address}
                  onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                  placeholder="Enter full address"
                />
              </div>
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select value={supplierForm.category} onValueChange={(value) => setSupplierForm({ ...supplierForm, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="paymentTerms">Payment Terms</Label>
                <Select value={supplierForm.paymentTerms} onValueChange={(value) => setSupplierForm({ ...supplierForm, paymentTerms: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment terms" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Net 15">Net 15 Days</SelectItem>
                    <SelectItem value="Net 30">Net 30 Days</SelectItem>
                    <SelectItem value="Net 45">Net 45 Days</SelectItem>
                    <SelectItem value="COD">Cash on Delivery</SelectItem>
                    <SelectItem value="Prepaid">Prepaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="minimumOrder">Minimum Order (₹)</Label>
                <Input
                  id="minimumOrder"
                  type="number"
                  value={supplierForm.minimumOrder}
                  onChange={(e) => setSupplierForm({ ...supplierForm, minimumOrder: e.target.value })}
                  placeholder="500"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="status"
                  checked={supplierForm.status}
                  onCheckedChange={(checked) => setSupplierForm({ ...supplierForm, status: checked })}
                />
                <Label htmlFor="status">Active Supplier</Label>
              </div>
              <div className="col-span-2">
                <Label>Delivery Days</Label>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {weekDays.map((day) => (
                    <div key={day.id} className="flex items-center space-x-2">
                      <Switch
                        id={day.id}
                        checked={supplierForm.deliveryDays.includes(day.id)}
                        onCheckedChange={() => handleDeliveryDayToggle(day.id)}
                      />
                      <Label htmlFor={day.id} className="text-sm">{day.label}</Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={supplierForm.notes}
                  onChange={(e) => setSupplierForm({ ...supplierForm, notes: e.target.value })}
                  placeholder="Additional notes about this supplier..."
                  rows={3}
                />
              </div>
            </div>
            <Button className="w-full mt-4">
              Add Supplier
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Supplier Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Truck className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Suppliers</p>
                <p className="text-2xl font-bold">{supplierStats.totalSuppliers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Suppliers</p>
                <p className="text-2xl font-bold">{supplierStats.activeSuppliers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Star className="h-8 w-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold">{supplierStats.avgRating.toFixed(1)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold">{supplierStats.totalOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Suppliers Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Suppliers Directory</CardTitle>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Payment Terms</TableHead>
                <TableHead>Min Order</TableHead>
                <TableHead>Last Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{supplier.name}</p>
                      <p className="text-sm text-gray-500">{supplier.contactPerson}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Phone className="h-3 w-3 mr-1" />
                        {supplier.phone}
                      </div>
                      <div className="flex items-center text-sm">
                        <Mail className="h-3 w-3 mr-1" />
                        {supplier.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {categories.find(c => c.value === supplier.category)?.label || supplier.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {renderStars(supplier.rating)}
                      <span className="text-sm text-gray-600 ml-2">{supplier.rating}</span>
                    </div>
                  </TableCell>
                  <TableCell>{supplier.paymentTerms}</TableCell>
                  <TableCell>₹{supplier.minimumOrder}</TableCell>
                  <TableCell>{new Date(supplier.lastOrderDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={supplier.status === 'active' ? 'default' : 'secondary'}>
                      {supplier.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm">
                        Order
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}