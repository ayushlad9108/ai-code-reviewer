import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { Sidebar } from "@/components/Sidebar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Reviews from "./pages/Reviews";
import Repositories from "./pages/Repositories";
import Teams from "./pages/Teams";
import AIChat from "./pages/AIChat";
import ReviewDetail from "./pages/ReviewDetail";
import Settings from "./pages/Settings";
import Debug from "./pages/Debug";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Sidebar />
    {children}
  </>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="dark" storageKey="ai-code-reviewer-theme">
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <AppLayout><Dashboard /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/reviews" 
                element={
                  <ProtectedRoute>
                    <AppLayout><Reviews /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/repositories" 
                element={
                  <ProtectedRoute>
                    <AppLayout><Repositories /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/teams" 
                element={
                  <ProtectedRoute>
                    <AppLayout><Teams /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/ai-chat" 
                element={
                  <ProtectedRoute>
                    <AppLayout><AIChat /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/review/:id" 
                element={
                  <ProtectedRoute>
                    <AppLayout><ReviewDetail /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/settings" 
                element={
                  <ProtectedRoute>
                    <AppLayout><Settings /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/debug" 
                element={
                  <ProtectedRoute>
                    <AppLayout><Debug /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
