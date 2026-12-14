import { Lock } from "lucide-react";
import { Card, PageContainer, SectionHeading } from "../components/common";

const PRIVACY_SECTIONS = [
  {
    title: "1. Information You Choose to Provide",
    body: "When you create an account or use wellness planning tools, Arogya Guard stores only the profile details, reminders, and saved analysis queries you intentionally submit.",
  },
  {
    title: "2. How Your Data Is Used",
    body: "Submitted claims, product labels, and lifestyle preferences are used strictly to generate educational insights, organize reminders, and maintain your personal history.",
  },
  {
    title: "3. Medical Confidentiality & Limitations",
    body: "Arogya Guard is an educational health literacy platform and is not an emergency or clinical medical record system. Avoid entering sensitive government IDs or emergency health records into general query boxes.",
  },
  {
    title: "4. Security & Access Controls",
    body: "Account endpoints are designed for encrypted transport, hashed password storage, and user-controlled preference and data deletion tools.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PageContainer size="narrow" className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="Legal & Privacy"
        eyebrowIcon={Lock}
        title="Privacy Policy"
        description="How Arogya Guard handles personal preferences, wellness queries, and user privacy."
      />

      <div className="mt-10 space-y-5">
        {PRIVACY_SECTIONS.map((sec) => (
          <Card key={sec.title} className="p-6">
            <h2 className="text-lg font-bold text-[#102B4E]">{sec.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{sec.body}</p>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
}
