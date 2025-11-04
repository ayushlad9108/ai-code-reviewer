import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, AlertCircle, GitCommit, Star, ExternalLink } from "lucide-react";

interface Review {
  _id: string;
  repository: {
    name: string;
    fullName: string;
    url: string;
    language: string;
    stars: number;
  };
  reviewer: {
    displayName: string;
    email: string;
  };
  feedback: string;
  score: number;
  status: string;
  createdAt: string;
  analysis?: {
    codeQuality?: { score: number };
    security?: { score: number };
    performance?: { score: number };
    maintainability?: { score: number };
  };
}

interface ReviewCardProps {
  review: Review;
  delay?: number;
}

export function ReviewCard({ review, delay = 0 }: ReviewCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-500";
    if (score >= 70) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return "bg-green-500/10 text-green-500 border-green-500/20";
    if (score >= 70) return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    return "bg-red-500/10 text-red-500 border-red-500/20";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Link to={`/review/${review._id}`}>
        <Card className="border-border/50 shadow-card hover:shadow-glow transition-all duration-300 bg-gradient-card cursor-pointer group">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <GitCommit className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {review.repository.fullName}
                  </span>
                </div>
                <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
                  {review.repository.name}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {review.feedback.substring(0, 100)}...
                </p>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-bold ${getScoreColor(review.score || 0)}`}>
                  {review.score || 0}
                </div>
                <p className="text-xs text-muted-foreground">Quality Score</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            <Progress value={review.score || 0} className="h-2" />

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-xs">
                <Calendar className="mr-1 h-3 w-3" />
                {new Date(review.createdAt).toLocaleDateString()}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {review.repository.language}
              </Badge>
              <Badge variant="outline" className="text-xs">
                <Star className="mr-1 h-3 w-3" />
                {review.repository.stars}
              </Badge>
              <Badge className={getScoreBadge(review.score || 0)}>
                {review.status}
              </Badge>
            </div>

            <div className="pt-2 border-t border-border/40">
              <p className="text-xs text-muted-foreground">
                by <span className="text-foreground font-medium">{review.reviewer.displayName || review.reviewer.email}</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
