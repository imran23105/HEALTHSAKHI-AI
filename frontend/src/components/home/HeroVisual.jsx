import { motion } from "framer-motion";
import {
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";
import Badge from "../common/Badge";

/**
 * Custom vector-and-UI healthcare technology illustration for the hero section.
 * Depicts platform capabilities clearly without fabricated statistics.
 */
export default function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-xl"
    >
      {/* Soft ambient background backdrop */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-[#16A36A]/15 via-emerald-100/50 to-[#102B4E]/10 blur-2xl"
      />

      {/* Main platform preview frame */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-[#102B4E]/[0.07] sm:p-6">
        {/* Top window bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#16A36A]">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
                Arogya Guard Workspace
              </p>
              <p className="text-sm font-bold text-[#102B4E]">
                Information &amp; Lifestyle Assistant
              </p>
            </div>
          </div>
          <Badge variant="primary" dot>
            Guided Mode
          </Badge>
        </div>

        {/* Simulated structured workflow cards */}
        <div className="mt-5 space-y-3.5">
          {/* Card 1: Fact Verification */}
          <div className="rounded-2xl border border-emerald-200/70 bg-[#F7FAF8] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16A36A] text-white">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0C6849]">
                    AI Health Fact Checker
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#102B4E]">
                    Claim Context &amp; Evidence Alignment
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Breaks down viral health claims into clear context, known limitations,
                    and questions to discuss with a clinician.
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A36A]" aria-hidden="true" />
            </div>
          </div>

          {/* Card 2 & 3: Product Analyzer + Routine */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#102B4E]/10 text-[#102B4E]">
                <FlaskConical className="h-4 w-4" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#102B4E]">
                Ingredient Clarity
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Plain-language notes on additives, sugars, and label terms.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#0C6849]">
                <BellRing className="h-4 w-4" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#102B4E]">
                Smart Reminders
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Structured hydration, movement, and medication schedules.
              </p>
            </div>
          </div>

          {/* Bottom vector health pulse strip */}
          <div className="flex items-center justify-between rounded-2xl bg-[#102B4E] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-emerald-300">Daily Habit Focus</p>
                <p className="text-xs text-slate-200">
                  Balanced routines tailored to personal goals
                </p>
              </div>
            </div>
            <svg
              width="76"
              height="24"
              viewBox="0 0 76 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M2 13H16L21 5L28 19L34 10L39 13H53L58 7L63 16L67 13H74"
                stroke="#34D399"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
