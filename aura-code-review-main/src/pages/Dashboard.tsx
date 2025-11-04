import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReviewCard } from "@/components/ReviewCard";
import { DashboardSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/contexts/AuthContext";
import { reviewAPI, testAPI } from "@/lib/api";
import NetworkDiagnostic from "@/components/NetworkDiagnostic";
import { 
  TrendingUp, 
  GitCommit, 
  AlertTriangle, 
  CheckCircle2,
  RefreshCw,
  Search,
  Filter,
  Github,
  Plus
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [showGitHubPrompt, setShowGitHubPrompt] = useState(false);
  const [networkError, setNetworkError] = useState(false);

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching dashboard data for user:', user?.email);
      
      const [statsResponse, reviewsResponse] = await Promise.all([
        reviewAPI.getDashboardStats(),
        reviewAPI.getReviews({ page: 1, limit: 10 })
      ]);
      
      console.log('Dashboard data fetched successfully');
      setStats(statsResponse.data.stats);
      setReviews(reviewsResponse.data.data);
      
      // Check if user needs to connect GitHub
      if (!user?.githubUsername) {
        setShowGitHubPrompt(true);
      }
    } catch (error: any) {
      console.error('Failed to fetch dashboard data:', error);
      
      if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        setNetworkError(true);
        toast.error('Cannot connect to server. Please check if the backend is running on port 5000.');
      } else if (error.response?.status === 401) {
        toast.error('Authentication failed. Please try logging in again.');
      } else {
        setNetworkError(true);
        toast.error(`Failed to load dashboard data: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeDashboard = async () => {
      if (user) {
        // Test API connection first
        const apiWorking = await testAPI();
        if (!apiWorking) {
          setNetworkError(true);
          toast.error('Backend server is not responding. Please check if it\'s running on port 5000.');
          setIsLoading(false);
          return;
        }
        
        setNetworkError(false);
        
        await fetchDashboardData();
      }
    };
    
    initializeDashboard();
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch = review.repository?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.feedback?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === "all" || review.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Generate stats display
  const statsDisplay = stats ? [
    { label: "Total Reviews", value: stats.totalReviews.toString(), icon: GitCommit, color: "text-primary" },
    { label: "Avg Quality", value: `${stats.averageScore}%`, icon: TrendingUp, color: "text-green-500" },
    { label: "Repositories", value: stats.totalRepositories.toString(), icon: Github, color: "text-blue-500" },
    { label: "Recent Reviews", value: stats.recentReviews.toString(), icon: CheckCircle2, color: "text-green-500" },
  ] : [];

  return (
    <div className="min-h-screen bg-background pl-64">
      <div className="container mx-auto px-4 pt-8 pb-16 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-muted-foreground text-lg">
              Overview of your code reviews and metrics
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            disabled={refreshing}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </motion.div>

        {/* GitHub Connection Prompt */}
        {showGitHubPrompt && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="border-yellow-500/50 bg-yellow-500/10">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <Github className="h-8 w-8 text-yellow-500" />
                  <div className="flex-1">
                    <h3 className="font-semibold">Connect your GitHub account</h3>
                    <p className="text-sm text-muted-foreground">
                      Connect GitHub to access your repositories and start reviewing code
                    </p>
                  </div>
                  <Button onClick={() => window.location.href = '/settings'}>
                    Connect GitHub
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="border-border/50 shadow-card bg-gradient-card">
                <CardHeader className="pb-2">
                  <div className="h-4 bg-muted animate-pulse rounded" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-muted animate-pulse rounded" />
                </CardContent>
              </Card>
            ))
          ) : (
            statsDisplay.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-border/50 shadow-card bg-gradient-card hover:shadow-glow transition-all duration-300">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        {stat.label}
                      </CardTitle>
                      <Icon className={`h-4 w-4 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Recent Activity */}
        {stats?.recentActivity && stats.recentActivity.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-border/50 shadow-card bg-gradient-card mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                      <GitCommit className="h-4 w-4 text-primary" />
                      <div className="flex-1">
                        <p className="font-medium">{activity.repository?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Score: {activity.score}% • {new Date(activity.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Network Error Display */}
        {networkError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center"
          >
            <NetworkDiagnostic />
          </motion.div>
        )}

        {/* Recent Reviews */}
        {!networkError && (isLoading ? (
          <DashboardSkeleton />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredReviews.map((review, index) => (
              <ReviewCard key={review._id} review={review} delay={index * 0.1} />
            ))}
          </div>
        ))}

        {filteredReviews.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <GitCommit className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No reviews found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || filterStatus !== "all"
                ? "Try adjusting your filters"
                : "Start reviewing your code to see metrics here"}
            </p>
            {!user?.githubUsername ? (
              <Button onClick={() => window.location.href = '/settings'}>
                <Github className="mr-2 h-4 w-4" />
                Connect GitHub to Start
              </Button>
            ) : (
              <Button onClick={() => window.location.href = '/repositories'}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Review
              </Button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
