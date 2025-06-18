import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Users, Clock, DollarSign, Badge, Phone, Mail, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge as UIBadge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Staff {
  id: number;
  name: string;
  role: string;
  email: string;
  phone: string;
  hourlyRate: number;
  status: 'active' | 'inactive' | 'on-leave';
  shiftType: 'morning' | 'evening' | 'night' | 'full-time';
  hireDate: string;
  permissions: string[];
}

export default function StaffManagement() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [staffForm, setStaffForm] = useState({
    name: "",
    role: "",
    email: "",
    phone: "",
    hourlyRate: "",
    shiftType: "morning",
    permissions: [] as string[]
  });

  // Mock data for demonstration - in real app, this would come from API
  const staffData: Staff[] = [
    {
      id: 1,
      name: "John Smith",
      role: "Manager",
      email: "john@boomers.com",
      phone: "+1234567890",
      hourlyRate: 25,
      status: "active",
      shiftType: "full-time",
      hireDate: "2024-01-15",
      permissions: ["orders", "inventory", "staff", "reports"]
    },
    {
      id: 2,
      name: "Sarah Johnson",
      role: "Waiter",
      email: "sarah@boomers.com",
      phone: "+1234567891",
      hourlyRate: 15,
      status: "active",
      shiftType: "evening",
      hireDate: "2024-03-01",
      permissions: ["orders", "tables"]
    },
    {
      id: 3,
      name: "Mike Chen",
      role: "Chef",
      email: "mike@boomers.com",
      phone: "+1234567892",
      hourlyRate: 22,
      status: "active",
      shiftType: "morning",
      hireDate: "2024-02-15",
      permissions: ["kitchen", "inventory"]
    },
    {
      id: 4,
      name: "Lisa Brown",
      role: "Bartender",
      email: "lisa@boomers.com",
      phone: "+1234567893",
      hourlyRate: 18,
      status: "on-leave",
      shiftType: "night",
      hireDate: "2024-04-01",
      permissions: ["bar", "orders"]
    }
  ];

  const roles = [
    "Manager", "Assistant Manager", "Waiter", "Waitress", "Chef", "Sous Chef", 
    "Bartender", "Host", "Cashier", "Kitchen Assistant", "Cleaner"
  ];

  const permissionOptions = [
    { id: "orders", label: "Manage Orders" },
    { id: "kitchen", label: "Kitchen Operations" },
    { id: "bar", label: "Bar Management" },
    { id: "tables", label: "Table Management" },
    { id: "inventory", label: "Inventory Control" },
    { id: "staff", label: "Staff Management" },
    { id: "reports", label: "View Reports" },
    { id: "settings", label: "System Settings" }
  ];

  const staffStats = {
    totalStaff: staffData.length,
    activeStaff: staffData.filter(s => s.status === 'active').length,
    onLeave: staffData.filter(s => s.status === 'on-leave').length,
    totalPayroll: staffData.reduce((sum, staff) => sum + (staff.hourlyRate * 40), 0) // Assuming 40 hours/week
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'inactive': return 'secondary';
      case 'on-leave': return 'destructive';
      default: return 'outline';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-500">Manage your restaurant staff, roles, and schedules</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Staff Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div>
                <Label htmlFor="role">Role *</Label>
                <Select value={staffForm.role} onValueChange={(value) => setStaffForm({ ...staffForm, role: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  placeholder="staff@boomers.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              <div>
                <Label htmlFor="hourlyRate">Hourly Rate (₹)</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  value={staffForm.hourlyRate}
                  onChange={(e) => setStaffForm({ ...staffForm, hourlyRate: e.target.value })}
                  placeholder="15"
                />
              </div>
              <div>
                <Label htmlFor="shiftType">Shift Type</Label>
                <Select value={staffForm.shiftType} onValueChange={(value) => setStaffForm({ ...staffForm, shiftType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning (6AM - 2PM)</SelectItem>
                    <SelectItem value="evening">Evening (2PM - 10PM)</SelectItem>
                    <SelectItem value="night">Night (10PM - 6AM)</SelectItem>
                    <SelectItem value="full-time">Full Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Permissions</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {permissionOptions.map((permission) => (
                    <div key={permission.id} className="flex items-center space-x-2">
                      <Switch
                        id={permission.id}
                        checked={staffForm.permissions.includes(permission.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setStaffForm({ ...staffForm, permissions: [...staffForm.permissions, permission.id] });
                          } else {
                            setStaffForm({ ...staffForm, permissions: staffForm.permissions.filter(p => p !== permission.id) });
                          }
                        }}
                      />
                      <Label htmlFor={permission.id} className="text-sm">{permission.label}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <Button className="w-full mt-4">
              Add Staff Member
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Staff Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Staff</p>
                <p className="text-2xl font-bold">{staffStats.totalStaff}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Badge className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold">{staffStats.activeStaff}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">On Leave</p>
                <p className="text-2xl font-bold">{staffStats.onLeave}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Weekly Payroll</p>
                <p className="text-2xl font-bold">₹{staffStats.totalPayroll}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Management Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Staff Overview</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Staff Directory</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Hourly Rate</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staffData.map((staff) => (
                    <TableRow key={staff.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarFallback>{getInitials(staff.name)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{staff.name}</p>
                            <p className="text-sm text-gray-500">Hired: {new Date(staff.hireDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <UIBadge variant="outline">{staff.role}</UIBadge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center text-sm">
                            <Mail className="h-3 w-3 mr-1" />
                            {staff.email}
                          </div>
                          <div className="flex items-center text-sm">
                            <Phone className="h-3 w-3 mr-1" />
                            {staff.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>₹{staff.hourlyRate}/hr</TableCell>
                      <TableCell>
                        <UIBadge variant="secondary">{staff.shiftType}</UIBadge>
                      </TableCell>
                      <TableCell>
                        <UIBadge variant={getStatusColor(staff.status)}>
                          {staff.status.replace('-', ' ')}
                        </UIBadge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Clock className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Schedule Management</h3>
                <p className="mt-1 text-sm text-gray-500">Staff scheduling feature will be implemented here</p>
                <Button className="mt-4">
                  Create Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Staff Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Badge className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Performance Tracking</h3>
                <p className="mt-1 text-sm text-gray-500">Performance metrics and evaluations will be shown here</p>
                <Button className="mt-4">
                  View Reports
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}