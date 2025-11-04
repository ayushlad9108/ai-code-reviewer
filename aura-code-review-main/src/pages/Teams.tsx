import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { teamAPI } from "@/lib/api";
import { Users, Plus, Trophy, TrendingUp, Mail, Crown, Shield, User } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Teams() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDescription, setNewTeamDescription] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');

  // Fetch user's teams
  const fetchTeams = async () => {
    try {
      setIsLoading(true);
      const response = await teamAPI.getTeams();
      setTeams(response.data.teams);
    } catch (error) {
      console.error('Failed to fetch teams:', error);
      toast.error('Failed to load teams');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTeams();
    }
  }, [user]);

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) {
      toast.error('Team name is required');
      return;
    }

    try {
      await teamAPI.createTeam({
        name: newTeamName,
        description: newTeamDescription
      });
      
      toast.success('Team created successfully');
      setShowCreateDialog(false);
      setNewTeamName('');
      setNewTeamDescription('');
      await fetchTeams();
    } catch (error) {
      toast.error('Failed to create team');
    }
  };

  const handleInviteMember = async () => {
    if (!inviteEmail.trim() || !selectedTeam) {
      toast.error('Email and team selection are required');
      return;
    }

    try {
      await teamAPI.inviteToTeam(selectedTeam._id, inviteEmail, inviteRole);
      
      toast.success(`Invitation sent to ${inviteEmail}`);
      setShowInviteDialog(false);
      setInviteEmail('');
      setSelectedTeam(null);
    } catch (error) {
      toast.error('Failed to send invitation');
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner': return <Crown className="h-4 w-4 text-yellow-500" />;
      case 'admin': return <Shield className="h-4 w-4 text-blue-500" />;
      default: return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'owner': return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case 'admin': return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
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
            Teams
          </h1>
          <p className="text-muted-foreground text-lg">
            Collaborate and track team performance
          </p>
        </motion.div>

        <div className="flex gap-4 mb-8">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary hover:opacity-90">
                <Plus className="mr-2 h-4 w-4" />
                Create Team
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Team</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="team-name">Team Name</Label>
                  <Input
                    id="team-name"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="Enter team name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="team-description">Description (Optional)</Label>
                  <Input
                    id="team-description"
                    value={newTeamDescription}
                    onChange={(e) => setNewTeamDescription(e.target.value)}
                    placeholder="Enter team description"
                  />
                </div>
                <Button onClick={handleCreateTeam} className="w-full">
                  Create Team
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={teams.length === 0}>
                <Mail className="mr-2 h-4 w-4" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Team Member</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Select Team</Label>
                  <div className="grid gap-2">
                    {teams.map((team) => (
                      <Button
                        key={team._id}
                        variant={selectedTeam?._id === team._id ? "default" : "outline"}
                        onClick={() => setSelectedTeam(team)}
                        className="justify-start"
                      >
                        {team.name}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invite-email">Email Address</Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={inviteRole === 'member' ? "default" : "outline"}
                      onClick={() => setInviteRole('member')}
                      size="sm"
                    >
                      Member
                    </Button>
                    <Button
                      variant={inviteRole === 'admin' ? "default" : "outline"}
                      onClick={() => setInviteRole('admin')}
                      size="sm"
                    >
                      Admin
                    </Button>
                  </div>
                </div>
                <Button onClick={handleInviteMember} className="w-full" disabled={!selectedTeam}>
                  Send Invitation
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="border-border/50 shadow-card bg-gradient-card">
                <CardHeader>
                  <div className="h-6 bg-muted animate-pulse rounded mb-2" />
                  <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
                </CardHeader>
                <CardContent>
                  <div className="h-20 bg-muted animate-pulse rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : teams.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No teams yet</h3>
            <p className="text-muted-foreground mb-6">
              Create your first team to start collaborating with others
            </p>
            <Button 
              className="bg-gradient-primary hover:opacity-90"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Team
            </Button>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teams.map((team, index) => (
              <motion.div
                key={team._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-border/50 shadow-card hover:shadow-glow transition-all duration-300 bg-gradient-card">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{team.name}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {team.description || 'No description'}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {team.members?.length || 0} members
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Team Members:</p>
                      <div className="space-y-2">
                        {team.members?.slice(0, 3).map((member) => (
                          <div key={member.userId._id} className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={member.userId.photoURL} />
                              <AvatarFallback>
                                {member.userId.displayName?.[0] || member.userId.email?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {member.userId.displayName || member.userId.email}
                              </p>
                              <div className="flex items-center gap-1">
                                {getRoleIcon(member.role)}
                                <span className="text-xs text-muted-foreground capitalize">
                                  {member.role}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                        {team.members?.length > 3 && (
                          <p className="text-xs text-muted-foreground">
                            +{team.members.length - 3} more members
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <span className="text-sm text-muted-foreground">Total Reviews</span>
                      <span className="text-lg font-bold">{team.stats?.totalReviews || 0}</span>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedTeam(team);
                          setShowInviteDialog(true);
                        }}
                      >
                        <Mail className="mr-2 h-4 w-4" />
                        Invite
                      </Button>
                      <Button variant="outline" className="flex-1">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
