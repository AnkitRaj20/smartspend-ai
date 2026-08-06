import React, { useState, useEffect } from 'react';
import HaloNavbar from '@/components/halo/HaloNavbar';
import HaloHeroSection from '@/components/halo/HaloHeroSection';
import HaloInfoSection from '@/components/halo/HaloInfoSection';
import HaloBackedBySection from '@/components/halo/HaloBackedBySection';
import HaloUseCasesSection from '@/components/halo/HaloUseCasesSection';
import HaloWalletModal from '@/components/halo/HaloWalletModal';

export const HaloLanding: React.FC = () => {
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('USD Halo Digital Vault');

  // Set document title and meta description for SEO
  useEffect(() => {
    document.title = 'Halo / USD Halo — The Automated Yield Stablecoin';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        'content',
        'USD Halo is an automated, reward-powered digital dollar built for native passive earnings and effortless connection into DeFi.'
      );
    }
  }, []);

  const handleOpenWallet = (title = 'Connect to USD Halo Vault') => {
    setModalTitle(title);
    setIsWalletModalOpen(true);
  };

  return (
    <div className="flex flex-col bg-[#F5F5F5] min-h-screen text-black antialiased selection:bg-black selection:text-white">
      {/* 1. First Section: Navbar (absolute) + Hero Section in h-screen overflow-hidden wrapper */}
      <div className="h-screen flex flex-col overflow-hidden relative">
        <HaloNavbar onOpenWallet={() => handleOpenWallet('Open USD Halo Wallet')} />
        <HaloHeroSection onJoinClick={() => handleOpenWallet('Join USD Halo Protocol')} />
      </div>

      {/* 2. Info Section ("Meet USD Halo.") */}
      <HaloInfoSection onDiscoverClick={() => handleOpenWallet('Discover USD Halo Ecosystem')} />

      {/* 3. Backed By Section (Marquee row) */}
      <HaloBackedBySection />

      {/* 4. Use Cases Section */}
      <HaloUseCasesSection onKnowMoreClick={() => handleOpenWallet('USD Halo Commerce Integration')} />

      {/* Interactive Wallet / Yield Simulator Modal */}
      <HaloWalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        title={modalTitle}
      />
    </div>
  );
};

export default HaloLanding;
