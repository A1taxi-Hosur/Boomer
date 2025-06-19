import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Trophy, 
  Medal, 
  Star, 
  Clock, 
  Target, 
  TrendingUp, 
  Award, 
  Zap, 
  Wine, 
  Coffee,
  Timer,
  CheckCircle,
  Users,
  BarChart3,
  Flame,
  Crown,
  Sparkles,
  Gift,
  ThumbsUp
} from "lucide-react";
import { format } from "date-fns";

interface BartenderStats {
  id: number;
  name: string;
  avatar?: string;
  totalOrders: number;
  completedOrders: number;
  avgPrepTime: number;
  customerRating: number;
  totalRevenue: number;
  streakDays: number;
  level: number;
  experience: number;
  nextLevelExp: number;
  achievements: Achievement[];
  dailyStats: DailyStats;
  weeklyStats: WeeklyStats;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt: Date;
  progress?: number;
  maxProgress?: number;
}

interface DailyStats {
  ordersCompleted: number;
  avgPrepTime: number;
  revenue: number;
  customerRating: number;
  perfectOrders: number;
  rushHourOrders: number;
}

interface WeeklyStats {
  totalOrders: number;
  bestDay: string;
  improvementRate: number;
  consistencyScore: number;
}

interface Challenge {
  id: string;
  name: string;
  description: string;
  target: number;
  current: number;
  reward: string;
  expiry: Date;
  type: 'daily' | 'weekly' | 'monthly';
}

