import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Settings as SettingsIcon, 
  Store, 
  Bell, 
  Printer, 
  Shield, 
  DollarSign,
  Clock,
  Users,
  Wifi,
  Download,
  Upload,
  Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/header";

export default function Settings() {
  const { toast } = useToast();

  // Restaurant Settings
  const [restaurantSettings, setRestaurantSettings] = useState({
    name: "Boomer's Club",
    address: "123 Main Street, Mumbai, Maharashtra 400001",
    phone: "+91 98765 43210",
    email: "info@boomersclub.com",
    website: "www.boomersclub.com",
    gstin: "27ABCDE1234F1Z5",
    currency: "INR",
    timezone: "Asia/Kolkata",
    defaultTaxRate: "18",
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    orderNotifications: true,
    lowStockAlerts: true,
    dailyReports: true,
    promotionNotifications: false,
    emailNotifications: true,
    smsNotifications: false,
    soundAlerts: true,
  });

  // Printing Settings
  const [printingSettings, setPrintingSettings] = useState({
    kotPrinter: "Kitchen Printer 1",
    receiptPrinter: "Receipt Printer 1",
    autoKotPrint: true,
    autoReceiptPrint: false,
    copies: "1",
    paperSize: "80mm",
  });

  // System Settings
  const [systemSettings, setSystemSettings] = useState({
    autoLogout: "30",
    orderTimeout: "45",
    tableBookingDuration: "120",
    lowStockThreshold: "10",
    backupFrequency: "daily",
    dataRetention: "365",
  });

  // User Management
  const [users] = useState([
    { id: 1, name: "Admin User", email: "admin@boomersclub.com", role: "admin", status: "active" },
    { id: 2, name: "Manager", email: "manager@boomersclub.com", role: "manager", status: "active" },
    { id: 3, name: "Staff 1", email: "staff1@boomersclub.com", role: "staff", status: "active" },
    { id: 4, name: "Staff 2", email: "staff2@boomersclub.com", role: "staff", status: "inactive" },
  ]);

  const handleSaveRestaurantSettings = () => {
    toast({ title: "Restaurant settings saved successfully" });
  };

  const handleSaveNotificationSettings = () => {
    toast({ title: "Notification settings saved successfully" });
  };

  const handleSavePrintingSettings = () => {
    toast({ title: "Printing settings saved successfully" });
  };

  const handleSaveSystemSettings = () => {
    toast({ title: "System settings saved successfully" });
  };

  const handleBackupData = () => {
    toast({ title: "Data backup initiated" });
  };

  const handleRestoreData = () => {
    toast({ title: "Data restore initiated" });
  };

  return (
    <>
      <Header title="Settings" />
      <main className="flex-1 overflow-auto p-6">
        <Tabs defaultValue="restaurant" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="restaurant">Restaurant</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="printing">Printing</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
          </TabsList>

          {/* Restaurant Settings */}
          <TabsContent value="restaurant">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  Restaurant Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="restaurantName">Restaurant Name</Label>
                    <Input
                      id="restaurantName"
                      value={restaurantSettings.name}
                      onChange={(e) => setRestaurantSettings({ ...restaurantSettings, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={restaurantSettings.phone}
                      onChange={(e) => setRestaurantSettings({ ...restaurantSettings, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={restaurantSettings.email}
                      onChange={(e) => setRestaurantSettings({ ...restaurantSettings, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={restaurantSettings.website}
                      onChange={(e) => setRestaurantSettings({ ...restaurantSettings, website: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="gstin">GSTIN</Label>
                    <Input
                      id="gstin"
                      value={restaurantSettings.gstin}
                      onChange={(e) => setRestaurantSettings({ ...restaurantSettings, gstin: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={restaurantSettings.currency}
                      onValueChange={(value) => setRestaurantSettings({ ...restaurantSettings, currency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select
                      value={restaurantSettings.timezone}
                      onValueChange={(value) => setRestaurantSettings({ ...restaurantSettings, timezone: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Kolkata">Asia/Kolkata</SelectItem>
                        <SelectItem value="Asia/Dubai">Asia/Dubai</SelectItem>
                        <SelectItem value="America/New_York">America/New_York</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="taxRate">Default Tax Rate (%)</Label>
                    <Input
                      id="taxRate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={restaurantSettings.defaultTaxRate}
                      onChange={(e) => setRestaurantSettings({ ...restaurantSettings, defaultTaxRate: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={restaurantSettings.address}
                    onChange={(e) => setRestaurantSettings({ ...restaurantSettings, address: e.target.value })}
                    rows={3}
                  />
                </div>
                <Button onClick={handleSaveRestaurantSettings}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Restaurant Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Order Notifications</Label>
                      <p className="text-sm text-gray-500">Get notified when new orders are placed</p>
                    </div>
                    <Switch
                      checked={notificationSettings.orderNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, orderNotifications: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Low Stock Alerts</Label>
                      <p className="text-sm text-gray-500">Get alerted when inventory is running low</p>
                    </div>
                    <Switch
                      checked={notificationSettings.lowStockAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, lowStockAlerts: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Daily Reports</Label>
                      <p className="text-sm text-gray-500">Receive daily sales and performance reports</p>
                    </div>
                    <Switch
                      checked={notificationSettings.dailyReports}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, dailyReports: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-gray-500">Send notifications via email</p>
                    </div>
                    <Switch
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, emailNotifications: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Sound Alerts</Label>
                      <p className="text-sm text-gray-500">Play sound for important notifications</p>
                    </div>
                    <Switch
                      checked={notificationSettings.soundAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, soundAlerts: checked })}
                    />
                  </div>
                </div>
                <Button onClick={handleSaveNotificationSettings}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Notification Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Printing Settings */}
          <TabsContent value="printing">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Printer className="h-5 w-5" />
                  Printing Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="kotPrinter">KOT Printer</Label>
                    <Select
                      value={printingSettings.kotPrinter}
                      onValueChange={(value) => setPrintingSettings({ ...printingSettings, kotPrinter: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Kitchen Printer 1">Kitchen Printer 1</SelectItem>
                        <SelectItem value="Kitchen Printer 2">Kitchen Printer 2</SelectItem>
                        <SelectItem value="None">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="receiptPrinter">Receipt Printer</Label>
                    <Select
                      value={printingSettings.receiptPrinter}
                      onValueChange={(value) => setPrintingSettings({ ...printingSettings, receiptPrinter: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Receipt Printer 1">Receipt Printer 1</SelectItem>
                        <SelectItem value="Receipt Printer 2">Receipt Printer 2</SelectItem>
                        <SelectItem value="None">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="copies">Number of Copies</Label>
                    <Input
                      id="copies"
                      type="number"
                      min="1"
                      max="5"
                      value={printingSettings.copies}
                      onChange={(e) => setPrintingSettings({ ...printingSettings, copies: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="paperSize">Paper Size</Label>
                    <Select
                      value={printingSettings.paperSize}
                      onValueChange={(value) => setPrintingSettings({ ...printingSettings, paperSize: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="80mm">80mm</SelectItem>
                        <SelectItem value="58mm">58mm</SelectItem>
                        <SelectItem value="A4">A4</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto Print KOT</Label>
                      <p className="text-sm text-gray-500">Automatically print KOT when order is placed</p>
                    </div>
                    <Switch
                      checked={printingSettings.autoKotPrint}
                      onCheckedChange={(checked) => setPrintingSettings({ ...printingSettings, autoKotPrint: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto Print Receipt</Label>
                      <p className="text-sm text-gray-500">Automatically print receipt when order is completed</p>
                    </div>
                    <Switch
                      checked={printingSettings.autoReceiptPrint}
                      onCheckedChange={(checked) => setPrintingSettings({ ...printingSettings, autoReceiptPrint: checked })}
                    />
                  </div>
                </div>
                <Button onClick={handleSavePrintingSettings}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Printing Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Settings */}
          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SettingsIcon className="h-5 w-5" />
                  System Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="autoLogout">Auto Logout (minutes)</Label>
                    <Input
                      id="autoLogout"
                      type="number"
                      min="5"
                      max="120"
                      value={systemSettings.autoLogout}
                      onChange={(e) => setSystemSettings({ ...systemSettings, autoLogout: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="orderTimeout">Order Timeout (minutes)</Label>
                    <Input
                      id="orderTimeout"
                      type="number"
                      min="15"
                      max="180"
                      value={systemSettings.orderTimeout}
                      onChange={(e) => setSystemSettings({ ...systemSettings, orderTimeout: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="tableBooking">Table Booking Duration (minutes)</Label>
                    <Input
                      id="tableBooking"
                      type="number"
                      min="30"
                      max="480"
                      value={systemSettings.tableBookingDuration}
                      onChange={(e) => setSystemSettings({ ...systemSettings, tableBookingDuration: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lowStock">Low Stock Threshold (%)</Label>
                    <Input
                      id="lowStock"
                      type="number"
                      min="1"
                      max="50"
                      value={systemSettings.lowStockThreshold}
                      onChange={(e) => setSystemSettings({ ...systemSettings, lowStockThreshold: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="backupFreq">Backup Frequency</Label>
                    <Select
                      value={systemSettings.backupFrequency}
                      onValueChange={(value) => setSystemSettings({ ...systemSettings, backupFrequency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="dataRetention">Data Retention (days)</Label>
                    <Input
                      id="dataRetention"
                      type="number"
                      min="30"
                      max="2555"
                      value={systemSettings.dataRetention}
                      onChange={(e) => setSystemSettings({ ...systemSettings, dataRetention: e.target.value })}
                    />
                  </div>
                </div>
                <Button onClick={handleSaveSystemSettings}>
                  <Save className="h-4 w-4 mr-2" />
                  Save System Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  User Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                          {user.role}
                        </Badge>
                        <Badge variant={user.status === "active" ? "default" : "secondary"}>
                          {user.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button className="w-full" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Add New User
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Management */}
          <TabsContent value="data">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Data Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center space-y-2">
                        <Download className="h-8 w-8 mx-auto text-blue-600" />
                        <h3 className="font-medium">Backup Data</h3>
                        <p className="text-sm text-gray-500">Download a complete backup of your restaurant data</p>
                        <Button onClick={handleBackupData} variant="outline" className="w-full">
                          Download Backup
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center space-y-2">
                        <Upload className="h-8 w-8 mx-auto text-green-600" />
                        <h3 className="font-medium">Restore Data</h3>
                        <p className="text-sm text-gray-500">Restore your restaurant data from a backup file</p>
                        <Button onClick={handleRestoreData} variant="outline" className="w-full">
                          Upload & Restore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <Shield className="h-5 w-5" />
                    <strong>Data Security Notice</strong>
                  </div>
                  <p className="text-sm text-yellow-700 mt-2">
                    Your data is automatically backed up daily. Ensure you have proper permissions before performing restore operations.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}