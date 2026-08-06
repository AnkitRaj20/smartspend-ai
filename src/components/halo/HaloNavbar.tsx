import React, { useState } from 'react';
import LogoIcon from './LogoIcon';
import { Menu, X } from 'lucide-react';

interface HaloNavbarProps {
  onOpenWallet?: () => void;
}

export const HaloNavbar: React.FC<HaloNavbarProps> = ({ onOpenWallet }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Network', href: '#network' },
    { label: 'Ecosystem', href: '#ecosystem' },
    { label: 'Rewards', href: '#rewards' },
    { label: 'Help', href: '#help' },
    { label: 'News', href: '#news' },
  ];

  return (
    <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-5">
      <div className="max-w-[88rem] mx-auto flex items-center justify-between">
        {/* Left: Logo + Brand Name */}
        <a href="#hero" className="flex items-center gap-2.5 group transition-opacity duration-200 hover:opacity-80">
          <LogoIcon className="w-7 h-7 text-black transition-transform duration-300 group-hover:scale-105" />
          <span className="text-2xl font-medium tracking-tight text-black">Halo</span>
        </a>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-base text-gray-700 hover:text-black font-medium transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right: CTA Pill Button & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenWallet}
            className="bg-black text-white text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 active:scale-95 shadow-sm"
          >
            Open Wallet
          </button>

          {/* Mobile hamburger toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full text-black hover:bg-black/5 transition-colors focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 mx-auto max-w-[88rem] bg-white/95 backdrop-blur-xl rounded-2xl border border-black/10 p-6 shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-lg text-gray-800 hover:text-black font-medium py-1.5 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default HaloNavbar;
