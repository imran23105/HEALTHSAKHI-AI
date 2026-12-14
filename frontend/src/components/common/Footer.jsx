import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import BrandLogo from "./BrandLogo";
import PageContainer from "./PageContainer";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Home", to: "/" },
      { label: "Health Tools", to: "/tools" },
      { label: "Conditions", to: "/conditions" },
      { label: "Resources", to: "/resources" },
      { label: "User Dashboard", to: "/dashboard" },
    ],
  },
  {
    title: "Health Tools",
    links: [
      { label: "AI Health Fact Checker", to: "/dashboard/fact-checker" },
      { label: "Product Ingredient Analyzer", to: "/dashboard/product-checker" },
      { label: "Exercise Planner", to: "/dashboard/exercise-planner" },
      { label: "Nutrition Guide", to: "/dashboard/nutrition-guide" },
      { label: "Reminders & Challenges", to: "/dashboard/reminders" },
    ],
  },
  {
    title: "Company & Legal",
    links: [
      { label: "About Arogya Guard", to: "/about" },
      { label: "Contact Us", to: "/contact" },
      { label: "Privacy Policy", to: "/privacy-policy" },
      { label: "Terms & Conditions", to: "/terms" },
      { label: "Admin Console", to: "/admin" },
    ],
  },
];

/**
 * Complete application footer with navigation columns, legal links, and medical disclaimer.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-[#102B4E] text-slate-200">
      <PageContainer className="py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <BrandLogo to="/" variant="light" />
            <p className="max-w-sm text-sm font-medium text-emerald-300">
              Verify Health Information. Understand Your Health. Live Better.
            </p>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Arogya Guard helps individuals evaluate everyday health claims, understand
              product ingredients, and organize practical lifestyle habits with clarity.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-3.5">
                <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
                  {col.title}
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-slate-300 transition-colors hover:text-emerald-300 focus:outline-none focus-visible:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-300">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-white">Educational Notice:</strong>{" "}
              Arogya Guard provides general health literacy and lifestyle organization tools.
              It does not provide medical diagnosis, clinical treatment, or emergency care.
              Always consult a qualified healthcare professional regarding personal medical decisions.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; {currentYear} Arogya Guard. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link to="/login" className="transition-colors hover:text-white">
              Login
            </Link>
            <Link to="/register" className="transition-colors hover:text-white">
              Register
            </Link>
          </div>
        </div>
      </PageContainer>
    </footer>
  );
}
