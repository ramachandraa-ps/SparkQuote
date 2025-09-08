import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import QuotationGenerator from "@/pages/quotation-generator";
import QuotationsList from "@/pages/quotations-list";
import ClientManagement from "@/pages/client-management";
import UserManagement from "@/pages/user-management";
import Reports from "@/pages/reports";
import CompanySettings from "@/pages/company-settings";
import LoginPage from "@/pages/login";

function AppRoutes() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={() => {
          // Refetch user data after login
          queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        }}
      />
    );
  }

  return (
    <Routes>
      <Route path="/" element={user?.role === 'admin' ? <Dashboard /> : <QuotationsList />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/quotations" element={<QuotationsList />} />
      <Route path="/quotations/create" element={<QuotationGenerator />} />
      <Route path="/quotations/edit/:id" element={<QuotationGenerator />} />
      <Route path="/clients" element={<ClientManagement />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/company-settings" element={<CompanySettings />} />
      <Route path="/user-management" element={<UserManagement />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <TooltipProvider>
          <Toaster />
          <AppRoutes />
        </TooltipProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
