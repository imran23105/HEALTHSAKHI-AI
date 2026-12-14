import { HeartHandshake, ShieldCheck, Stethoscope } from "lucide-react";
import { Badge, Button, Card, PageContainer, SectionHeading } from "../components/common";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verification First",
    description:
      "We help people pause and inspect health claims with structured context before acting on unverified online advice.",
  },
  {
    icon: Stethoscope,
    title: "Respecting Clinical Care",
    description:
      "Arogya Guard complements—never replaces—qualified doctors, pharmacists, and emergency medical services.",
  },
  {
    icon: HeartHandshake,
    title: "Sustainable Habits",
    description:
      "Long-term health is shaped by everyday nutrition awareness, movement, sleep, and gentle consistency.",
  },
];

export default function AboutPage() {
  return (
    <PageContainer className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="About Arogya Guard"
        eyebrowIcon={ShieldCheck}
        title="Verify Health Information. Understand Your Health. Live Better."
        description="Arogya Guard is an educational healthcare information and lifestyle management platform focused on calm, transparent guidance."
      />

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="h-full">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#16A36A]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#102B4E]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                {item.description}
              </p>
            </Card>
          );
        })}
      </div>

      <Card variant="tinted" className="mt-12 p-8">
        <Badge variant="navy">Scope &amp; Disclaimer</Badge>
        <h3 className="mt-3 text-xl font-bold text-[#102B4E]">
          Educational Support Without Exaggeration
        </h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#64748B]">
          Phase 2 establishes the Arogya Guard design system, navigation architecture, and
          content foundation. Interactive AI verification and personalized account workflows will
          be connected in subsequent phases.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button to="/tools" variant="primary">
            Explore Health Tools
          </Button>
          <Button to="/contact" variant="outline">
            Contact Us
          </Button>
        </div>
      </Card>
    </PageContainer>
  );
}
