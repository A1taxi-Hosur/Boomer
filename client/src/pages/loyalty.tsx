import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, CreditCard, Users, Gift, TrendingUp, Star, Crown, Award } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface LoyaltyMember {
  id: number;
  name: string;
  email: string;
  phone: string;
  points: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalSpent: number;
  visits: number;
  joinDate: string;
  lastVisit: string;
  status: 'active' | 'inactive';
}

interface LoyaltyReward {
  id: number;
  title: string;
  description: string;
  pointsCost: number;
  type: 'discount' | 'free-item' | 'upgrade';
  value: string;
  isActive: boolean;
  validUntil: string;
  usageCount: number;
}

export default function LoyaltyProgram() {
  const [selectedTab, setSelectedTab] = useState("members");
  const [memberForm, setMemberForm] = useState({
    name: "",
    email: "",
    phone: "",
    initialPoints: ""
  });
  const [rewardForm, setRewardForm] = useState({
    title: "",
    description: "",
    pointsCost: "",
    type: "discount",
    value: "",
    validUntil: ""
  });

  // Mock loyalty members data
  const loyaltyMembers: LoyaltyMember[] = [
    {
      id: 1,
      name: "John Smith",
      email: "john@example.com",
      phone: "+1234567890",
      points: 2500,
      tier: "gold",
      totalSpent: 12500,
      visits: 45,
      joinDate: "2024-01-15",
      lastVisit: "2025-06-17",
      status: "active"
    },
    {
      id: 2,
      name: "Sarah Johnson",
      email: "sarah@example.com",
      phone: "+1234567891",
      points: 1200,
      tier: "silver",
      totalSpent: 6800,
      visits: 28,
      joinDate: "2024-03-20",
      lastVisit: "2025-06-16",
      status: "active"
    },
    {
      id: 3,
      name: "Mike Chen",
      email: "mike@example.com",
      phone: "+1234567892",
      points: 850,
      tier: "bronze",
      totalSpent: 3200,
      visits: 15,
      joinDate: "2024-05-10",
      lastVisit: "2025-06-15",
      status: "active"
    },
    {
      id: 4,
      name: "Lisa Brown",
      email: "lisa@example.com",
      phone: "+1234567893",
      points: 4200,
      tier: "platinum",
      totalSpent: 18900,
      visits: 72,
      joinDate: "2023-08-05",
      lastVisit: "2025-06-18",
      status: "active"
    }
  ];

  // Mock loyalty rewards data
  const loyaltyRewards: LoyaltyReward[] = [
    {
      id: 1,
      title: "10% Off Next Visit",
      description: "Get 10% discount on your next dining experience",
      pointsCost: 500,
      type: "discount",
      value: "10%",
      isActive: true,
      validUntil: "2025-12-31",
      usageCount: 45
    },
    {
      id: 2,
      title: "Free Appetizer",
      description: "Complimentary appetizer of your choice",
      pointsCost: 800,
      type: "free-item",
      value: "Any Appetizer",
      isActive: true,
      validUntil: "2025-12-31",
      usageCount: 28
    },
    {
      id: 3,
      title: "Table Upgrade",
      description: "Upgrade to premium table location",
      pointsCost: 300,
      type: "upgrade",
      value: "Premium Table",
      isActive: true,
      validUntil: "2025-12-31",
      usageCount: 12
    },
    {
      id: 4,
      title: "20% Off Birthday Special",
      description: "Special birthday discount for loyalty members",
      pointsCost: 1000,
      type: "discount",
      value: "20%",
      isActive: true,
      validUntil: "2025-12-31",
      usageCount: 8
    }
  ];

  const tierThresholds = {
    bronze: { min: 0, max: 999, color: "bg-orange-400", icon: Award },
    silver: { min: 1000, max: 2499, color: "bg-gray-400", icon: Star },
    gold: { min: 2500, max: 4999, color: "bg-yellow-400", icon: Crown },
    platinum: { min: 5000, max: Infinity, color: "bg-purple-400", icon: Crown }
  };

  const loyaltyStats = {
    totalMembers: loyaltyMembers.length,
    activeMembers: loyaltyMembers.filter(m => m.status === 'active').length,
    totalPointsIssued: loyaltyMembers.reduce((sum, m) => sum + m.points, 0),
    totalSpent: loyaltyMembers.reduce((sum, m) => sum + m.totalSpent, 0)
  };

  const getTierIcon = (tier: string) => {
    const TierIcon = tierThresholds[tier as keyof typeof tierThresholds]?.icon || Award;
    return <TierIcon className="h-4 w-4" />;
  };

  const getTierColor = (tier: string) => {
    return tierThresholds[tier as keyof typeof tierThresholds]?.color || "bg-gray-400";
  };

  const getTierProgress = (points: number, tier: string) => {
    const current = tierThresholds[tier as keyof typeof tierThresholds];
    if (!current || current.max === Infinity) return 100;
    return ((points - current.min) / (current.max - current.min)) * 100;
  };

  const getNextTier = (tier: string) => {
    const tiers = ['bronze', 'silver', 'gold', 'platinum'];
    const currentIndex = tiers.indexOf(tier);
    return currentIndex < tiers.length - 1 ? tiers[currentIndex + 1] : null;
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Loyalty Program</h1>
          <p className="text-gray-500">Manage customer loyalty, rewards, and membership tiers</p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Gift className="h-4 w-4" />
                Add Reward
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Reward</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Reward Title *</Label>
                  <Input
                    id="title"
                    value={rewardForm.title}
                    onChange={(e) => setRewardForm({ ...rewardForm, title: e.target.value })}
                    placeholder="e.g., 10% Off Next Visit"
                  />
                </div>
                <div>
                  <Label htmlFor="pointsCost">Points Cost *</Label>
                  <Input
                    id="pointsCost"
                    type="number"
                    value={rewardForm.pointsCost}
                    onChange={(e) => setRewardForm({ ...rewardForm, pointsCost: e.target.value })}
                    placeholder="500"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Reward Type *</Label>
                  <Select value={rewardForm.type} onValueChange={(value) => setRewardForm({ ...rewardForm, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discount">Discount</SelectItem>
                      <SelectItem value="free-item">Free Item</SelectItem>
                      <SelectItem value="upgrade">Upgrade</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="value">Value *</Label>
                  <Input
                    id="value"
                    value={rewardForm.value}
                    onChange={(e) => setRewardForm({ ...rewardForm, value: e.target.value })}
                    placeholder="10% or Free Appetizer"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={rewardForm.description}
                    onChange={(e) => setRewardForm({ ...rewardForm, description: e.target.value })}
                    placeholder="Describe the reward details..."
                    rows={3}
                  />
                </div>
              </div>
              <Button className="w-full mt-4">
                Create Reward
              </Button>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Loyalty Member</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={memberForm.phone}
                    onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                    placeholder="+1234567890"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    placeholder="member@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="initialPoints">Initial Points</Label>
                  <Input
                    id="initialPoints"
                    type="number"
                    value={memberForm.initialPoints}
                    onChange={(e) => setMemberForm({ ...memberForm, initialPoints: e.target.value })}
                    placeholder="0"
                  />
                </div>
              </div>
              <Button className="w-full mt-4">
                Add Member
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Loyalty Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Members</p>
                <p className="text-2xl font-bold">{loyaltyStats.totalMembers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CreditCard className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Members</p>
                <p className="text-2xl font-bold">{loyaltyStats.activeMembers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Star className="h-8 w-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Points Issued</p>
                <p className="text-2xl font-bold">{loyaltyStats.totalPointsIssued.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold">₹{loyaltyStats.totalSpent.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loyalty Management Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="tiers">Tier System</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Loyalty Members</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Total Spent</TableHead>
                    <TableHead>Visits</TableHead>
                    <TableHead>Last Visit</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loyaltyMembers.map((member) => {
                    const nextTier = getNextTier(member.tier);
                    const progress = getTierProgress(member.points, member.tier);
                    
                    return (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-sm text-gray-500">{member.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getTierColor(member.tier)} text-white flex items-center gap-1 w-fit`}>
                            {getTierIcon(member.tier)}
                            {member.tier.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">{member.points.toLocaleString()}</span> pts
                        </TableCell>
                        <TableCell>
                          <div className="w-24">
                            <Progress value={progress} className="h-2" />
                            {nextTier && (
                              <p className="text-xs text-gray-500 mt-1">
                                To {nextTier}: {tierThresholds[nextTier as keyof typeof tierThresholds].min - member.points} pts
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>₹{member.totalSpent.toLocaleString()}</TableCell>
                        <TableCell>{member.visits}</TableCell>
                        <TableCell>{new Date(member.lastVisit).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm">
                              Edit
                            </Button>
                            <Button variant="ghost" size="sm">
                              Points
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Available Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loyaltyRewards.map((reward) => (
                  <Card key={reward.id} className="border-2">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant={reward.type === 'discount' ? 'default' : reward.type === 'free-item' ? 'secondary' : 'outline'}>
                          {reward.type.replace('-', ' ')}
                        </Badge>
                        <span className="text-lg font-bold text-primary">{reward.pointsCost} pts</span>
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{reward.title}</h3>
                      <p className="text-gray-600 text-sm mb-3">{reward.description}</p>
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>Used: {reward.usageCount} times</span>
                        <Badge variant={reward.isActive ? 'default' : 'secondary'}>
                          {reward.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tiers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Membership Tiers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(tierThresholds).map(([tier, config]) => {
                  const TierIcon = config.icon;
                  const membersInTier = loyaltyMembers.filter(m => m.tier === tier).length;
                  
                  return (
                    <Card key={tier} className="border-2">
                      <CardContent className="p-6 text-center">
                        <div className={`${config.color} text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4`}>
                          <TierIcon className="h-8 w-8" />
                        </div>
                        <h3 className="font-bold text-xl mb-2">{tier.toUpperCase()}</h3>
                        <p className="text-gray-600 mb-2">
                          {config.min} - {config.max === Infinity ? '∞' : config.max} points
                        </p>
                        <Badge variant="outline">
                          {membersInTier} members
                        </Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}