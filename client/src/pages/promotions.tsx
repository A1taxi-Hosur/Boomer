import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Gift, Calendar, DollarSign, Percent } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Promotion, InsertPromotion } from "@shared/schema";
import Header from "@/components/layout/header";

export default function Promotions() {
  const [isAddPromotionOpen, setIsAddPromotionOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const { toast } = useToast();

  const [promotionForm, setPromotionForm] = useState<InsertPromotion>({
    title: "",
    description: "",
    discountType: "percentage",
    discountValue: "0",
    minOrderValue: "",
    validFrom: new Date(),
    validUntil: new Date(),
    isActive: true,
    qrCode: "",
  });

  const { data: promotions = [], isLoading } = useQuery<Promotion[]>({
    queryKey: ["/api/promotions"],
  });

  const createPromotionMutation = useMutation({
    mutationFn: async (promotionData: InsertPromotion) => {
      await apiRequest("POST", "/api/promotions", promotionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promotions"] });
      toast({ title: "Promotion created successfully" });
      setIsAddPromotionOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create promotion", variant: "destructive" });
    },
  });

  const updatePromotionMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<InsertPromotion> }) => {
      await apiRequest("PATCH", `/api/promotions/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promotions"] });
      toast({ title: "Promotion updated successfully" });
      setEditingPromotion(null);
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to update promotion", variant: "destructive" });
    },
  });

  const deletePromotionMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/promotions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promotions"] });
      toast({ title: "Promotion deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete promotion", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setPromotionForm({
      title: "",
      description: "",
      discountType: "percentage",
      discountValue: "0",
      minOrderValue: "",
      validFrom: new Date(),
      validUntil: new Date(),
      isActive: true,
      qrCode: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promotionForm.title || !promotionForm.discountValue) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    if (editingPromotion) {
      updatePromotionMutation.mutate({
        id: editingPromotion.id,
        updates: promotionForm,
      });
    } else {
      createPromotionMutation.mutate(promotionForm);
    }
  };

  const handleEdit = (promotion: Promotion) => {
    setPromotionForm({
      title: promotion.title,
      description: promotion.description || "",
      discountType: promotion.discountType,
      discountValue: promotion.discountValue,
      minOrderValue: promotion.minOrderValue || "",
      validFrom: new Date(promotion.validFrom),
      validUntil: new Date(promotion.validUntil),
      isActive: promotion.isActive || true,
      qrCode: promotion.qrCode || "",
    });
    setEditingPromotion(promotion);
    setIsAddPromotionOpen(true);
  };

  const handleCloseDialog = () => {
    setIsAddPromotionOpen(false);
    setEditingPromotion(null);
    resetForm();
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString();
  };

  const isPromotionActive = (promotion: Promotion) => {
    const now = new Date();
    const startDate = new Date(promotion.validFrom);
    const endDate = new Date(promotion.validUntil);
    return promotion.isActive && now >= startDate && now <= endDate;
  };

  const activePromotions = promotions.filter(isPromotionActive);
  const inactivePromotions = promotions.filter(p => !isPromotionActive(p));

  return (
    <>
      <Header title="Promotions Management" />
      <main className="flex-1 overflow-auto p-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Promotions</p>
                  <p className="text-3xl font-bold text-gray-900">{promotions.length}</p>
                </div>
                <Gift className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Promotions</p>
                  <p className="text-3xl font-bold text-green-600">{activePromotions.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Inactive Promotions</p>
                  <p className="text-3xl font-bold text-red-600">{inactivePromotions.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Promotion Management</CardTitle>
              <Dialog open={isAddPromotionOpen} onOpenChange={setIsAddPromotionOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Promotion
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingPromotion ? "Edit Promotion" : "Add New Promotion"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <Label htmlFor="title">Title *</Label>
                        <Input
                          id="title"
                          value={promotionForm.title}
                          onChange={(e) => setPromotionForm({ ...promotionForm, title: e.target.value })}
                          placeholder="Promotion title"
                        />
                      </div>

                      <div className="col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={promotionForm.description || ""}
                          onChange={(e) => setPromotionForm({ ...promotionForm, description: e.target.value })}
                          placeholder="Promotion description"
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label htmlFor="discountType">Discount Type *</Label>
                        <Select
                          value={promotionForm.discountType}
                          onValueChange={(value: "percentage" | "fixed") => 
                            setPromotionForm({ ...promotionForm, discountType: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percentage">Percentage</SelectItem>
                            <SelectItem value="fixed">Fixed Amount</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="discountValue">
                          Discount Value * {promotionForm.discountType === "percentage" ? "(%)" : "(₹)"}
                        </Label>
                        <Input
                          id="discountValue"
                          type="number"
                          min="0"
                          step="0.01"
                          value={promotionForm.discountValue}
                          onChange={(e) => setPromotionForm({ ...promotionForm, discountValue: e.target.value })}
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <Label htmlFor="minOrderValue">Minimum Order Value (₹)</Label>
                        <Input
                          id="minOrderValue"
                          type="number"
                          min="0"
                          step="0.01"
                          value={promotionForm.minOrderValue || ""}
                          onChange={(e) => setPromotionForm({ ...promotionForm, minOrderValue: e.target.value })}
                          placeholder="No minimum"
                        />
                      </div>

                      <div>
                        <Label htmlFor="qrCode">QR Code</Label>
                        <Input
                          id="qrCode"
                          value={promotionForm.qrCode || ""}
                          onChange={(e) => setPromotionForm({ ...promotionForm, qrCode: e.target.value })}
                          placeholder="QR code for promotion"
                        />
                      </div>

                      <div>
                        <Label htmlFor="validFrom">Valid From *</Label>
                        <Input
                          id="validFrom"
                          type="datetime-local"
                          value={promotionForm.validFrom.toISOString().slice(0, 16)}
                          onChange={(e) => setPromotionForm({ ...promotionForm, validFrom: new Date(e.target.value) })}
                        />
                      </div>

                      <div>
                        <Label htmlFor="validUntil">Valid Until *</Label>
                        <Input
                          id="validUntil"
                          type="datetime-local"
                          value={promotionForm.validUntil.toISOString().slice(0, 16)}
                          onChange={(e) => setPromotionForm({ ...promotionForm, validUntil: new Date(e.target.value) })}
                        />
                      </div>

                      <div className="col-span-2 flex items-center space-x-2">
                        <Switch
                          id="isActive"
                          checked={promotionForm.isActive || false}
                          onCheckedChange={(checked) => setPromotionForm({ ...promotionForm, isActive: checked })}
                        />
                        <Label htmlFor="isActive">Active</Label>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={handleCloseDialog}>
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createPromotionMutation.isPending || updatePromotionMutation.isPending}
                      >
                        {editingPromotion ? "Update" : "Create"} Promotion
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading promotions...</div>
            ) : promotions.length === 0 ? (
              <div className="text-center py-8">
                <Gift className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No promotions found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Min Order</TableHead>
                    <TableHead>Valid Period</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {promotions.map((promotion) => (
                    <TableRow key={promotion.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{promotion.title}</div>
                          {promotion.description && (
                            <div className="text-sm text-gray-500">{promotion.description}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {promotion.discountType === "percentage" ? (
                            <Percent className="h-3 w-3 mr-1" />
                          ) : (
                            <DollarSign className="h-3 w-3 mr-1" />
                          )}
                          {promotion.discountType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {promotion.discountType === "percentage" 
                          ? `${promotion.discountValue}%` 
                          : `₹${promotion.discountValue}`
                        }
                      </TableCell>
                      <TableCell>
                        {promotion.minOrderValue ? `₹${promotion.minOrderValue}` : "None"}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{formatDate(promotion.validFrom)}</div>
                          <div className="text-gray-500">to {formatDate(promotion.validUntil)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={isPromotionActive(promotion) ? "default" : "secondary"}
                        >
                          {isPromotionActive(promotion) ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(promotion)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deletePromotionMutation.mutate(promotion.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}