import { ArrowRight, Sparkles } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  PageContainer,
  SectionHeading,
} from "../components/common";
import { CORE_FEATURES } from "../components/home";

const TOOL_ROUTES = {
  "fact-checker": "/dashboard/fact-checker",
  "product-analyzer": "/dashboard/product-checker",
  "health-guidance": "/dashboard/profile",
  "exercise-planner": "/dashboard/exercise-planner",
  "smart-reminders": "/dashboard/reminders",
  "daily-challenges": "/dashboard/challenges",
};

export default function HealthToolsPage() {
  return (
    <PageContainer className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="Health Tools"
        eyebrowIcon={Sparkles}
        title="Core Health & Lifestyle Modules"
        description="Explore the six integrated tools across the Arogya Guard platform. Sign in to access your saved history, routines, and personalized dashboard."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CORE_FEATURES.map((tool) => {
          const Icon = tool.icon;
          const targetRoute = TOOL_ROUTES[tool.id] || "/dashboard";
          return (
            <Card key={tool.id} id={tool.id} hoverable className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#16A36A]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <Badge variant="outline" size="sm">
                    {tool.category}
                  </Badge>
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#102B4E]">{tool.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {tool.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Button
                  to={targetRoute}
                  variant="secondary"
                  size="sm"
                  rightIcon={ArrowRight}
                >
                  Open Tool
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </PageContainer>
  );
}
