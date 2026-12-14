import { Link, useNavigate } from "react-router-dom";
import { LogOut, Menu, Shield, User } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { Badge, Button, notify } from "../common";

/**
 * Top bar inside User Dashboard layout with mobile sidebar toggle and session actions.
 */
export default function DashboardHeader({ title = "Dashboard", onMenuClick }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    notify.info("Signed out");
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open dashboard menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#102B4E] hover:bg-[#F7FAF8] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold text-[#102B4E] sm:text-lg">{title}</h1>
          {isAdmin && (
            <Badge variant="navy" size="sm">
              Admin
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/dashboard/profile"
            className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-[#F7FAF8] px-3 py-1.5 text-xs font-medium text-[#102B4E] hover:border-[#16A36A]/40 sm:inline-flex"
          >
            <User className="h-3.5 w-3.5 text-[#16A36A]" aria-hidden="true" />
            <span>{user?.name || "Member"}</span>
          </Link>

          {isAdmin && (
            <Button
              to="/admin"
              variant="outline"
              size="sm"
              leftIcon={Shield}
              className="hidden sm:inline-flex"
            >
              Admin Console
            </Button>
          )}

          <Button variant="ghost" size="sm" leftIcon={LogOut} onClick={handleLogout}>
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
