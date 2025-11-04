import { Link } from "react-router-dom";
import { Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Navbar() {
  return (
    <nav className="relative top-0 left-0 right-0 z-50 pt-4 px-4">
      <div className="relative h-16 flex items-center justify-between px-8 bg-background/10 backdrop-blur-2xl border border-border/20 rounded-2xl shadow-glow transition-smooth hover:bg-background/20 hover:border-border/40 hover:shadow-[0_0_60px_hsla(270,70%,65%,0.5)] group overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary opacity-0 group-hover:opacity-5 transition-smooth" />
        <div className="absolute -inset-x-40 -top-40 h-40 bg-gradient-primary opacity-20 blur-3xl animate-pulse" />
        <Link to="/" className="flex items-center gap-2 group relative z-10">
          <div className="p-2 rounded-lg bg-gradient-primary shadow-glow group-hover:scale-110 transition-smooth">
            <Code2 className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg bg-gradient-primary bg-clip-text text-transparent group-hover:opacity-80 transition-smooth">
            AI Code Reviewer
          </span>
        </Link>

        <div className="flex items-center gap-4 relative z-10">
          <Link to="/dashboard">
            <Button variant="ghost" className="hidden md:inline-flex hover:bg-background/50 transition-smooth">
              Dashboard
            </Button>
          </Link>
          <ThemeToggle />
          <Button className="bg-gradient-primary hover:opacity-90 hover:scale-105 transition-smooth shadow-glow">
            Connect GitHub
          </Button>
        </div>
      </div>
    </nav>
  );
}
