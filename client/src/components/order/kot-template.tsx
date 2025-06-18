import { forwardRef } from "react";
import type { KOTData } from "@/lib/types";

interface KOTTemplateProps {
  data: KOTData;
}

const KOTTemplate = forwardRef<HTMLDivElement, KOTTemplateProps>(({ data }, ref) => {
  return (
    <div ref={ref} className="print-content kot-print bg-white p-6 text-sm font-mono">
      <div className="text-center border-b-2 border-dashed border-gray-400 pb-4 mb-4">
        <h2 className="text-lg font-bold">BOOMER'S CLUB</h2>
        <p className="text-xs">Hosur, Tamil Nadu</p>
        <p className="text-xs">Kitchen Order Ticket</p>
      </div>

      <div className="mb-4 space-y-1">
        <div className="flex justify-between">
          <span>Order #:</span>
          <span>{data.orderNumber}</span>
        </div>
        {data.tableNumber && (
          <div className="flex justify-between">
            <span>Table:</span>
            <span>{data.tableNumber}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Time:</span>
          <span>
            {data.timestamp.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        </div>
        {data.waiter && (
          <div className="flex justify-between">
            <span>Waiter:</span>
            <span>{data.waiter}</span>
          </div>
        )}
      </div>

      <div className="border-t border-b border-dashed border-gray-400 py-2 mb-4">
        <div className="flex justify-between font-bold">
          <span>ITEM</span>
          <span>QTY</span>
        </div>
      </div>

      <div className="space-y-1 mb-4">
        {data.items.map((item, index) => (
          <div key={index}>
            <div className="flex justify-between">
              <span className="flex-1">{item.name}</span>
              <span className="w-8 text-right">{item.quantity}</span>
            </div>
            {item.notes && (
              <div className="text-xs text-gray-600 ml-2">
                Note: {item.notes}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="border-t-2 border-dashed border-gray-400 pt-2 text-center">
        <p className="text-xs">*** END OF KOT ***</p>
        <p className="text-xs mt-2">
          {new Date().toLocaleString("en-IN")}
        </p>
      </div>
    </div>
  );
});

KOTTemplate.displayName = "KOTTemplate";

export default KOTTemplate;
