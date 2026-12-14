import {
  ConditionsSection,
  CtaSection,
  FeaturesSection,
  HeroSection,
  HowItWorksSection,
  ResourcesSection,
  TrustSection,
} from "../components/home";

/**
 * Arogya Guard Landing Homepage.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustSection />
      <FeaturesSection />
      <HowItWorksSection />
      <ConditionsSection />
      <ResourcesSection />
      <CtaSection />
    </>
  );
}
