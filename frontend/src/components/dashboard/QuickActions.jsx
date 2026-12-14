import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BellRing,
  Dumbbell,
  FlaskConical,
  ShieldCheck,
} from "lucide-react";
import { Card } from "../common";

const ACTIONS = [
  {
    title: "Check a Health Claim",
    description: "Verify text, URLs, images, or short videos.",
    to: "/dashboard/fact-checker",
    icon: ShieldCheck,
  },
  {
    title: "Inspect a Product Label",
    description: "Review ingredients, sugars, and additives.",
    to: "/dashboard/product-checker",
    icon: FlaskConical,
  },
  {
    title: "Plan Weekly Movement",
    description: "Organize realistic exercise sessions.",
    to: "/dashboard/exercise-planner",
    icon: Dumbbell,
  },
  {
    title: "Manage Reminders",
    description: "Set hydration, meal, or sleep prompts.",
    to: "/dashboard/reminders",
    icon: BellRing,
  },
];

/**
 * Quick action shortcut cards on the user dashboard.
 */
export default function QuickActions() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <Link key={action.to} to={action.to} className="group block">
            <Card hoverable className="h-full p-5">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102B4E]/10 text-[#102B4E] transition-colors group-hover:bg-[#16A36A] group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <ArrowUpRight
                  className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#16A36A]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#102B4E]">{action.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                {action.description}
              </p>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
