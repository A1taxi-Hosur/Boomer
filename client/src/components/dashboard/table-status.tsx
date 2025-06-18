import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Table } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TableStatusProps {
  tables: Table[];
  onTableClick: (tableId: number) => void;
}

export default function TableStatus({ tables, onTableClick }: TableStatusProps) {
  const getTableStyle = (status: string) => {
    switch (status) {
      case "occupied":
        return "table-occupied";
      case "reserved":
        return "table-reserved";
      case "cleaning":
        return "table-cleaning";
      default:
        return "table-available";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "occupied":
        return "bg-green-500";
      case "reserved":
        return "bg-yellow-500";
      case "cleaning":
        return "bg-blue-500";
      default:
        return "bg-gray-300";
    }
  };

  const statusCounts = tables.reduce(
    (acc, table) => {
      acc[table.status] = (acc[table.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <Card>
      <CardHeader className="border-b border-gray-200">
        <CardTitle className="text-lg font-semibold">Table Status</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-4 gap-3 mb-4">
          {tables.slice(0, 16).map((table) => (
            <div key={table.id} className="relative">
              <Button
                variant="outline"
                className={cn(
                  "w-12 h-12 border-2 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors",
                  getTableStyle(table.status)
                )}
                onClick={() => onTableClick(table.id)}
              >
                {table.number}
              </Button>
              {table.status !== "available" && (
                <div className={cn("absolute -top-1 -right-1 w-4 h-4 rounded-full", getStatusColor(table.status))} />
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Occupied ({statusCounts.occupied || 0})</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Reserved ({statusCounts.reserved || 0})</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-sm text-gray-600">Cleaning ({statusCounts.cleaning || 0})</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
            <span className="text-sm text-gray-600">Available ({statusCounts.available || 0})</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
