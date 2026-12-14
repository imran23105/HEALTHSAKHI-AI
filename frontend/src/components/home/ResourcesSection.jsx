import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, FileCheck2, ScanLine } from "lucide-react";
import { Badge, Button, Card, PageContainer, SectionHeading } from "../common";

export const RESOURCE_ARTICLES = [
  {
    icon: FileCheck2,
    category: "Media Literacy",
    readTime: "5 min read",
    title: "How to Evaluate Viral Health Claims Before Sharing",
    summary:
      "A practical checklist for spotting missing sample sizes, cherry-picked studies, and overstated supplement promises.",
  },
  {
    icon: ScanLine,
    category: "Label Reading",
    readTime: "6 min read",
    title: "Decoding Nutrition Panels and Ingredient Lists",
    summary:
      "Learn how ingredient ordering, added sugars, and proprietary blends work on packaged foods and wellness products.",
  },
  {
    icon: BookOpen,
    category: "Clinical Visits",
    readTime: "4 min read",
    title: "Preparing Clear Questions for Your Next Doctor Appointment",
    summary:
      "Organize symptom timelines, current supplements, and lifestyle context so every consultation is more productive.",
  },
];

/**
 * Educational Resources section showcasing health literacy articles.
 */
export default function ResourcesSection() {
  return (
    <section className="border-t border-slate-200/70 bg-white py-16 sm:py-20">
      <PageContainer>
        <SectionHeading
          eyebrow="Educational Resources"
          eyebrowIcon={BookOpen}
          title="Build Practical Health Literacy"
          description="Concise guides crafted to help you read labels critically, spot misinformation, and communicate clearly with care teams."
          align="left"
          action={
            <Button to="/resources" variant="outline" rightIcon={ArrowRight}>
              Browse Resources
            </Button>
          }
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {RESOURCE_ARTICLES.map((article, idx) => {
            const Icon = article.icon;
            return (
              <motion.div
                key={article.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              >
                <Card hoverable variant="tinted" className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary" size="sm">
                        {article.category}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {article.readTime}
                      </span>
                    </div>

                    <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#102B4E] shadow-xs ring-1 ring-slate-200/80">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-[#102B4E]">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                      {article.summary}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-emerald-200/60 pt-4">
                    <Link
                      to="/resources"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0C6849] hover:text-[#16A36A]"
                    >
                      <span>Read guide</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
