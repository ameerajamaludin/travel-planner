'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const onboardingSteps = [
  {
    image: '/illustrations/onboarding/onboarding-welcome.webp',
    title: 'Welcome to Korea!',
    subtitle: "Let's personalize your travel experience.",
  },
  {
    image: '/illustrations/onboarding/onboarding-ai.webp',
    title: 'Meet Dubu',
    subtitle: 'Your friendly bear co-pilot for winter travel.',
  },
  {
    image: '/illustrations/onboarding/onboarding-trip.webp',
    title: 'Plan Your Adventure',
    subtitle: 'Explore Seoul, Pyeongchang & beyond.',
  },
  {
    image: '/illustrations/onboarding/onboarding-budget.webp',
    title: 'Set Your Budget',
    subtitle: 'Keep funds organized with MYR & KRW math.',
  },
  {
    image: '/illustrations/onboarding/onboarding-ready.webp',
    title: 'Adventure Unlocked',
    subtitle: 'Ready to build your dream itinerary!',
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [formData, setFormData] = React.useState({
    nationality: '',
    ageRange: '',
    gender: '',
    religion: '',
    baseCurrency: 'MYR',
  });

  const currentStep = onboardingSteps[step];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nationality: formData.nationality || null,
          age_range: formData.ageRange || null,
          gender: formData.gender || null,
          religion: formData.religion || null,
          base_currency: formData.baseCurrency,
          onboarding_state: 'completed',
        }),
      });
      if (res.ok) {
        router.push('/trips');
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    router.push('/trips');
  };

  return (
    <div className="max-w-lg mx-auto py-6">
      <Card variant="surface" className="p-6 text-center space-y-4 shadow-xl">
        {/* Step Banner Image */}
        <div className="relative w-full h-56 rounded-2xl overflow-hidden mb-2">
          <Image
            src={currentStep.image}
            alt={currentStep.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        <div>
          <h1 className="text-xl font-bold text-ink">{currentStep.title}</h1>
          <p className="text-xs text-ink/70 mt-1">{currentStep.subtitle}</p>
        </div>

        {/* Step dots */}
        <div className="flex justify-center space-x-2 py-1">
          {onboardingSteps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setStep(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                idx === step ? 'bg-primary w-6' : 'bg-lilac'
              }`}
            />
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-left pt-2">
          <Input
            label="Base Currency"
            value={formData.baseCurrency}
            onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value.toUpperCase() })}
            placeholder="e.g. MYR, USD, SGD"
          />

          <Input
            label="Nationality (Optional)"
            value={formData.nationality}
            onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
            placeholder="e.g. Malaysian"
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Age Range (Optional)"
              value={formData.ageRange}
              onChange={(e) => setFormData({ ...formData, ageRange: e.target.value })}
              placeholder="e.g. 20-25"
            />
            <Input
              label="Dietary / Religion (Optional)"
              value={formData.religion}
              onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
              placeholder="e.g. Halal preference"
            />
          </div>

          <div className="flex space-x-3 pt-3">
            <Button type="button" variant="outline" onClick={handleSkip} className="flex-1">
              Skip for now
            </Button>
            <Button type="submit" isLoading={loading} className="flex-1">
              Save Profile
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

