import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Printer, QrCode, MessageCircle } from "lucide-react";

interface QuickActionsProps {
  onNewOrder: () => void;
  onPrintKOT: () => void;
  onGenerateQR: () => void;
  onSendPromo: () => void;
}

export default function QuickActions({
  onNewOrder,
  onPrintKOT,
  onGenerateQR,
  onSendPromo,
}: QuickActionsProps) {
  const actions = [
    {
      title: "New Order",
      description: "Create a new order",
      icon: Plus,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      onClick: onNewOrder,
    },
    {
      title: "Print KOT",
      description: "Kitchen order tickets",
      icon: Printer,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      onClick: onPrintKOT,
    },
    {
      title: "Generate QR",
      description: "For table orders",
      icon: QrCode,
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
      onClick: onGenerateQR,
    },
    {
      title: "Send Promo",
      description: "WhatsApp campaigns",
      icon: MessageCircle,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      onClick: onSendPromo,
    },
  ];

  return (
    <Card>
      <CardHeader className="border-b border-gray-200">
        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-3">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Button
              key={index}
              variant="ghost"
              className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors justify-start h-auto"
              onClick={action.onClick}
            >
              <div className={`w-10 h-10 ${action.iconBg} rounded-lg flex items-center justify-center`}>
                <Icon className={`${action.iconColor} h-5 w-5`} />
              </div>
              <div>
                <p className="font-medium text-gray-900">{action.title}</p>
                <p className="text-sm text-gray-500">{action.description}</p>
              </div>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
