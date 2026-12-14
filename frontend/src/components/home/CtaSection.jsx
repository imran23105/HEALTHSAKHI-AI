import { ArrowRight, ShieldCheck } from "lucide-react";
import { Badge, Button, PageContainer } from "../common";

/**
 * High-contrast call-to-action banner inviting users to register or explore tools.
 */
export default function CtaSection() {
  return (
    <section className="py-16 sm:py-20">
      <PageContainer>
        <div className="relative overflow-hidden rounded-3xl bg-[#102B4E] px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
          {/* Subtle decorative radial accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#16A36A]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
          />

          <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
            <Badge
              variant="darkGreen"
              icon={ShieldCheck}
              className="border-emerald-400/30 bg-[#0C6849]"
            >
              Start With Clarity
            </Badge>

            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Verify Health Information. Understand Your Health. Live Better.
            </h2>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
              Create your Arogya Guard account to organize fact-checks, ingredient notes,
              movement plans, and daily wellness reminders in one calm workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Button to="/register" variant="primary" size="lg" rightIcon={ArrowRight}>
                Create Free Account
              </Button>
              <Button
                to="/tools"
                variant="outline"
                size="lg"
                className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/20"
              >
                Explore Health Tools
              </Button>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
