import { motion } from "framer-motion";
import { CheckSquare, FileText, Layers, MessageSquareText, Workflow } from "lucide-react";
import { PageContainer, SectionHeading } from "../common";

const STEPS = [
  {
    step: "01",
    icon: MessageSquareText,
    title: "Enter a Claim, Question, or Label",
    description:
      "Start with a health claim you read online, an ingredient list from a product label, or a personal wellness topic you want explained clearly.",
  },
  {
    step: "02",
    icon: Layers,
    title: "Review Structured Evidence Context",
    description:
      "Arogya Guard organizes the claim against established health knowledge, separating well-supported practices from myths or missing context.",
  },
  {
    step: "03",
    icon: FileText,
    title: "Get Plain-Language Guidance",
    description:
      "Read clear takeaways, ingredient explanations, safety considerations, and focused questions to bring to your healthcare provider.",
  },
  {
    step: "04",
    icon: CheckSquare,
    title: "Turn Insights into Daily Habits",
    description:
      "Follow up with manageable movement plans, hydration or routine reminders, and daily wellness challenges that fit your schedule.",
  },
];

/**
 * Step-by-step How It Works section for the homepage.
 */
export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-slate-200/70 bg-white py-16 sm:py-20"
    >
      <PageContainer>
        <SectionHeading
          eyebrow="How It Works"
          eyebrowIcon={Workflow}
          title="From Question to Informed Daily Action"
          description="A structured four-step workflow designed to replace scattered internet searches with calm, organized clarity."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="relative rounded-2xl border border-slate-200 bg-[#F7FAF8] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102B4E] text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-bold tracking-wider text-[#16A36A]">
                    STEP {item.step}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-bold text-[#102B4E]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </PageContainer>
    </section>
  );
}
