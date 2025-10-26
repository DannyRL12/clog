import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { CompactTrackingIndicator } from "@/components/CompactTrackingIndicator";
import { showConfirmAlert } from "@/lib/alerts";
import {
  Clock,
  Calendar,
  BarChart3,
  Settings,
  Users,
  ShoppingCart,
  X,
  History,
  ChevronDown,
  ChevronRight,
  Menu,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const navigationItems = [
    {
      key: "timeTracking",
      href: "/",
      icon: Clock,
      subItems: [
        {
          key: "history",
          href: "/history",
          icon: History,
          label: "Historique",
        },
        {
          key: "reports",
          href: "/reports",
          icon: BarChart3,
          label: "Rapports",
        },
        {
          key: "manager",
          href: "/manager",
          icon: Users,
          label: "Team Management",
        },
      ],
    },
    { key: "planner", href: "/planner", icon: Calendar },
    { key: "achats", href: "/achats", icon: ShoppingCart },
    { key: "settings", href: "/settings", icon: Settings },
  ];

  const [expandedMenus, setExpandedMenus] = useState<string[]>([
    "timeTracking",
  ]);

  const toggleSubmenu = (key: string) => {
    setExpandedMenus((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const isSubItemActive = (item: any) => {
    if (item.subItems) {
      return item.subItems.some(
        (subItem: any) => location.pathname === subItem.href,
      );
    }
    return location.pathname === item.href;
  };

  const handleLogout = async () => {
    const result = await showConfirmAlert(
      t("logout"),
      "Êtes-vous sûr de vouloir vous déconnecter ?",
    );

    if (result.isConfirmed) {
      logout();
    }
  };

  const handleProfileClick = () => {
    navigate("/settings?tab=profile");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile menu overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo and close button */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span className="ml-3 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Chronolog
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigationItems.map((item) => {
              const isActive = isSubItemActive(item);
              const isExpanded = expandedMenus.includes(item.key);

              return (
                <div key={item.key} className="space-y-1">
                  {/* Main menu item */}
                  <div className="flex items-center">
                    <Link to={item.href} className="flex-1">
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        className={cn(
                          "w-full justify-start gap-3 h-11",
                          isActive
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700",
                        )}
                      >
                        <item.icon className="w-5 h-5" />
                        {t(item.key)}
                      </Button>
                    </Link>

                    {/* Submenu toggle button */}
                    {item.subItems && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleSubmenu(item.key)}
                        className="ml-1 h-8 w-8 p-0 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </Button>
                    )}
                  </div>

                  {/* Submenu items */}
                  {item.subItems && isExpanded && (
                    <div className="ml-4 space-y-1 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
                      {item.subItems.map((subItem: any) => {
                        const isSubActive = location.pathname === subItem.href;
                        return (
                          <Link key={subItem.key} to={subItem.href}>
                            <Button
                              variant={isSubActive ? "default" : "ghost"}
                              size="sm"
                              className={cn(
                                "w-full justify-start gap-3 h-9 text-sm",
                                isSubActive
                                  ? "bg-primary text-primary-foreground shadow-sm"
                                  : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700",
                              )}
                            >
                              <subItem.icon className="w-4 h-4" />
                              {subItem.label}
                            </Button>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                className="flex items-center gap-2 text-left flex-1"
                onClick={handleProfileClick}
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {user?.name || "Utilisateur"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {user?.email || "user@chronolog.com"}
                  </p>
                </div>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Mobile header */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between h-16 px-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="flex items-center">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Chronolog
              </span>
            </div>
            <div className="w-10"></div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">{children}</main>

        {/* Global tracking indicator */}
        <CompactTrackingIndicator />
      </div>
    </div>
  );
}