export default function BartenderPerformance() {
  const [selectedBartender, setSelectedBartender] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Mock data - in real implementation, this would come from API
  const bartenderStats: BartenderStats[] = [
    {
      id: 1,
      name: "Alex Chen",
      totalOrders: 1247,
      completedOrders: 1189,
      avgPrepTime: 3.2,
      customerRating: 4.8,
      totalRevenue: 45280,
      streakDays: 12,
      level: 8,
      experience: 2340,
      nextLevelExp: 3000,
      achievements: [
        {
          id: "speed_master",
          name: "Speed Master",
          description: "Complete 100 orders under 3 minutes",
          icon: "⚡",
          rarity: "epic",
          unlockedAt: new Date("2025-06-15")
        },
        {
          id: "customer_favorite",
          name: "Customer Favorite",
          description: "Maintain 4.5+ rating for 30 days",
          icon: "❤️",
          rarity: "rare",
          unlockedAt: new Date("2025-06-10")
        },
        {
          id: "cocktail_master",
          name: "Cocktail Master",
          description: "Perfect 50 cocktail orders",
          icon: "🍸",
          rarity: "legendary",
          unlockedAt: new Date("2025-06-18")
        }
      ],
      dailyStats: {
        ordersCompleted: 47,
        avgPrepTime: 2.8,
        revenue: 1840,
        customerRating: 4.9,
        perfectOrders: 44,
        rushHourOrders: 23
      },
      weeklyStats: {
        totalOrders: 298,
        bestDay: "Friday",
        improvementRate: 12.5,
        consistencyScore: 92
      }
    },
    {
      id: 2,
      name: "Sarah Johnson",
      totalOrders: 987,
      completedOrders: 934,
      avgPrepTime: 3.8,
      customerRating: 4.6,
      totalRevenue: 38750,
      streakDays: 8,
      level: 6,
      experience: 1680,
      nextLevelExp: 2000,
      achievements: [
        {
          id: "early_bird",
          name: "Early Bird",
          description: "Complete morning shift with 100% accuracy",
          icon: "🌅",
          rarity: "common",
          unlockedAt: new Date("2025-06-12")
        },
        {
          id: "team_player",
          name: "Team Player",
          description: "Help colleagues complete 20 orders",
          icon: "🤝",
          rarity: "rare",
          unlockedAt: new Date("2025-06-16")
        }
      ],
      dailyStats: {
        ordersCompleted: 38,
        avgPrepTime: 3.5,
        revenue: 1520,
        customerRating: 4.7,
        perfectOrders: 35,
        rushHourOrders: 18
      },
      weeklyStats: {
        totalOrders: 243,
        bestDay: "Saturday",
        improvementRate: 8.3,
        consistencyScore: 87
      }
    },
    {
      id: 3,
      name: "Mike Rodriguez",
      totalOrders: 765,
      completedOrders: 721,
      avgPrepTime: 4.1,
      customerRating: 4.4,
      totalRevenue: 29680,
      streakDays: 5,
      level: 5,
      experience: 1200,
      nextLevelExp: 1500,
      achievements: [
        {
          id: "rookie_star",
          name: "Rookie Star",
          description: "Complete first 100 orders",
          icon: "⭐",
          rarity: "common",
          unlockedAt: new Date("2025-06-08")
        }
      ],
      dailyStats: {
        ordersCompleted: 32,
        avgPrepTime: 3.9,
        revenue: 1280,
        customerRating: 4.5,
        perfectOrders: 28,
        rushHourOrders: 15
      },
      weeklyStats: {
        totalOrders: 201,
        bestDay: "Thursday",
        improvementRate: 15.2,
        consistencyScore: 82
      }
    }
  ];

  const challenges: Challenge[] = [
    {
      id: "daily_speed",
      name: "Speed Demon",
      description: "Complete 20 orders under 3 minutes today",
      target: 20,
      current: 14,
      reward: "100 XP + Speed Badge",
      expiry: new Date(new Date().setHours(23, 59, 59)),
      type: "daily"
    },
    {
      id: "weekly_perfect",
      name: "Perfect Week",
      description: "Maintain 95%+ accuracy all week",
      target: 7,
      current: 5,
      reward: "500 XP + Perfect Week Trophy",
      expiry: new Date(new Date().setDate(new Date().getDate() + 2)),
      type: "weekly"
    },
    {
      id: "monthly_revenue",
      name: "Revenue King",
      description: "Generate ₹50,000 in sales this month",
      target: 50000,
      current: 32450,
      reward: "1000 XP + Golden Shaker",
      expiry: new Date(new Date().setMonth(new Date().getMonth() + 1, 0)),
      type: "monthly"
    }
  ];

  const selectedStats = bartenderStats.find(b => b.id === selectedBartender) || bartenderStats[0];
  
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      case 'epic': return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'rare': return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      default: return 'bg-gradient-to-r from-gray-400 to-gray-500';
    }
  };

  const getChallengeProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getTimeUntilExpiry = (expiry: Date) => {
    const diff = expiry.getTime() - currentTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header with Gamification Elements */}
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Trophy className="h-8 w-8" />
              Bartender Performance Hub
            </h1>
            <p className="text-blue-100 mt-2">Track performance, earn achievements, and compete with colleagues</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono">
              {format(currentTime, "HH:mm:ss")}
            </div>
            <div className="text-blue-100">
              {format(currentTime, "MMM dd, yyyy")}
            </div>
          </div>
        </div>
      </div>

      {/* Bartender Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {bartenderStats.map((bartender) => (
          <Card 
            key={bartender.id} 
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedBartender === bartender.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
            }`}
            onClick={() => setSelectedBartender(bartender.id)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                    {bartender.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{bartender.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                      Level {bartender.level}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Flame className="h-4 w-4 text-orange-500" />
                      <span className="text-sm font-medium">{bartender.streakDays} day streak</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Experience</span>
                  <span>{bartender.experience}/{bartender.nextLevelExp} XP</span>
                </div>
                <Progress 
                  value={(bartender.experience / bartender.nextLevelExp) * 100} 
                  className="h-2"
                />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-yellow-500" />
                      <span>{bartender.customerRating}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-blue-500" />
                      <span>{bartender.avgPrepTime}min</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Dashboard */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="challenges" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Challenges
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex items-center gap-2">
            <Crown className="h-4 w-4" />
            Leaderboard
          </TabsTrigger>
          <TabsTrigger value="rewards" className="flex items-center gap-2">
            <Gift className="h-4 w-4" />
            Rewards
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Level & XP Card */}
            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-yellow-800">
                  <Crown className="h-5 w-5" />
                  Level Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-3">
                  <div className="text-3xl font-bold text-yellow-900">Level {selectedStats.level}</div>
                  <Progress 
                    value={(selectedStats.experience / selectedStats.nextLevelExp) * 100} 
                    className="h-3"
                  />
                  <div className="text-sm text-yellow-700">
                    {selectedStats.experience}/{selectedStats.nextLevelExp} XP
                  </div>
                  <div className="text-xs text-yellow-600">
                    {selectedStats.nextLevelExp - selectedStats.experience} XP to next level
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Daily Performance */}
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Zap className="h-5 w-5" />
                  Today's Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Orders Completed</span>
                    <span className="font-bold text-blue-900">{selectedStats.dailyStats.ordersCompleted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Avg Prep Time</span>
                    <span className="font-bold text-blue-900">{selectedStats.dailyStats.avgPrepTime}min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Revenue</span>
                    <span className="font-bold text-blue-900">₹{selectedStats.dailyStats.revenue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-bold text-blue-900">{selectedStats.dailyStats.customerRating}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Streak & Achievements */}
            <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <Flame className="h-5 w-5" />
                  Streak & Awards
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-900">{selectedStats.streakDays}</div>
                    <div className="text-sm text-orange-700">Day Streak</div>
                  </div>
                  <Separator />
                  <div className="text-center">
                    <div className="text-xl font-bold text-orange-900">{selectedStats.achievements.length}</div>
                    <div className="text-sm text-orange-700">Achievements Unlocked</div>
                  </div>
                  <div className="flex justify-center">
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      <Award className="h-3 w-3 mr-1" />
                      Rising Star
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weekly Summary */}
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <TrendingUp className="h-5 w-5" />
                  Weekly Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Orders</span>
                    <span className="font-bold text-green-900">{selectedStats.weeklyStats.totalOrders}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Best Day</span>
                    <span className="font-bold text-green-900">{selectedStats.weeklyStats.bestDay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Improvement</span>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="font-bold text-green-900">+{selectedStats.weeklyStats.improvementRate}%</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Consistency</span>
                    <span className="font-bold text-green-900">{selectedStats.weeklyStats.consistencyScore}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Charts Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>Performance charts will be displayed here</p>
                  <p className="text-sm">Integration with charting library required</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {selectedStats.achievements.map((achievement) => (
              <Card key={achievement.id} className="overflow-hidden">
                <CardHeader className={`text-white ${getRarityColor(achievement.rarity)}`}>
                  <CardTitle className="flex items-center gap-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div>
                      <div className="font-bold">{achievement.name}</div>
                      <Badge variant="secondary" className="bg-white/20 text-white">
                        {achievement.rarity.toUpperCase()}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <p className="text-gray-600 mb-3">{achievement.description}</p>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Unlocked:</span>
                    <span>{format(achievement.unlockedAt, "MMM dd, yyyy")}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Locked Achievements Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Coming Soon
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center opacity-60">
                  <div className="text-3xl mb-2">🏆</div>
                  <div className="font-semibold">Bar Champion</div>
                  <div className="text-sm text-gray-500">Complete 1000 perfect orders</div>
                </div>
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center opacity-60">
                  <div className="text-3xl mb-2">⚡</div>
                  <div className="font-semibold">Lightning Fast</div>
                  <div className="text-sm text-gray-500">Average under 2 minutes for 100 orders</div>
                </div>
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center opacity-60">
                  <div className="text-3xl mb-2">💎</div>
                  <div className="font-semibold">Diamond Standard</div>
                  <div className="text-sm text-gray-500">Maintain 5.0 rating for 60 days</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Challenges Tab */}
        <TabsContent value="challenges" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {challenges.map((challenge) => (
              <Card key={challenge.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {challenge.name}
                    </CardTitle>
                    <Badge 
                      variant="secondary" 
                      className={
                        challenge.type === 'daily' ? 'bg-blue-100 text-blue-800' :
                        challenge.type === 'weekly' ? 'bg-green-100 text-green-800' :
                        'bg-purple-100 text-purple-800'
                      }
                    >
                      {challenge.type.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-600">{challenge.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{challenge.current}/{challenge.target}</span>
                    </div>
                    <Progress value={getChallengeProgress(challenge.current, challenge.target)} className="h-2" />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <div className="font-semibold text-green-600">Reward:</div>
                      <div>{challenge.reward}</div>
                    </div>
                    <div className="text-right text-sm">
                      <div className="font-semibold text-red-600">Expires:</div>
                      <div className="flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        {getTimeUntilExpiry(challenge.expiry)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Daily Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {bartenderStats
                      .sort((a, b) => b.dailyStats.ordersCompleted - a.dailyStats.ordersCompleted)
                      .map((bartender, index) => (
                        <div key={bartender.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                          <div className="flex-shrink-0">
                            {index === 0 && <Crown className="h-6 w-6 text-yellow-500" />}
                            {index === 1 && <Medal className="h-6 w-6 text-gray-400" />}
                            {index === 2 && <Medal className="h-6 w-6 text-amber-600" />}
                            {index > 2 && <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs font-bold">{index + 1}</div>}
                          </div>
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs">
                              {bartender.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="font-semibold">{bartender.name}</div>
                            <div className="text-sm text-gray-500">{bartender.dailyStats.ordersCompleted} orders completed</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">₹{bartender.dailyStats.revenue}</div>
                            <div className="text-sm text-gray-500">{bartender.dailyStats.avgPrepTime}min avg</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Weekly Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-blue-500" />
                  Weekly Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {bartenderStats
                      .sort((a, b) => b.weeklyStats.totalOrders - a.weeklyStats.totalOrders)
                      .map((bartender, index) => (
                        <div key={bartender.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                          <div className="flex-shrink-0">
                            {index === 0 && <Crown className="h-6 w-6 text-yellow-500" />}
                            {index === 1 && <Medal className="h-6 w-6 text-gray-400" />}
                            {index === 2 && <Medal className="h-6 w-6 text-amber-600" />}
                            {index > 2 && <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs font-bold">{index + 1}</div>}
                          </div>
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gradient-to-r from-green-500 to-blue-500 text-white text-xs">
                              {bartender.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="font-semibold">{bartender.name}</div>
                            <div className="text-sm text-gray-500">{bartender.weeklyStats.totalOrders} total orders</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold flex items-center gap-1">
                              <TrendingUp className="h-3 w-3 text-green-500" />
                              {bartender.weeklyStats.improvementRate}%
                            </div>
                            <div className="text-sm text-gray-500">{bartender.weeklyStats.consistencyScore}% consistency</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Rewards Tab */}
        <TabsContent value="rewards" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-800">
                  <Gift className="h-5 w-5" />
                  Available Rewards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Extra Break Time</div>
                      <div className="text-sm text-gray-500">15 minutes additional break</div>
                    </div>
                    <Badge variant="outline">500 XP</Badge>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Premium Shift</div>
                      <div className="text-sm text-gray-500">Choose your preferred shift</div>
                    </div>
                    <Badge variant="outline">1000 XP</Badge>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Training Course</div>
                      <div className="text-sm text-gray-500">Advanced cocktail workshop</div>
                    </div>
                    <Badge variant="outline">2000 XP</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <ThumbsUp className="h-5 w-5" />
                  Recognition Rewards
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Employee of the Month</div>
                      <div className="text-sm text-gray-500">Featured on staff board</div>
                    </div>
                    <Badge variant="outline">Top Performer</Badge>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Manager Recognition</div>
                      <div className="text-sm text-gray-500">Official commendation letter</div>
                    </div>
                    <Badge variant="outline">Achievement</Badge>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Skill Certificate</div>
                      <div className="text-sm text-gray-500">Professional certification</div>
                    </div>
                    <Badge variant="outline">Milestone</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <Sparkles className="h-5 w-5" />
                  Exclusive Perks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">VIP Parking</div>
                      <div className="text-sm text-gray-500">Reserved parking spot</div>
                    </div>
                    <Badge variant="outline">Level 10</Badge>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Custom Uniform</div>
                      <div className="text-sm text-gray-500">Personalized work attire</div>
                    </div>
                    <Badge variant="outline">Legend</Badge>
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold">Mentor Role</div>
                      <div className="text-sm text-gray-500">Train new bartenders</div>
                    </div>
                    <Badge variant="outline">Master</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}