import { NavLink } from "react-router-dom";
import {
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "../common";

export const ADMIN_NAV_ITEMS = [
  { label: "Admin Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Manage Users", to: "/admin/users", icon: Users },
  { label: "Manage Conditions", to: "/admin/conditions", icon: Stethoscope },
  { label: "Manage Articles", to: "/admin/articles", icon: FileText },
  { label: "Manage Challenges", to: "/admin/challenges", icon: Trophy },
];

/**
 * Responsive admin navigation sidebar supporting desktop and mobile drawer views.
 */
export default function AdminSidebar({ mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-[#16A36A] text-white font-semibold shadow-xs"
        : "text-slate-200 hover:bg-white/10 hover:text-white"
    }`;

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#102B4E] text-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <BrandLogo to="/" variant="light" />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin sidebar"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="px-4 pt-4 pb-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-emerald-300 uppercase">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Console
          </div>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1 p-3">
          {ADMIN_NAV_ITEMS.map((item) => {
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

      <div className="border-t border-white/10 p-4 text-xs text-slate-300">
        <p className="font-semibold text-white">Governance Scope</p>
        <p className="mt-1 leading-relaxed text-slate-300">
          Review educational accuracy, user access, and wellness content standards.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 bg-[#102B4E] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto bg-[#102B4E] shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
