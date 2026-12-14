import { useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import Sidebar, { DASHBOARD_NAV_ITEMS } from "../components/dashboard/Sidebar";

/**
 * Shell layout for all authenticated user dashboard views.
 */
export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const pageTitle = useMemo(() => {
    const match = DASHBOARD_NAV_ITEMS.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to)
    );
    return match?.label || "Arogya Guard Workspace";
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-[#F7FAF8] text-[#1F2937]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader title={pageTitle} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
