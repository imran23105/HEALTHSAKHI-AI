import { motion } from "framer-motion";
import { Eye, FileSearch, Lock, Stethoscope } from "lucide-react";
import { Card, PageContainer, SectionHeading } from "../common";

const TRUST_PRINCIPLES = [
  {
    icon: FileSearch,
    title: "Evidence-Aware Context",
    description:
      "Health claims are examined with attention to established consensus, context, and uncertainty—never presented as hasty yes-or-no absolutes.",
  },
  {
    icon: Stethoscope,
    title: "Clear Clinical Boundaries",
    description:
      "Arogya Guard supports health literacy and daily routines, while explicitly reminding users when professional medical evaluation is needed.",
  },
  {
    icon: Eye,
    title: "Transparent Explanations",
    description:
      "Every ingredient note and lifestyle suggestion explains the reasoning behind it in accessible, jargon-free language.",
  },
  {
    icon: Lock,
    title: "Privacy-Respecting Design",
    description:
      "Built around focused personal tracking and clear user control over profile preferences, reminders, and saved wellness notes.",
  },
];

/**
 * Trust and transparency section highlighting platform standards without fake metrics.
 */
export default function TrustSection() {
  return (
    <section className="border-b border-slate-200/70 bg-white py-16 sm:py-20">
      <PageContainer>
        <SectionHeading
          eyebrow="Trust & Transparency"
          eyebrowIcon={Eye}
          title="Designed Around Clarity, Not Clickbait"
          description="Online health content is often sensationalized or conflicting. Arogya Guard prioritizes balanced explanations, clear boundaries, and transparent reasoning."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_PRINCIPLES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <Card variant="tinted" className="h-full">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#0C6849] shadow-xs ring-1 ring-emerald-200/80">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#102B4E]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {item.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
