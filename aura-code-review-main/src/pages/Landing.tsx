import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { 
  Code2, 
  Shield, 
  Zap, 
  CheckCircle, 
  Github, 
  ArrowRight,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { useEffect } from "react";

export default function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Note: Removed auto-redirect so users always start at landing page
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-4 overflow-hidden bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A]">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="container mx-auto max-w-7xl relative z-10 py-12 sm:py-16 lg:py-0">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
            {/* Left side - Text content */}
            <motion.div 
              className="space-y-6 sm:space-y-8 text-center lg:text-left order-2 lg:order-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div 
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-purple-400" />
                <span className="text-xs sm:text-sm font-medium text-white/90">AI-Powered Code Analysis</span>
              </motion.div>
              
              <motion.h1 
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <span className="text-white">AI that Reviews Your Code</span>
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                  Like a Senior Developer
                </span>
              </motion.h1>
              
              <motion.p 
                className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/70 max-w-2xl mx-auto lg:mx-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                Get instant insights, AI-driven feedback, and cleaner code in seconds.
              </motion.p>
              
              <motion.div 
                className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4 justify-center lg:justify-start"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 transition-all duration-300 shadow-[0_0_30px_rgba(124,58,237,0.5)] text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 group border-0 w-full sm:w-auto"
                >
                  <Github className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Connect GitHub
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Link to="/dashboard" className="w-full sm:w-auto">
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 bg-white/5 backdrop-blur-xl border-white/20 text-white hover:bg-white/10 hover:border-white/30 w-full"
                  >
                    Explore Demo
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Right side - 3D Spline Animation */}
            <motion.div 
              className="relative flex justify-center items-center py-6 sm:py-10 order-1 lg:order-2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="w-full max-w-[350px] sm:max-w-[400px] md:max-w-[480px] aspect-square flex items-center justify-center rounded-3xl bg-gradient-to-b from-[#1E293B] to-[#0F172A] shadow-[0_0_40px_rgba(124,58,237,0.5)] p-2 sm:p-3 animate-float overflow-hidden">
                <div className="w-full h-full rounded-2xl overflow-hidden relative">
                  <iframe
                    src="https://my.spline.design/genkubgreetingrobot-G0OyhD3pOvaqkg120uQaoGO1/"
                    frameBorder="0"
                    className="absolute inset-0 w-[120%] h-[120%] -bottom-[20%]"
                    style={{
                      display: "block",
                      transform: "scale(1.05)",
                      transformOrigin: "center",
                    }}
                    title="3D AI Robot Animation"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12 sm:mb-16 animate-fade-in">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
              Intelligent Code Analysis
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground px-4">
              Comprehensive reviews powered by advanced AI
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: Shield,
                title: "Security Analysis",
                description: "Detect vulnerabilities, injection risks, and security flaws before they reach production.",
                color: "text-red-500"
              },
              {
                icon: Zap,
                title: "Performance Insights",
                description: "Identify bottlenecks, inefficient algorithms, and optimization opportunities.",
                color: "text-yellow-500"
              },
              {
                icon: Code2,
                title: "Code Quality",
                description: "Enforce best practices, maintain consistency, and improve maintainability.",
                color: "text-blue-500"
              },
              {
                icon: CheckCircle,
                title: "Automated Reviews",
                description: "Instant feedback on every commit and pull request with detailed suggestions.",
                color: "text-green-500"
              },
              {
                icon: TrendingUp,
                title: "Quality Metrics",
                description: "Track code quality trends, improvements, and team performance over time.",
                color: "text-purple-500"
              },
              {
                icon: Sparkles,
                title: "AI Suggestions",
                description: "Get intelligent recommendations for refactoring and code improvements.",
                color: "text-pink-500"
              }
            ].map((feature, index) => (
              <Card 
                key={index} 
                className="border-border/50 shadow-card hover:shadow-glow transition-smooth hover:-translate-y-1 animate-fade-in bg-gradient-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-5 sm:p-6 space-y-3 sm:space-y-4">
                  <div className={`p-2.5 sm:p-3 rounded-lg bg-muted w-fit ${feature.color}`}>
                    <feature.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold">{feature.title}</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6">
        <div className="container mx-auto max-w-4xl">
          <Card className="border-border/50 shadow-glow bg-gradient-card overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-primary opacity-5" />
            <CardContent className="p-8 sm:p-10 md:p-12 text-center space-y-4 sm:space-y-6 relative z-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold px-4">
                Ready to elevate your code quality?
              </h2>
              <p className="text-lg sm:text-xl text-muted-foreground px-4">
                Join thousands of developers using AI-powered code reviews
              </p>
              <Button 
                size="lg" 
                className="bg-gradient-primary hover:opacity-90 transition-smooth shadow-glow text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 w-full sm:w-auto"
              >
                <Github className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Get Started for Free
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 sm:py-8 px-4 sm:px-6 border-t border-border/40">
        <div className="container mx-auto text-center text-sm sm:text-base text-muted-foreground">
          <p>© 2024 AI Code Reviewer. Built with AI and love for developers.</p>
        </div>
      </footer>
    </div>
  );
}
