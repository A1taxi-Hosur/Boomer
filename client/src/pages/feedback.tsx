import { useState } from "react";
import { MessageSquare, Star, TrendingUp, AlertCircle, CheckCircle, ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";

interface Feedback {
  id: number;
  customerName: string;
  customerEmail?: string;
  orderNumber?: string;
  rating: number;
  category: string;
  message: string;
  response?: string;
  status: 'new' | 'reviewed' | 'responded' | 'resolved';
  createdAt: string;
  respondedAt?: string;
}

export default function FeedbackManagement() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Mock feedback data
  const feedbackData: Feedback[] = [
    {
      id: 1,
      customerName: "John Smith",
      customerEmail: "john@example.com",
      orderNumber: "ORD27092",
      rating: 5,
      category: "food",
      message: "Excellent food quality and service! The chicken tikka was amazing.",
      status: "responded",
      createdAt: "2025-06-18T10:30:00Z",
      respondedAt: "2025-06-18T11:00:00Z",
      response: "Thank you for your wonderful feedback! We're delighted you enjoyed your meal."
    },
    {
      id: 2,
      customerName: "Sarah Johnson",
      customerEmail: "sarah@example.com",
      orderNumber: "ORD06934",
      rating: 3,
      category: "service",
      message: "Food was good but service was slow. Had to wait 45 minutes for our order.",
      status: "reviewed",
      createdAt: "2025-06-18T14:15:00Z"
    },
    {
      id: 3,
      customerName: "Mike Chen",
      rating: 4,
      category: "ambiance",
      message: "Nice atmosphere and clean restaurant. Music was a bit loud though.",
      status: "new",
      createdAt: "2025-06-18T16:45:00Z"
    },
    {
      id: 4,
      customerName: "Lisa Brown",
      customerEmail: "lisa@example.com",
      rating: 2,
      category: "food",
      message: "The pasta was overcooked and the sauce was too salty. Very disappointed.",
      status: "new",
      createdAt: "2025-06-18T19:20:00Z"
    },
    {
      id: 5,
      customerName: "Tom Wilson",
      rating: 5,
      category: "overall",
      message: "Best restaurant experience in town! Will definitely come back.",
      status: "resolved",
      createdAt: "2025-06-17T20:10:00Z",
      respondedAt: "2025-06-17T21:00:00Z",
      response: "We're thrilled to hear about your excellent experience! Thank you for choosing us."
    }
  ];

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "food", label: "Food Quality" },
    { value: "service", label: "Service" },
    { value: "ambiance", label: "Ambiance" },
    { value: "pricing", label: "Pricing" },
    { value: "cleanliness", label: "Cleanliness" },
    { value: "overall", label: "Overall Experience" }
  ];

  const statuses = [
    { value: "all", label: "All Status" },
    { value: "new", label: "New" },
    { value: "reviewed", label: "Reviewed" },
    { value: "responded", label: "Responded" },
    { value: "resolved", label: "Resolved" }
  ];

  const filteredFeedback = feedbackData.filter(feedback => {
    const categoryMatch = selectedCategory === "all" || feedback.category === selectedCategory;
    const statusMatch = selectedStatus === "all" || feedback.status === selectedStatus;
    return categoryMatch && statusMatch;
  });

  const feedbackStats = {
    total: feedbackData.length,
    avgRating: feedbackData.reduce((sum, f) => sum + f.rating, 0) / feedbackData.length,
    newFeedback: feedbackData.filter(f => f.status === 'new').length,
    positiveRating: feedbackData.filter(f => f.rating >= 4).length
  };

  const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
    rating,
    count: feedbackData.filter(f => f.rating === rating).length,
    percentage: (feedbackData.filter(f => f.rating === rating).length / feedbackData.length) * 100
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'destructive';
      case 'reviewed': return 'secondary';
      case 'responded': return 'default';
      case 'resolved': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return <AlertCircle className="h-4 w-4" />;
      case 'reviewed': return <MessageSquare className="h-4 w-4" />;
      case 'responded': return <CheckCircle className="h-4 w-4" />;
      case 'resolved': return <CheckCircle className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customer Feedback</h1>
          <p className="text-gray-500">Monitor and respond to customer reviews and feedback</p>
        </div>
      </div>

      {/* Feedback Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Feedback</p>
                <p className="text-2xl font-bold">{feedbackStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Star className="h-8 w-8 text-yellow-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold">{feedbackStats.avgRating.toFixed(1)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">New Feedback</p>
                <p className="text-2xl font-bold">{feedbackStats.newFeedback}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <ThumbsUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Positive Reviews</p>
                <p className="text-2xl font-bold">{feedbackStats.positiveRating}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {ratingDistribution.reverse().map((item) => (
              <div key={item.rating} className="flex items-center space-x-4">
                <div className="flex items-center space-x-1 w-20">
                  <span className="text-sm font-medium">{item.rating}</span>
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                </div>
                <Progress value={item.percentage} className="flex-1" />
                <span className="text-sm text-gray-600 w-16">{item.count} reviews</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Feedback Management */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Feedback</TabsTrigger>
          <TabsTrigger value="pending">Pending Response</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Customer Feedback</CardTitle>
                <div className="flex gap-4">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredFeedback.map((feedback) => (
                  <Card key={feedback.id} className="border-2">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">{feedback.customerName}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex items-center space-x-1">
                              {renderStars(feedback.rating)}
                            </div>
                            <Badge variant="outline">{feedback.category}</Badge>
                            <Badge variant={getStatusColor(feedback.status)} className="flex items-center gap-1">
                              {getStatusIcon(feedback.status)}
                              {feedback.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>{new Date(feedback.createdAt).toLocaleDateString()}</p>
                          {feedback.orderNumber && (
                            <p className="text-xs">Order: {feedback.orderNumber}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <p className="text-gray-800">{feedback.message}</p>
                        </div>
                        
                        {feedback.response && (
                          <div className="bg-blue-50 p-4 rounded-lg">
                            <h4 className="font-medium text-blue-900 mb-2">Our Response:</h4>
                            <p className="text-blue-800">{feedback.response}</p>
                            {feedback.respondedAt && (
                              <p className="text-xs text-blue-600 mt-2">
                                Responded on {new Date(feedback.respondedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        )}
                        
                        {feedback.status === 'new' || feedback.status === 'reviewed' ? (
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              Mark as Reviewed
                            </Button>
                            <Button size="sm">
                              Respond
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Response</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {feedbackData
                    .filter(f => f.status === 'new' || f.status === 'reviewed')
                    .map((feedback) => (
                    <TableRow key={feedback.id}>
                      <TableCell className="font-medium">{feedback.customerName}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {renderStars(feedback.rating)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{feedback.category}</Badge>
                      </TableCell>
                      <TableCell>{new Date(feedback.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(feedback.status)}>
                          {feedback.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                          <Button size="sm">
                            Respond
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

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feedback Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4">Feedback by Category</h3>
                  <div className="space-y-3">
                    {categories.slice(1).map((category) => {
                      const count = feedbackData.filter(f => f.category === category.value).length;
                      const percentage = (count / feedbackData.length) * 100;
                      return (
                        <div key={category.value} className="flex items-center justify-between">
                          <span className="text-sm">{category.label}</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={percentage} className="w-20" />
                            <span className="text-sm w-8">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold mb-4">Response Rate</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Responded</span>
                      <span className="font-semibold">
                        {feedbackData.filter(f => f.status === 'responded' || f.status === 'resolved').length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Pending</span>
                      <span className="font-semibold">
                        {feedbackData.filter(f => f.status === 'new' || f.status === 'reviewed').length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Response Rate</span>
                      <span className="font-semibold">
                        {Math.round((feedbackData.filter(f => f.status === 'responded' || f.status === 'resolved').length / feedbackData.length) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}