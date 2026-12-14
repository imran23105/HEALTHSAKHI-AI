import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Brain,
  HeartPulse,
  Leaf,
  MoonStar,
  ShieldPlus,
  Stethoscope,
} from "lucide-react";
import { Badge, Button, Card, PageContainer, SectionHeading } from "../common";

export const CONDITION_TOPICS = [
  {
    icon: Activity,
    tag: "Metabolic Health",
    title: "Blood Sugar & Metabolic Balance",
    description:
      "Understand glycemic impact, balanced meal structure, and everyday movement habits that support steady energy.",
  },
  {
    icon: HeartPulse,
    tag: "Cardiovascular",
    title: "Heart & Blood Pressure Care",
    description:
      "Learn how sodium awareness, aerobic consistency, and stress management complement routine clinical checkups.",
  },
  {
    icon: MoonStar,
    tag: "Sleep & Recovery",
    title: "Sleep Hygiene & Stress Regulation",
    description:
      "Explore practical evening wind-down routines, caffeine timing, and evidence-backed relaxation practices.",
  },
  {
    icon: Leaf,
    tag: "Digestive Wellness",
    title: "Gut & Nutritional Foundation",
    description:
      "Separate microbiome myths from practical dietary fiber, hydration, and food-label awareness.",
  },
  {
    icon: ShieldPlus,
    tag: "Preventive Care",
    title: "Women's & Hormonal Wellness",
    description:
      "Access clear educational primers on cycle health, iron and micronutrient awareness, and preventive screenings.",
  },
  {
    icon: Brain,
    tag: "Cognitive Habits",
    title: "Focus, Fatigue & Burnout",
    description:
      "Identify lifestyle contributors to daytime fatigue and build sustainable boundaries for rest and recovery.",
  },
];

/**
 * Health Conditions overview section linking to educational condition guides.
 */
export default function ConditionsSection() {
  return (
    <section className="py-16 sm:py-20">
      <PageContainer>
        <SectionHeading
          eyebrow="Health Conditions"
          eyebrowIcon={Stethoscope}
          title="Educational Guides for Everyday Health Topics"
          description="Explore structured primers on common lifestyle and wellness areas to prepare better questions and habits."
          align="left"
          action={
            <Button to="/conditions" variant="outline" rightIcon={ArrowRight}>
              View All Conditions
            </Button>
          }
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CONDITION_TOPICS.map((topic, idx) => {
            const Icon = topic.icon;
            return (
              <motion.div
                key={topic.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
              >
                <Card hoverable className="h-full">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="navy" size="sm">
                      {topic.tag}
                    </Badge>
                    <Icon className="h-5 w-5 text-[#16A36A]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#102B4E]">{topic.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {topic.description}
                  </p>
                  <div className="mt-4 pt-2">
                    <Link
                      to="/conditions"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0C6849] hover:text-[#16A36A]"
                    >
                      <span>Read condition overview</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
