import { useState } from "react";
import { Bell, AlertTriangle, CheckCircle, Info, X, Settings, Filter, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

interface Notification {
  id: number;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  source: string;
  priority: 'low' | 'medium' | 'high';
  actionRequired?: boolean;
}

interface NotificationSettings {
  lowStockAlerts: boolean;
  orderUpdates: boolean;
  reservationReminders: boolean;
  staffScheduleChanges: boolean;
  paymentAlerts: boolean;
  systemMaintenance: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  pushNotifications: boolean;
  soundEnabled: boolean;
}

export default function NotificationsManagement() {
  const [selectedTab, setSelectedTab] = useState("notifications");
  const [filterType, setFilterType] = useState("all");
  const [filterRead, setFilterRead] = useState("all");

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    lowStockAlerts: true,
    orderUpdates: true,
    reservationReminders: true,
    staffScheduleChanges: false,
    paymentAlerts: true,
    systemMaintenance: true,
    emailNotifications: false,
    smsNotifications: false,
    pushNotifications: true,
    soundEnabled: true
  });

  // Mock notifications data
  const notifications: Notification[] = [
    {
      id: 1,
      type: 'warning',
      title: 'Low Stock Alert',
      message: 'Oil inventory is running low (3 ltr remaining). Minimum stock level is 5 ltr.',
      timestamp: '2025-06-18T15:30:00Z',
      isRead: false,
      source: 'Inventory Management',
      priority: 'high',
      actionRequired: true
    },
    {
      id: 2,
      type: 'info',
      title: 'New Order Received',
      message: 'Order #ORD06934 has been placed for Table 8. Total amount: ₹441',
      timestamp: '2025-06-18T15:25:00Z',
      isRead: false,
      source: 'Order Management',
      priority: 'medium'
    },
    {
      id: 3,
      type: 'success',
      title: 'Order Completed',
      message: 'Order #ORD27092 for Table 5 has been successfully completed and served.',
      timestamp: '2025-06-18T15:20:00Z',
      isRead: true,
      source: 'Kitchen Operations',
      priority: 'low'
    },
    {
      id: 4,
      type: 'warning',
      title: 'Beer Stock Low',
      message: 'Beer Bottles inventory is below minimum threshold (20 pcs remaining).',
      timestamp: '2025-06-18T15:15:00Z',
      isRead: false,
      source: 'Bar Management',
      priority: 'medium',
      actionRequired: true
    },
    {
      id: 5,
      type: 'info',
      title: 'Reservation Reminder',
      message: 'Table reservation for John Smith at 7:00 PM today (Table 12, 4 guests).',
      timestamp: '2025-06-18T15:10:00Z',
      isRead: true,
      source: 'Reservations',
      priority: 'medium'
    },
    {
      id: 6,
      type: 'error',
      title: 'Payment Failed',
      message: 'Payment for Order #ORD12345 failed. Customer needs to retry payment.',
      timestamp: '2025-06-18T15:05:00Z',
      isRead: false,
      source: 'Payment System',
      priority: 'high',
      actionRequired: true
    },
    {
      id: 7,
      type: 'success',
      title: 'Staff Check-in',
      message: 'Sarah Johnson has checked in for evening shift.',
      timestamp: '2025-06-18T14:00:00Z',
      isRead: true,
      source: 'Staff Management',
      priority: 'low'
    },
    {
      id: 8,
      type: 'info',
      title: 'Table Status Update',
      message: 'Table 1 status changed from occupied to available.',
      timestamp: '2025-06-18T13:45:00Z',
      isRead: true,
      source: 'Table Management',
      priority: 'low'
    }
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'error': return <X className="h-5 w-5 text-red-500" />;
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'info': return <Info className="h-5 w-5 text-blue-500" />;
      default: return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    const typeMatch = filterType === 'all' || notification.type === filterType;
    const readMatch = filterRead === 'all' || 
      (filterRead === 'unread' && !notification.isRead) ||
      (filterRead === 'read' && notification.isRead);
    return typeMatch && readMatch;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const highPriorityCount = notifications.filter(n => n.priority === 'high' && !n.isRead).length;
  const actionRequiredCount = notifications.filter(n => n.actionRequired && !n.isRead).length;

  const handleSettingChange = (setting: keyof NotificationSettings, value: boolean) => {
    setNotificationSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const markAsRead = (id: number) => {
    // Simulate marking notification as read
    console.log(`Marking notification ${id} as read`);
  };

  const markAllAsRead = () => {
    // Simulate marking all notifications as read
    console.log('Marking all notifications as read');
  };

  const deleteNotification = (id: number) => {
    // Simulate deleting notification
    console.log(`Deleting notification ${id}`);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500">Manage alerts, messages, and system notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCircle className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Notification Settings</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Alert Types</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'lowStockAlerts', label: 'Low Stock Alerts', description: 'Get notified when inventory is running low' },
                      { key: 'orderUpdates', label: 'Order Updates', description: 'Notifications for new orders and status changes' },
                      { key: 'reservationReminders', label: 'Reservation Reminders', description: 'Alerts for upcoming table reservations' },
                      { key: 'staffScheduleChanges', label: 'Staff Schedule Changes', description: 'Updates on shift changes and staff activities' },
                      { key: 'paymentAlerts', label: 'Payment Alerts', description: 'Notifications for payment issues and confirmations' },
                      { key: 'systemMaintenance', label: 'System Maintenance', description: 'Important system updates and maintenance notices' }
                    ].map((setting) => (
                      <div key={setting.key} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{setting.label}</p>
                          <p className="text-sm text-gray-600">{setting.description}</p>
                        </div>
                        <Switch
                          checked={notificationSettings[setting.key as keyof NotificationSettings] as boolean}
                          onCheckedChange={(checked) => handleSettingChange(setting.key as keyof NotificationSettings, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-lg font-semibold mb-4">Delivery Methods</h3>
                  <div className="space-y-3">
                    {[
                      { key: 'pushNotifications', label: 'Push Notifications', description: 'In-app notifications' },
                      { key: 'emailNotifications', label: 'Email Notifications', description: 'Send alerts to email' },
                      { key: 'smsNotifications', label: 'SMS Notifications', description: 'Send alerts via SMS' },
                      { key: 'soundEnabled', label: 'Sound Alerts', description: 'Play sound for notifications' }
                    ].map((setting) => (
                      <div key={setting.key} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{setting.label}</p>
                          <p className="text-sm text-gray-600">{setting.description}</p>
                        </div>
                        <Switch
                          checked={notificationSettings[setting.key as keyof NotificationSettings] as boolean}
                          onCheckedChange={(checked) => handleSettingChange(setting.key as keyof NotificationSettings, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Button className="w-full mt-4">
                Save Settings
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Notification Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Bell className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Notifications</p>
                <p className="text-2xl font-bold">{notifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Unread</p>
                <p className="text-2xl font-bold">{unreadCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <X className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">High Priority</p>
                <p className="text-2xl font-bold">{highPriorityCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Action Required</p>
                <p className="text-2xl font-bold">{actionRequiredCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications Management */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="notifications">All Notifications</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Notifications</CardTitle>
                <div className="flex gap-4">
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterRead} onValueChange={setFilterRead}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="unread">Unread</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredNotifications.map((notification) => (
                  <Card key={notification.id} className={`border-2 ${!notification.isRead ? 'bg-blue-50 border-blue-200' : ''}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-semibold">{notification.title}</h3>
                              <Badge variant={getPriorityColor(notification.priority)}>
                                {notification.priority}
                              </Badge>
                              {notification.actionRequired && (
                                <Badge variant="destructive">Action Required</Badge>
                              )}
                              {!notification.isRead && (
                                <Badge variant="default">New</Badge>
                              )}
                            </div>
                            <p className="text-gray-700 mb-2">{notification.message}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span>{notification.source}</span>
                              <span>•</span>
                              <span>{new Date(notification.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {!notification.isRead && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsRead(notification.id)}
                            >
                              Mark Read
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteNotification(notification.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archived" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Archived Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Archive className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No Archived Notifications</h3>
                <p className="mt-1 text-sm text-gray-500">Archived notifications will appear here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}