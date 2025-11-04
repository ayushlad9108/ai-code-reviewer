import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/lib/api";
import { useLogout } from "@/hooks/useLogout";
import GitHubTokenGuide from "@/components/GitHubTokenGuide";
import { Github, Bell, Key, Trash2, LogOut, User, ExternalLink, HelpCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const handleLogout = useLogout();
  const [isLoading, setIsLoading] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [githubToken, setGithubToken] = useState('');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [user]);

  // handleLogout is now provided by the useLogout hook

  const handleUpdateProfile = async () => {
    try {
      setIsLoading(true);
      await authAPI.updateProfile({ displayName });
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkGitHub = async () => {
    if (!githubToken.trim()) {
      toast.error('Please enter a GitHub access token');
      return;
    }

    if (!githubToken.startsWith('ghp_') && !githubToken.startsWith('github_pat_')) {
      toast.error('Invalid token format. Please use a Personal Access Token starting with "ghp_"');
      return;
    }

    try {
      setIsLoading(true);
      const response = await authAPI.linkGitHub(githubToken);
      await refreshUser();
      setGithubToken('');
      toast.success('GitHub account linked successfully!');
    } catch (error: any) {
      console.error('GitHub linking error:', error);
      
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
      const errorDetails = error.response?.data?.details;
      
      if (errorMessage.includes('Invalid GitHub token')) {
        toast.error('Invalid GitHub token. Please check your Personal Access Token and try again.');
      } else if (errorMessage.includes('rate limit')) {
        toast.error('GitHub API rate limit exceeded. Please wait a moment and try again.');
      } else if (errorMessage.includes('already linked')) {
        toast.error('This GitHub account is already linked to another user.');
      } else {
        toast.error(errorMessage || 'Failed to link GitHub account');
      }
      
      if (errorDetails) {
        console.log('Error details:', errorDetails);
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-background pl-64">
      
      <main className="container mx-auto px-4 pt-24 pb-16 max-w-4xl">
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Settings</h1>
              <p className="text-muted-foreground text-lg">
                Manage your account and preferences
              </p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Profile Settings */}
        <Card className="mb-6 border-border/50 shadow-card animate-fade-in bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile
            </CardTitle>
            <CardDescription>
              Manage your profile information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user?.email || ''} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input 
                id="displayName" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your display name"
              />
            </div>
            <Button onClick={handleUpdateProfile} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Profile'}
            </Button>
          </CardContent>
        </Card>

        {/* GitHub Connection */}
        <Card className="mb-6 border-border/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Github className="h-5 w-5" />
              GitHub Connection
            </CardTitle>
            <CardDescription>
              Manage your GitHub account integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.githubUsername ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Connected Account</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    github.com/{user.githubUsername}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0"
                      onClick={() => window.open(`https://github.com/${user.githubUsername}`, '_blank')}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full" />
                  <span className="text-sm text-green-500">Connected</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 border border-yellow-500/50 bg-yellow-500/10 rounded-lg">
                  <p className="font-medium text-yellow-700 dark:text-yellow-300">GitHub Not Connected</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">
                    Connect your GitHub account to access repositories and enable code reviews
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="github-token">GitHub Personal Access Token</Label>
                  <Input
                    id="github-token"
                    type="password"
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  />
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>
                      <strong>Step 1:</strong> Create a token at{' '}
                      <Button
                        variant="link"
                        className="h-auto p-0 text-xs"
                        onClick={() => window.open('https://github.com/settings/tokens/new', '_blank')}
                      >
                        github.com/settings/tokens/new
                      </Button>
                    </p>
                    <p><strong>Step 2:</strong> Select these scopes: <code>repo</code>, <code>user:email</code></p>
                    <p><strong>Step 3:</strong> Copy the token (starts with <code>ghp_</code>) and paste it above</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleLinkGitHub} 
                    disabled={isLoading || !githubToken.trim()}
                    className="flex-1"
                  >
                    {isLoading ? 'Connecting...' : 'Connect GitHub'}
                  </Button>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon">
                        <HelpCircle className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>How to Create GitHub Token</DialogTitle>
                      </DialogHeader>
                      <GitHubTokenGuide />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="mb-6 border-border/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.2s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Configure how you receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notif" className="flex flex-col gap-1">
                <span>Email Notifications</span>
                <span className="text-sm text-muted-foreground font-normal">
                  Receive review summaries via email
                </span>
              </Label>
              <Switch id="email-notif" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="slack-notif" className="flex flex-col gap-1">
                <span>Slack Integration</span>
                <span className="text-sm text-muted-foreground font-normal">
                  Send notifications to Slack channel
                </span>
              </Label>
              <Switch id="slack-notif" />
            </div>
          </CardContent>
        </Card>

        {/* API Keys */}
        <Card className="mb-6 border-border/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.3s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              API Keys
            </CardTitle>
            <CardDescription>
              Manage your API keys for programmatic access
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <p className="font-mono text-sm">acr_••••••••••••••••</p>
                  <p className="text-sm text-muted-foreground">Created on Jan 10, 2024</p>
                </div>
                <Button variant="outline" size="sm">
                  Revoke
                </Button>
              </div>
              <Button variant="outline" className="w-full">
                Generate New API Key
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-destructive/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.4s' }}>
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>
              Irreversible actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Delete Account</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your account and all data
                  </p>
                </div>
                <Button variant="destructive">
                  Delete Account
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
