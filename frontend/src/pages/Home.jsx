import React from 'react';
import { HeroSection } from '../components/landing/HeroSection';
import { StatsSection } from '../components/landing/StatsSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { TrustSection } from '../components/landing/TrustSection';
import { TestimonialsSection } from '../components/landing/TestimonialsSection';
import { FAQSection } from '../components/landing/FAQSection';
import { NewsletterSection } from '../components/landing/NewsletterSection';
export const Home = ({ onTriggerSOS, onOpenFakeCall, currentUser }) => {
  return (
    <div className="space-y-4 pb-16">
      <HeroSection
        onTriggerSOS={onTriggerSOS}
        onOpenFakeCall={onOpenFakeCall}
        currentUser={currentUser}
      />

      <StatsSection />

      <FeaturesSection />

      <HowItWorksSection />

      <TrustSection />

      <TestimonialsSection />

      <FAQSection />

      <NewsletterSection />
    </div>
  );
};

