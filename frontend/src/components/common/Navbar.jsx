import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import BrandLogo from "./BrandLogo";
import Button from "./Button";
import PageContainer from "./PageContainer";

const PRIMARY_NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Health Tools", to: "/tools" },
  { label: "Conditions", to: "/conditions" },
  { label: "Resources", to: "/resources" },
  { label: "Contact", to: "/contact" },
];

/**
 * Sticky responsive navigation bar with desktop links, auth controls, and mobile drawer.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
      isActive
        ? "bg-emerald-50 text-[#0C6849] font-semibold"
        : "text-[#1F2937] hover:bg-[#F7FAF8] hover:text-[#0C6849]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <PageContainer>
        <div className="flex h-18 items-center justify-between gap-4">
          <BrandLogo to="/" />

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                <Button
                  to="/dashboard"
                  variant="outline"
                  size="sm"
                  leftIcon={LayoutDashboard}
                >
                  Dashboard
                </Button>
                {isAdmin && (
                  <Button to="/admin" variant="navy" size="sm">
                    Admin
                  </Button>
                )}
                <Button variant="ghost" size="sm" leftIcon={LogOut} onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="outline" size="sm">
                  Login
                </Button>
                <Button to="/register" variant="primary" size="sm">
                  Register
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#102B4E] transition-colors hover:bg-[#F7FAF8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </PageContainer>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <PageContainer className="py-4">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {PRIMARY_NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-emerald-50 font-semibold text-[#0C6849]"
                          : "text-[#1F2937] hover:bg-[#F7FAF8]"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                {isAuthenticated ? (
                  <>
                    <Button
                      to="/dashboard"
                      variant="primary"
                      size="md"
                      fullWidth
                      onClick={() => setMobileOpen(false)}
                    >
                      Dashboard
                    </Button>
                    <Button variant="outline" size="md" fullWidth onClick={handleLogout}>
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      to="/login"
                      variant="outline"
                      size="md"
                      fullWidth
                      onClick={() => setMobileOpen(false)}
                    >
                      Login
                    </Button>
                    <Button
                      to="/register"
                      variant="primary"
                      size="md"
                      fullWidth
                      onClick={() => setMobileOpen(false)}
                    >
                      Register
                    </Button>
                  </>
                )}
              </div>
            </PageContainer>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
