import { NavLink } from "react-router-dom";
import {
  Apple,
  BellRing,
  Dumbbell,
  FlaskConical,
  History,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Stethoscope,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "../common";

export const DASHBOARD_NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Health Fact Checker", to: "/dashboard/fact-checker", icon: ShieldCheck },
  { label: "Analysis History", to: "/dashboard/history", icon: History },
  { label: "Product Checker", to: "/dashboard/product-checker", icon: FlaskConical },
  { label: "Health Conditions", to: "/dashboard/conditions", icon: Stethoscope },
  { label: "Exercise Planner", to: "/dashboard/exercise-planner", icon: Dumbbell },
  { label: "Nutrition Guide", to: "/dashboard/nutrition-guide", icon: Apple },
  { label: "Reminders", to: "/dashboard/reminders", icon: BellRing },
  { label: "Daily Challenges", to: "/dashboard/challenges", icon: Trophy },
  { label: "Health Profile", to: "/dashboard/profile", icon: UserCheck },
  { label: "Settings", to: "/dashboard/settings", icon: Settings },
];

/**
 * Responsive user dashboard sidebar supporting desktop static rail and mobile drawer.
 */
export default function Sidebar({ mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-emerald-50 text-[#0C6849] font-semibold"
        : "text-[#1F2937] hover:bg-[#F7FAF8] hover:text-[#0C6849]"
    }`;

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <BrandLogo to="/" />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1 p-3">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={linkClass}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-4">
        <div className="rounded-xl bg-[#F7FAF8] p-3 text-xs text-[#64748B]">
          <p className="font-semibold text-[#102B4E]">Educational Guidance</p>
          <p className="mt-1 leading-relaxed">
            Not a substitute for medical diagnosis or emergency care.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#102B4E]/45 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
