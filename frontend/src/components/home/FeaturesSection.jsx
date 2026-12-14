import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BellRing,
  Dumbbell,
  FlaskConical,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Badge, Card, PageContainer, SectionHeading } from "../common";

export const CORE_FEATURES = [
  {
    id: "fact-checker",
    icon: ShieldCheck,
    category: "Verification",
    title: "AI Health Fact Checker",
    description:
      "Evaluate social media wellness trends, home remedies, and health claims with structured evidence context and clear caveats.",
    to: "/tools#fact-checker",
  },
  {
    id: "product-analyzer",
    icon: FlaskConical,
    category: "Labels & Products",
    title: "Product Ingredient Analyzer",
    description:
      "Inspect packaged food, skincare, and supplement ingredient lists to understand additives, allergens, and formulation purpose.",
    to: "/tools#product-analyzer",
  },
  {
    id: "health-guidance",
    icon: HeartHandshake,
    category: "Education",
    title: "Personal Health Guidance",
    description:
      "Organize questions, lifestyle priorities, and preventive wellness topics into clear, structured guidance for everyday decisions.",
    to: "/tools#health-guidance",
  },
  {
    id: "exercise-planner",
    icon: Dumbbell,
    category: "Movement",
    title: "Exercise Planner",
    description:
      "Build balanced weekly movement routines suited to your schedule, mobility comfort, and realistic energy levels.",
    to: "/tools#exercise-planner",
  },
  {
    id: "smart-reminders",
    icon: BellRing,
    category: "Consistency",
    title: "Smart Reminders",
    description:
      "Stay consistent with hydration, meals, supplements, sleep wind-down, and routine health check-in prompts.",
    to: "/tools#smart-reminders",
  },
  {
    id: "daily-challenges",
    icon: Trophy,
    category: "Habits",
    title: "Daily Health Challenges",
    description:
      "Practice small, sustainable micro-habits—from mindful breathing to screen breaks—designed for steady long-term progress.",
    to: "/tools#daily-challenges",
  },
];

/**
 * Six core Arogya Guard feature cards section.
 */
export default function FeaturesSection() {
  return (
    <section className="py-16 sm:py-20">
      <PageContainer>
        <SectionHeading
          eyebrow="Core Capabilities"
          eyebrowIcon={Sparkles}
          title="Six Practical Tools for Informed Daily Living"
          description="From verifying a questionable claim to structuring your daily wellness habits, every module is built for clarity and ease of use."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
              >
                <Card hoverable className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#16A36A] ring-1 ring-emerald-200/70">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <Badge variant="outline" size="sm">
                        {feature.category}
                      </Badge>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#102B4E]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link
                      to={feature.to}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0C6849] transition-colors hover:text-[#16A36A]"
                    >
                      <span>Explore tool</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
