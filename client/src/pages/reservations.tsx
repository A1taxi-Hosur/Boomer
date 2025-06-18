import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Calendar, Users, Clock, Phone, Mail, CheckCircle, XCircle, AlertCircle } from "lucide-react";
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
import { Calendar as DatePicker } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Reservation {
  id: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  tableNumber?: number;
  status: 'confirmed' | 'pending' | 'seated' | 'completed' | 'cancelled' | 'no-show';
  specialRequests?: string;
  createdAt: string;
}

export default function ReservationsManagement() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [reservationForm, setReservationForm] = useState({
    guestName: "",
    guestPhone: "",
    guestEmail: "",
    partySize: "",
    reservationDate: new Date(),
    reservationTime: "",
    specialRequests: ""
  });

  // Mock reservations data - in real app, this would come from API
  const reservationsData: Reservation[] = [
    {
      id: 1,
      guestName: "John Doe",
      guestPhone: "+1234567890",
      guestEmail: "john@example.com",
      partySize: 4,
      reservationDate: "2025-06-18",
      reservationTime: "19:00",
      tableNumber: 5,
      status: "confirmed",
      specialRequests: "Birthday celebration",
      createdAt: "2025-06-17T10:00:00Z"
    },
    {
      id: 2,
      guestName: "Sarah Smith",
      guestPhone: "+1234567891",
      guestEmail: "sarah@example.com",
      partySize: 2,
      reservationDate: "2025-06-18",
      reservationTime: "20:30",
      status: "pending",
      specialRequests: "Window table preferred",
      createdAt: "2025-06-18T09:30:00Z"
    },
    {
      id: 3,
      guestName: "Mike Johnson",
      guestPhone: "+1234567892",
      guestEmail: "mike@example.com",
      partySize: 6,
      reservationDate: "2025-06-18",
      reservationTime: "18:00",
      tableNumber: 12,
      status: "seated",
      createdAt: "2025-06-18T11:00:00Z"
    }
  ];

  const timeSlots = [
    "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", 
    "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"
  ];

  const reservationStats = {
    totalToday: reservationsData.filter(r => r.reservationDate === format(new Date(), 'yyyy-MM-dd')).length,
    confirmed: reservationsData.filter(r => r.status === 'confirmed').length,
    pending: reservationsData.filter(r => r.status === 'pending').length,
    seated: reservationsData.filter(r => r.status === 'seated').length
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'pending': return 'secondary';
      case 'seated': return 'default';
      case 'completed': return 'outline';
      case 'cancelled': return 'destructive';
      case 'no-show': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      case 'seated': return <Users className="h-4 w-4" />;
      case 'cancelled': 
      case 'no-show': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reservations</h1>
          <p className="text-gray-500">Manage table reservations and guest bookings</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Reservation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Reservation</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="guestName">Guest Name *</Label>
                <Input
                  id="guestName"
                  value={reservationForm.guestName}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestName: e.target.value })}
                  placeholder="Enter guest name"
                />
              </div>
              <div>
                <Label htmlFor="guestPhone">Phone Number *</Label>
                <Input
                  id="guestPhone"
                  value={reservationForm.guestPhone}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestPhone: e.target.value })}
                  placeholder="+1234567890"
                />
              </div>
              <div>
                <Label htmlFor="guestEmail">Email</Label>
                <Input
                  id="guestEmail"
                  type="email"
                  value={reservationForm.guestEmail}
                  onChange={(e) => setReservationForm({ ...reservationForm, guestEmail: e.target.value })}
                  placeholder="guest@example.com"
                />
              </div>
              <div>
                <Label htmlFor="partySize">Party Size *</Label>
                <Select value={reservationForm.partySize} onValueChange={(value) => setReservationForm({ ...reservationForm, partySize: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select party size" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map((size) => (
                      <SelectItem key={size} value={size.toString()}>{size} {size === 1 ? 'person' : 'people'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Reservation Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !reservationForm.reservationDate && "text-muted-foreground")}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {reservationForm.reservationDate ? format(reservationForm.reservationDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <DatePicker
                      mode="single"
                      selected={reservationForm.reservationDate}
                      onSelect={(date) => date && setReservationForm({ ...reservationForm, reservationDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label htmlFor="reservationTime">Time *</Label>
                <Select value={reservationForm.reservationTime} onValueChange={(value) => setReservationForm({ ...reservationForm, reservationTime: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((time) => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label htmlFor="specialRequests">Special Requests</Label>
                <Textarea
                  id="specialRequests"
                  value={reservationForm.specialRequests}
                  onChange={(e) => setReservationForm({ ...reservationForm, specialRequests: e.target.value })}
                  placeholder="Any special requirements or notes..."
                  rows={3}
                />
              </div>
            </div>
            <Button className="w-full mt-4">
              Create Reservation
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Reservation Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Today's Reservations</p>
                <p className="text-2xl font-bold">{reservationStats.totalToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold">{reservationStats.confirmed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold">{reservationStats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Currently Seated</p>
                <p className="text-2xl font-bold">{reservationStats.seated}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reservations Management */}
      <Tabs defaultValue="today" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="today">Today's Reservations</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Reservations - {format(new Date(), 'MMMM d, yyyy')}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Party Size</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Special Requests</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reservationsData
                    .filter(reservation => reservation.reservationDate === format(new Date(), 'yyyy-MM-dd'))
                    .map((reservation) => (
                    <TableRow key={reservation.id}>
                      <TableCell className="font-medium">{reservation.guestName}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center text-sm">
                            <Phone className="h-3 w-3 mr-1" />
                            {reservation.guestPhone}
                          </div>
                          {reservation.guestEmail && (
                            <div className="flex items-center text-sm">
                              <Mail className="h-3 w-3 mr-1" />
                              {reservation.guestEmail}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {reservation.partySize}
                        </div>
                      </TableCell>
                      <TableCell>{reservation.reservationTime}</TableCell>
                      <TableCell>
                        {reservation.tableNumber ? (
                          <Badge variant="outline">Table {reservation.tableNumber}</Badge>
                        ) : (
                          <span className="text-gray-400">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(reservation.status)} className="flex items-center gap-1 w-fit">
                          {getStatusIcon(reservation.status)}
                          {reservation.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {reservation.specialRequests ? (
                          <span className="text-sm text-gray-600">{reservation.specialRequests}</span>
                        ) : (
                          <span className="text-gray-400">None</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm">
                            Seat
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

        <TabsContent value="upcoming" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Reservations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Upcoming Reservations</h3>
                <p className="mt-1 text-sm text-gray-500">Future reservations will be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reservation History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Clock className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Reservation History</h3>
                <p className="mt-1 text-sm text-gray-500">Past reservations and analytics will be shown here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}