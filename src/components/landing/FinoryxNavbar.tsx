import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FinoryxLogo from './FinoryxLogo';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface FinoryxNavbarProps {
  onOpenDemo?: () => void;
}

export const FinoryxNavbar: React.FC<FinoryxNavbarProps> = ({ onOpenDemo }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'About', href: '/#ai-intelligence' },
    { label: 'Group Splits', href: '/#groups' },
    { label: 'Smart Ledger', href: '/#features' },
    { label: 'Security', href: '/security' },
  ];

  return (
    <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-5">
      <div className="max-w-[88rem] mx-auto flex items-center justify-between">
        {/* Left: Brand Logo & Title */}
        <Link to="/" className="flex items-center gap-2.5 group transition-opacity duration-200 hover:opacity-80">
          <FinoryxLogo className="w-7 h-7 text-black transition-transform duration-300 group-hover:scale-105" />
          <span className="text-2xl font-medium tracking-tight text-black">Finoryx</span>
        </Link>

        {/* Center: Desktop Navigation */}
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

        {/* Right: Actions */}
        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-block text-base text-gray-700 hover:text-black font-medium transition-colors duration-200"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="bg-black text-white text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 active:scale-95 shadow-sm inline-flex items-center justify-center"
              >
                Start Free
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="bg-black text-white text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 active:scale-95 shadow-sm"
            >
              Go to Dashboard
            </button>
          )}

          {/* Mobile menu hamburger toggle */}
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

      {/* Mobile Drawer Dropdown */}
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
            <div className="pt-4 border-t border-black/10 flex flex-col gap-3">
              {!user ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2 text-base font-medium text-gray-800 hover:text-black"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-3 bg-black text-white rounded-full font-medium"
                  >
                    Start Free
                  </Link>
                </>
              ) : (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-3 bg-black text-white rounded-full font-medium"
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default FinoryxNavbar;
