import { CtaSection } from "@/components/landing/CtaSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { ProblemSolutionSection } from "@/components/landing/ProblemSolutionSection";
import { TeamRolesSection } from "@/components/landing/TeamRolesSection";
import { WorkspaceSection } from "@/components/landing/WorkspaceSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-on-warm-ivory font-body antialiased selection:bg-dusty-teal selection:text-on-dusty-teal">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <ProblemSolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <WorkspaceSection />
        <TeamRolesSection />
        <CtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
