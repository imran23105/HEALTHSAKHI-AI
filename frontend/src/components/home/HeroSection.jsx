import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import Badge from "../common/Badge";
import Button from "../common/Button";
import PageContainer from "../common/PageContainer";
import HeroVisual from "./HeroVisual";

const HERO_PILLARS = [
  "Source-aware health fact checking",
  "Plain-language ingredient breakdowns",
  "Practical lifestyle & habit support",
];

/**
 * Homepage Hero section introducing Arogya Guard.
 */
export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-[#F7FAF8] to-[#F7FAF8] py-14 sm:py-20 lg:py-24">
      <PageContainer>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Copy column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-6 lg:col-span-6"
          >
            <Badge variant="primary" icon={ShieldCheck}>
              Arogya Guard Platform
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#102B4E] sm:text-4xl lg:text-[3.125rem] lg:leading-[1.12]">
              Your Health Deserves More Than Internet Advice.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
              Verify Health Information. Understand Your Health. Live Better. Arogya Guard
              helps you evaluate everyday wellness claims, decode product labels, and build
              consistent daily habits with transparent, educational guidance.
            </p>

            {/* Primary CTA group */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button to="/tools" variant="primary" size="lg" rightIcon={ArrowRight}>
                Explore Health Tools
              </Button>
              <Button href="#how-it-works" variant="outline" size="lg" leftIcon={Compass}>
                See How It Works
              </Button>
            </div>

            {/* Grounded feature highlights */}
            <ul className="grid gap-2.5 pt-2 sm:grid-cols-2">
              {HERO_PILLARS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-[#1F2937]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A36A]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Visual column */}
          <div className="lg:col-span-6">
            <HeroVisual />
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
