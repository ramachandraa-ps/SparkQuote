import { Zap, FileText, Settings, Users, BarChart3, User, LogOut, UserPlus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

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
          <a
            href="#"
            className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-primary-foreground"
            data-testid="nav-quotations"
          >
            <FileText className="text-sm" />
            <span className="text-sm font-medium">Quotations</span>
          </a>
          
          <a
            href="#"
            className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            data-testid="nav-clients"
          >
            <Users className="text-sm" />
            <span className="text-sm font-medium">Clients</span>
          </a>
          
          <a
            href="#"
            className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            data-testid="nav-reports"
          >
            <BarChart3 className="text-sm" />
            <span className="text-sm font-medium">Reports</span>
          </a>

          {isAdmin && (
            <>
              <a
                href="#"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-company-settings"
              >
                <Settings className="text-sm" />
                <span className="text-sm font-medium">Company Settings</span>
              </a>
              
              <a
                href="#"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                data-testid="nav-user-management"
              >
                <UserPlus className="text-sm" />
                <span className="text-sm font-medium">User Management</span>
              </a>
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
