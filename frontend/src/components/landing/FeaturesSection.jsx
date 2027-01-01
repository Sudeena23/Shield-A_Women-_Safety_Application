import React from 'react';
import { FeatureCard } from '../FeatureCard';

const APP_FEATURES = [
  {
    id: 'feat-1',
    title: 'One-Tap Emergency SOS',
    description: 'Instantly dispatches a distress signal with live GPS location telemetry to your primary guardians.',
    icon: 'ShieldAlert',
    badge: 'Critical SOS',
    link: '/dashboard',
  },
  {
    id: 'feat-2',
    title: 'Fake Call Escaper',
    description: 'Simulates a realistic incoming phone call with ringtone audio to discreetly exit awkward or uncomfortable situations.',
    icon: 'PhoneCall',
    badge: 'Discreet Escape',
    link: '/dashboard',
  },
  {
    id: 'feat-3',
    title: 'Guardian Safety Network',
    description: 'Add and organize trusted emergency contacts who receive instant alerts and location coordinates during emergencies.',
    icon: 'Users',
    badge: 'Guardians',
    link: '/guardians',
  },
  {
    id: 'feat-4',
    title: 'Live GPS Location Sharing',
    description: 'Stream a continuous live tracking link with your trusted guardians whenever you are traveling alone or at night.',
    icon: 'Radio',
    badge: 'Real-Time GPS',
    link: '/live-location',
  },
  {
    id: 'feat-5',
    title: 'Emergency Helplines (100 & 1145)',
    description: 'Direct 1-tap dialing to Nepal Police Emergency (100) and National Women Commission Helpline (1145).',
    icon: 'PhoneCall',
    badge: 'Hotlines',
    link: '/emergency-numbers',
  },
];

export const FeaturesSection = () => {
  return (
    <section id="app-features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
      <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
        <span className="text-xs font-black text-[#814a27] uppercase tracking-widest bg-[#f7f0e6] px-3.5 py-1 rounded-full border border-[#eee0ce]">
          Comprehensive Safety Suite
        </span>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#2d180c] tracking-tight">
          Designed for Instant Protection & Complete Peace of Mind
        </h2>
        <p className="text-[#814a27]/80 text-sm sm:text-base leading-relaxed">
          Every tool on Shield is crafted to give women rapid, reliable, and discreet protection in uncomfortable or emergency situations.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {APP_FEATURES.map((feat) => (
          <FeatureCard key={feat.id} {...feat} />
        ))}
      </div>
    </section>
  );
};
