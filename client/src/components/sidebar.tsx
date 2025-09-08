import { Zap, FileText, Settings, Users, BarChart3, User, LogOut, UserPlus, Home } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

interface NavItemProps {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  testId: string;
}

function NavItem({ to, icon: Icon, label, testId }: NavItemProps) {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  
  return (
    <NavLink
      to={to}
      className={cn(
        "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      )}
      data-testid={testId}
    >
      <Icon className="h-4 w-4" />
      <span className="text-sm font-medium">{label}</span>
    </NavLink>
  );
}

export function Sidebar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Zap className="text-primary-foreground text-sm" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">Sparks AI</h1>
            <p className="text-xs text-muted-foreground">Solutions</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {isAdmin && (
            <NavItem
              to="/dashboard"
              icon={Home}
              label="Dashboard"
              testId="nav-dashboard"
            />
          )}
          
          <NavItem
            to="/quotations"
            icon={FileText}
            label="Quotations"
            testId="nav-quotations"
          />
          
          <NavItem
            to="/clients"
            icon={Users}
            label="Clients"
            testId="nav-clients"
          />
          
          <NavItem
            to="/reports"
            icon={BarChart3}
            label="Reports"
            testId="nav-reports"
          />

          {isAdmin && (
            <>
              <NavItem
                to="/company-settings"
                icon={Settings}
                label="Company Settings"
                testId="nav-company-settings"
              />
              
              <NavItem
                to="/user-management"
                icon={UserPlus}
                label="User Management"
                testId="nav-user-management"
              />
            </>
          )}
        </div>
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <User className="text-muted-foreground text-sm" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {user?.role} • {user?.email}
            </p>
          </div>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="w-full text-xs"
          data-testid="button-logout"
        >
          <LogOut className="mr-2 h-3 w-3" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
