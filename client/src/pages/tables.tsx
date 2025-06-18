import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Users, Clock, QrCode } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import OrderModal from "@/components/order/order-modal";
import type { Table, InsertTable } from "@shared/schema";
import type { TableStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Tables() {
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedTableId, setSelectedTableId] = useState<number | undefined>();
  const [tableForm, setTableForm] = useState<InsertTable>({
    number: 1,
    capacity: 4,
    status: "available",
    qrCode: null,
  });
  const { toast } = useToast();

  const { data: tables = [] } = useQuery<Table[]>({
    queryKey: ["/api/tables"],
  });

  const createTableMutation = useMutation({
    mutationFn: async (tableData: InsertTable) => {
      await apiRequest("POST", "/api/tables", tableData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tables"] });
      toast({ title: "Table created successfully" });
      setIsAddTableOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create table", variant: "destructive" });
    },
  });

  const updateTableStatusMutation = useMutation({
    mutationFn: async ({ tableId, status }: { tableId: number; status: TableStatus }) => {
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

  const resetForm = () => {
    setTableForm({
      number: Math.max(...tables.map(t => t.number), 0) + 1,
      capacity: 4,
      status: "available",
      qrCode: null,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if table number already exists
    if (tables.some(table => table.number === tableForm.number)) {
      toast({ title: "Table number already exists", variant: "destructive" });
      return;
    }

    const tableData: InsertTable = {
      ...tableForm,
      qrCode: `QR_TABLE_${tableForm.number}`,
    };

    createTableMutation.mutate(tableData);
  };

  const handleTableClick = (table: Table) => {
    if (table.status === "available") {
      setSelectedTableId(table.id);
      setIsOrderModalOpen(true);
    }
  };

  const handleStatusUpdate = (tableId: number, status: TableStatus) => {
    updateTableStatusMutation.mutate({ tableId, status });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "occupied":
        return "bg-green-100 text-green-800";
      case "reserved":
        return "bg-yellow-100 text-yellow-800";
      case "cleaning":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTableCardStyle = (status: string) => {
    switch (status) {
      case "occupied":
        return "border-green-500 bg-green-50";
      case "reserved":
        return "border-yellow-500 bg-yellow-50";
      case "cleaning":
        return "border-blue-500 bg-blue-50";
      default:
        return "border-gray-300 bg-white hover:bg-gray-50";
    }
  };

  const statusOptions: { value: TableStatus; label: string }[] = [
    { value: "available", label: "Available" },
    { value: "occupied", label: "Occupied" },
    { value: "reserved", label: "Reserved" },
    { value: "cleaning", label: "Cleaning" },
  ];

  return (
    <>
      <Header title="Table Management" />
      <main className="flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Tables</h1>
          <Dialog open={isAddTableOpen} onOpenChange={setIsAddTableOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Table
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Table</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="number">Table Number *</Label>
                  <Input
                    id="number"
                    type="number"
                    min="1"
                    value={tableForm.number}
                    onChange={(e) => setTableForm({ ...tableForm, number: Number(e.target.value) })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="capacity">Capacity *</Label>
                  <Input
                    id="capacity"
                    type="number"
                    min="1"
                    max="12"
                    value={tableForm.capacity}
                    onChange={(e) => setTableForm({ ...tableForm, capacity: Number(e.target.value) })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="status">Initial Status</Label>
                  <Select
                    value={tableForm.status}
                    onValueChange={(value: TableStatus) => setTableForm({ ...tableForm, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex space-x-2">
                  <Button type="submit" disabled={createTableMutation.isPending}>
                    {createTableMutation.isPending ? "Creating..." : "Create Table"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsAddTableOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {tables.map((table) => (
            <Card
              key={table.id}
              className={cn(
                "cursor-pointer transition-all duration-200 border-2",
                getTableCardStyle(table.status),
                table.status === "available" && "hover:shadow-md"
              )}
              onClick={() => handleTableClick(table)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold">Table {table.number}</h3>
                  <Badge className={getStatusColor(table.status)}>
                    {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                  </Badge>
                </div>

                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
                  <Users className="h-4 w-4" />
                  <span>{table.capacity} seats</span>
                </div>

                <div className="flex items-center justify-between">
                  <Select
                    value={table.status}
                    onValueChange={(value: TableStatus) => handleStatusUpdate(table.id, value)}
                  >
                    <SelectTrigger className="w-24 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <QrCode className="h-4 w-4" />
                  </Button>
                </div>

                {table.status === "available" && (
                  <div className="mt-2">
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTableId(table.id);
                        setIsOrderModalOpen(true);
                      }}
                    >
                      Take Order
                    </Button>
                  </div>
                )}

                {table.status === "occupied" && (
                  <div className="mt-2 text-xs text-gray-500 flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    <span>Active order</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <OrderModal
          isOpen={isOrderModalOpen}
          onClose={() => setIsOrderModalOpen(false)}
          tableId={selectedTableId}
          onOrderCreated={() => {
            setIsOrderModalOpen(false);
            // Refresh tables to update status
          }}
        />
      </main>
    </>
  );
}
