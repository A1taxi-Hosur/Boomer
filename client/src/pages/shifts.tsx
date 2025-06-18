import { useState } from "react";
import { Calendar, Clock, Users, Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Shift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  staff: Array<{
    id: number;
    name: string;
    role: string;
  }>;
  date: string;
  status: 'scheduled' | 'active' | 'completed';
}

export default function ShiftsManagement() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [shiftForm, setShiftForm] = useState({
    name: "",
    startTime: "",
    endTime: "",
    date: "",
    staffIds: [] as number[]
  });

  const shifts: Shift[] = [
    {
      id: 1,
      name: "Morning Shift",
      startTime: "06:00",
      endTime: "14:00",
      staff: [
        { id: 1, name: "John Smith", role: "Manager" },
        { id: 2, name: "Sarah Johnson", role: "Waiter" },
        { id: 3, name: "Mike Chen", role: "Chef" }
      ],
      date: "2025-06-18",
      status: "active"
    },
    {
      id: 2,
      name: "Evening Shift",
      startTime: "14:00",
      endTime: "22:00",
      staff: [
        { id: 4, name: "Lisa Brown", role: "Bartender" },
        { id: 5, name: "Tom Wilson", role: "Waiter" },
        { id: 6, name: "Emma Davis", role: "Host" }
      ],
      date: "2025-06-18",
      status: "scheduled"
    },
    {
      id: 3,
      name: "Night Shift",
      startTime: "22:00",
      endTime: "06:00",
      staff: [
        { id: 7, name: "Alex Johnson", role: "Security" },
        { id: 8, name: "Maria Garcia", role: "Cleaner" }
      ],
      date: "2025-06-18",
      status: "scheduled"
    }
  ];

  const availableStaff = [
    { id: 1, name: "John Smith", role: "Manager" },
    { id: 2, name: "Sarah Johnson", role: "Waiter" },
    { id: 3, name: "Mike Chen", role: "Chef" },
    { id: 4, name: "Lisa Brown", role: "Bartender" },
    { id: 5, name: "Tom Wilson", role: "Waiter" },
    { id: 6, name: "Emma Davis", role: "Host" },
    { id: 7, name: "Alex Johnson", role: "Security" },
    { id: 8, name: "Maria Garcia", role: "Cleaner" }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'scheduled': return 'secondary';
      case 'completed': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shift Management</h1>
          <p className="text-gray-500">Manage staff schedules and shift assignments</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Shift
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Shift</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Shift Name *</Label>
                <Input
                  id="name"
                  value={shiftForm.name}
                  onChange={(e) => setShiftForm({ ...shiftForm, name: e.target.value })}
                  placeholder="e.g., Morning Shift"
                />
              </div>
              <div>
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={shiftForm.date}
                  onChange={(e) => setShiftForm({ ...shiftForm, date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="startTime">Start Time *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={shiftForm.startTime}
                  onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="endTime">End Time *</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={shiftForm.endTime}
                  onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label>Assign Staff</Label>
                <div className="mt-2 space-y-2">
                  {availableStaff.map((staff) => (
                    <div key={staff.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`staff-${staff.id}`}
                        checked={shiftForm.staffIds.includes(staff.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setShiftForm({ ...shiftForm, staffIds: [...shiftForm.staffIds, staff.id] });
                          } else {
                            setShiftForm({ ...shiftForm, staffIds: shiftForm.staffIds.filter(id => id !== staff.id) });
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor={`staff-${staff.id}`} className="text-sm">
                        {staff.name} - {staff.role}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <Button className="w-full mt-4">
              Create Shift
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Today's Shifts</p>
                <p className="text-2xl font-bold">{shifts.filter(s => s.date === new Date().toISOString().split('T')[0]).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Shifts</p>
                <p className="text-2xl font-bold">{shifts.filter(s => s.status === 'active').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Staff On Duty</p>
                <p className="text-2xl font-bold">{shifts.filter(s => s.status === 'active').reduce((total, shift) => total + shift.staff.length, 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="today" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="today">Today's Shifts</TabsTrigger>
          <TabsTrigger value="week">This Week</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Shift Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shift Name</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Staff Assigned</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shifts.filter(shift => shift.date === new Date().toISOString().split('T')[0]).map((shift) => (
                    <TableRow key={shift.id}>
                      <TableCell className="font-medium">{shift.name}</TableCell>
                      <TableCell>{shift.startTime} - {shift.endTime}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {shift.staff.map((staff) => (
                            <Badge key={staff.id} variant="outline" className="mr-1">
                              {staff.name} ({staff.role})
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(shift.status)}>
                          {shift.status}
                        </Badge>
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

        <TabsContent value="week" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Schedule Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Weekly View</h3>
                <p className="mt-1 text-sm text-gray-500">Weekly shift overview will be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Schedule Planning</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Clock className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Schedule Builder</h3>
                <p className="mt-1 text-sm text-gray-500">Advanced scheduling tools will be available here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}