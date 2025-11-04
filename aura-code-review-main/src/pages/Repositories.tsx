import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI, reviewAPI } from "@/lib/api";
import { GitBranch, Star, Calendar, Zap, Plus, Trash2, Search, Github, ExternalLink } from "lucide-react";
import { RepositoryCardSkeleton } from "@/components/LoadingSkeleton";
import { toast } from "sonner";

export default function Repositories() {
  const { user } = useAuth();
  const [repositories, setRepositories] = useState([]);
  const [githubRepos, setGithubRepos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGithub, setIsLoadingGithub] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showConnectDialog, setShowConnectDialog] = useState(false);
  const [reviewingRepo, setReviewingRepo] = useState(null);

  // Fetch user's repositories
  const fetchRepositories = async () => {
    try {
      setIsLoading(true);
      const response = await reviewAPI.getRepositories();
      setRepositories(response.data.data);
    } catch (error) {
      console.error('Failed to fetch repositories:', error);
      toast.error('Failed to load repositories');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch GitHub repositories
  const fetchGithubRepositories = async () => {
    try {
      setIsLoadingGithub(true);
      const response = await authAPI.getGitHubRepositories();
      setGithubRepos(response.data.repositories);
    } catch (error) {
      console.error('Failed to fetch GitHub repositories:', error);
      toast.error('Failed to load GitHub repositories. Make sure your GitHub account is connected.');
    } finally {
      setIsLoadingGithub(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRepositories();
    }
  }, [user]);

  const filteredRepos = repositories.filter((repo) =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGithubRepos = githubRepos.filter((repo) =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTriggerReview = async (repoUrl: string, repoName: string) => {
    try {
      setReviewingRepo(repoName);
      toast.success(`Starting review for ${repoName}...`);
      
      const response = await reviewAPI.createReview(repoUrl);
      
      toast.success(`Review completed for ${repoName}!`);
      
      // Refresh repositories to update stats
      await fetchRepositories();
      
      // Navigate to review detail
      window.location.href = `/review/${response.data.data._id}`;
    } catch (error) {
      console.error('Failed to trigger review:', error);
      toast.error(`Failed to review ${repoName}`);
    } finally {
      setReviewingRepo(null);
    }
  };

  const handleConnectRepository = () => {
    if (!user?.githubUsername) {
      toast.error('Please connect your GitHub account first');
      window.location.href = '/settings';
      return;
    }
    
    setShowConnectDialog(true);
    fetchGithubRepositories();
  };

  return (
    <div className="min-h-screen bg-background pl-64">
      <div className="container mx-auto px-4 pt-8 pb-16 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
            Repositories
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage your connected GitHub repositories
          </p>
        </motion.div>

        <div className="flex gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search repositories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={showConnectDialog} onOpenChange={setShowConnectDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary hover:opacity-90" onClick={handleConnectRepository}>
                <Plus className="mr-2 h-4 w-4" />
                Connect Repository
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Connect GitHub Repository</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {isLoadingGithub ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="p-4 border rounded-lg animate-pulse">
                        <div className="h-4 bg-muted rounded mb-2" />
                        <div className="h-3 bg-muted rounded w-2/3" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {filteredGithubRepos.map((repo) => (
                      <Card key={repo.id} className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold">{repo.name}</h3>
                              <p className="text-sm text-muted-foreground">{repo.description || 'No description'}</p>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => {
                                handleTriggerReview(repo.url, repo.name);
                                setShowConnectDialog(false);
                              }}
                              disabled={reviewingRepo === repo.name}
                            >
                              {reviewingRepo === repo.name ? 'Reviewing...' : 'Review'}
                            </Button>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {repo.stars}
                            </span>
                            <span>{repo.language}</span>
                            <span>{repo.isPrivate ? 'Private' : 'Public'}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                {!isLoadingGithub && filteredGithubRepos.length === 0 && (
                  <div className="text-center py-8">
                    <Github className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No repositories found</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <RepositoryCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredRepos.map((repo, index) => (
              <motion.div
                key={repo._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-border/50 shadow-card hover:shadow-glow transition-all duration-300 bg-gradient-card group">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">{repo.name}</CardTitle>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => window.open(repo.url, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">{repo.fullName}</p>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{repo.description || 'No description available'}</p>
                    
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {repo.language || 'Unknown'}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Star className="h-3 w-3" />
                        {repo.stars || 0}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Total Reviews:</span>
                        <span>{repo.reviewStats?.totalReviews || 0}</span>
                      </div>
                      {repo.reviewStats?.averageScore && (
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Avg Score:</span>
                          <span>{repo.reviewStats.averageScore}%</span>
                        </div>
                      )}
                      {repo.reviewStats?.lastReviewDate && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          Last reviewed: {new Date(repo.reviewStats.lastReviewDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    <Button
                      className="w-full bg-gradient-primary hover:opacity-90"
                      onClick={() => handleTriggerReview(repo.url, repo.name)}
                      disabled={reviewingRepo === repo.name}
                    >
                      <Zap className="mr-2 h-4 w-4" />
                      {reviewingRepo === repo.name ? 'Reviewing...' : 'Trigger Review'}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {filteredRepos.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <GitBranch className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No repositories found</h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? "Try a different search term"
                : "Connect your first repository to get started"}
            </p>
            <Button className="bg-gradient-primary hover:opacity-90" onClick={handleConnectRepository}>
              <Plus className="mr-2 h-4 w-4" />
              Connect Repository
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
