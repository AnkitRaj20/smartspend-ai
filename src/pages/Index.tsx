import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import FinoryxNavbar from '@/components/landing/FinoryxNavbar';
import FinoryxHeroSection from '@/components/landing/FinoryxHeroSection';
import FinoryxInfoSection from '@/components/landing/FinoryxInfoSection';
import FinoryxTrustSection from '@/components/landing/FinoryxTrustSection';
import FinoryxUseModesSection from '@/components/landing/FinoryxUseModesSection';
import FinoryxFeaturesGridSection from '@/components/landing/FinoryxFeaturesGridSection';
import FinoryxPricingSection from '@/components/landing/FinoryxPricingSection';
import FinoryxCTASection from '@/components/landing/FinoryxCTASection';
import FinoryxFooter from '@/components/landing/FinoryxFooter';
import FinoryxInteractiveModal from '@/components/landing/FinoryxInteractiveModal';

const Index: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [initialDemoFeature, setInitialDemoFeature] = useState('voice');

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    document.title = 'Finoryx — The Autonomous AI Financial Intelligence OS';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        'content',
        'Finoryx is an AI-powered financial intelligence platform for automated expense tracking, predictive budgeting, multi-bank syncing, and effortless group splits.'
      );
    }
  }, []);

  const handleOpenDemo = (feature = 'voice') => {
    setInitialDemoFeature(feature);
    setIsDemoModalOpen(true);
  };

  return (
    <div className="flex flex-col bg-[#F5F5F5] min-h-screen text-black antialiased selection:bg-black selection:text-white">
      {/* 1. First Section: Navbar (absolute) + Hero Section in h-screen overflow-hidden wrapper */}
      <div className="h-screen flex flex-col overflow-hidden relative">
        <FinoryxNavbar onOpenDemo={() => handleOpenDemo('voice')} />
        <FinoryxHeroSection onStartClick={() => navigate('/signup')} />
      </div>

      {/* 2. Info Section ("Meet Finoryx AI.") */}
      <FinoryxInfoSection onDiscoverClick={() => handleOpenDemo('voice')} />

      {/* 3. Trust & Security Marquee Section */}
      <FinoryxTrustSection />

      {/* 4. Use Cases Section ("Use modes" & Video preview) */}
      <FinoryxUseModesSection onExploreMode={(mode) => handleOpenDemo(mode)} />

      {/* 5. Complete Capability Grid (All Finoryx Features) */}
      <FinoryxFeaturesGridSection />

      {/* 6. Pricing Plans */}
      {/* <FinoryxPricingSection /> */}

      {/* 7. Bottom CTA */}
      <FinoryxCTASection />

      {/* 8. Footer */}
      <FinoryxFooter />

      {/* Interactive Modal */}
      <FinoryxInteractiveModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        initialFeature={initialDemoFeature}
      />
    </div>
  );
};

export default Index;

