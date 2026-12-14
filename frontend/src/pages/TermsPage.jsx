import { FileText } from "lucide-react";
import { Card, PageContainer, SectionHeading } from "../components/common";

const TERMS_SECTIONS = [
  {
    title: "1. Educational Purpose Only",
    body: "All content, fact-check summaries, product ingredient notes, nutrition guides, and exercise plans on Arogya Guard are provided strictly for general informational and educational purposes.",
  },
  {
    title: "2. No Medical Diagnosis or Treatment",
    body: "Arogya Guard does not establish a clinician-patient relationship, diagnose conditions, prescribe medications, or replace licensed medical advice. In a medical emergency, contact local emergency services immediately.",
  },
  {
    title: "3. Responsible Use & Content Verification",
    body: "Users should verify critical medication, allergy, or dietary questions with a qualified healthcare professional and inspect physical product packaging for the latest allergen notices.",
  },
  {
    title: "4. Account Responsibilities",
    body: "Users are responsible for maintaining accurate account credentials and using the platform respectfully without attempting unauthorized access or automated abuse.",
  },
];

export default function TermsPage() {
  return (
    <PageContainer size="narrow" className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="Legal & Terms"
        eyebrowIcon={FileText}
        title="Terms and Conditions"
        description="Guidelines and medical disclaimers governing the use of Arogya Guard."
      />

      <div className="mt-10 space-y-5">
        {TERMS_SECTIONS.map((sec) => (
          <Card key={sec.title} className="p-6">
            <h2 className="text-lg font-bold text-[#102B4E]">{sec.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{sec.body}</p>
          </Card>
        ))}
      </div>
    </PageContainer>
  );
}
