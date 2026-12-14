import { useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, Menu } from "lucide-react";
import AdminSidebar, { ADMIN_NAV_ITEMS } from "../components/admin/AdminSidebar";
import { Badge, Button, notify } from "../components/common";
import useAuth from "../hooks/useAuth";

/**
 * Shell layout for all Admin Console views.
 */
export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const pageTitle = useMemo(() => {
    const match = ADMIN_NAV_ITEMS.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to)
    );
    return match?.label || "Admin Console";
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    notify.info("Signed out");
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#F7FAF8] text-[#1F2937]">
      <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#102B4E] hover:bg-[#F7FAF8] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-base font-bold text-[#102B4E] sm:text-lg">{pageTitle}</h1>
              {user?.name && (
                <Badge variant="navy" size="sm">
                  {user.name}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <Button to="/dashboard" variant="outline" size="sm" leftIcon={ArrowLeft}>
                <span className="hidden sm:inline">User Dashboard</span>
                <span className="sm:hidden">User</span>
              </Button>
              <Button variant="ghost" size="sm" leftIcon={LogOut} onClick={handleLogout}>
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
