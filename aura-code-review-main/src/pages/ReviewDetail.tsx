import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScoreMeter } from "@/components/ScoreMeter";
import { CodeSnippetViewer } from "@/components/CodeSnippetViewer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  GitBranch,
  Clock,
  Shield,
  Zap,
  Code2,
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink
} from "lucide-react";

export default function ReviewDetail() {
  const { id } = useParams();

  // Mock detailed review data
  const review = {
    id,
    repo: "user/react-dashboard",
    commit: "feat: add user authentication",
    commitHash: "a1b2c3d",
    score: 92,
    date: "2024-01-15T10:30:00",
    author: "John Doe",
    categories: [
      { name: "Security", score: 95, icon: Shield, color: "text-green-500" },
      { name: "Performance", score: 88, icon: Zap, color: "text-yellow-500" },
      { name: "Code Style", score: 93, icon: Code2, color: "text-blue-500" }
    ],
    issues: [
      {
        severity: "high",
        type: "Security",
        message: "Password validation could be strengthened",
        line: 42,
        file: "src/auth/login.tsx",
        suggestion: "Consider implementing OWASP password guidelines with minimum 12 characters, special characters, and complexity requirements."
      },
      {
        severity: "medium",
        type: "Performance",
        message: "Unnecessary re-renders detected",
        line: 156,
        file: "src/components/UserProfile.tsx",
        suggestion: "Use React.memo() or useMemo() to prevent unnecessary re-renders of this component."
      }
    ],
    summary: "This commit introduces user authentication with OAuth support. The implementation is solid with good security practices. Minor improvements suggested for password validation and component optimization."
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "medium": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "low": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background pl-64">
      
      <main className="container mx-auto px-4 pt-24 pb-16">
        {/* Back Button */}
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-6 group">
            <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Button>
        </Link>

        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-start justify-between mb-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-muted-foreground">
                <GitBranch className="h-5 w-5" />
                <span className="font-mono text-sm">{review.repo}</span>
                <Badge variant="outline">{review.commitHash}</Badge>
              </div>
              <h1 className="text-4xl font-bold">{review.commit}</h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {new Date(review.date).toLocaleString()}
                </div>
                <span>by {review.author}</span>
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-5xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
                {review.score}
              </div>
              <Badge className="bg-green-500/10 text-green-500">
                Quality Score
              </Badge>
            </div>
          </div>

          <div className="flex gap-3">
            <Button className="bg-gradient-primary hover:opacity-90 transition-smooth">
              <Download className="mr-2 h-4 w-4" />
              Download Report
            </Button>
            <Button variant="outline">
              <ExternalLink className="mr-2 h-4 w-4" />
              View on GitHub
            </Button>
          </div>
        </div>

        {/* AI Summary */}
        <Card className="mb-8 border-border/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              AI Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg leading-relaxed">{review.summary}</p>
          </CardContent>
        </Card>

        {/* Category Scores */}
        <Card className="mb-8 border-border/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.2s' }}>
          <CardHeader>
            <CardTitle>Analysis Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {review.categories.map((category, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <category.icon className={`h-5 w-5 ${category.color}`} />
                      <span className="font-semibold">{category.name}</span>
                    </div>
                    <span className={`text-2xl font-bold ${category.color}`}>
                      {category.score}
                    </span>
                  </div>
                  <Progress value={category.score} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Issues & Suggestions */}
        <Card className="border-border/50 shadow-card animate-fade-in bg-gradient-card" style={{ animationDelay: '0.3s' }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Issues & Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {review.issues.map((issue, index) => (
                <div key={index}>
                  {index > 0 && <Separator className="my-6" />}
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <Badge className={getSeverityColor(issue.severity)} variant="outline">
                        {issue.severity}
                      </Badge>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{issue.type}</Badge>
                          <span className="font-mono text-sm text-muted-foreground">
                            {issue.file}:{issue.line}
                          </span>
                        </div>
                        <h4 className="font-semibold text-lg">{issue.message}</h4>
                        <div className="bg-muted p-4 rounded-lg border border-border/50">
                          <p className="text-sm text-muted-foreground mb-2 font-semibold">
                            AI Suggestion:
                          </p>
                          <p className="text-sm leading-relaxed">{issue.suggestion}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
