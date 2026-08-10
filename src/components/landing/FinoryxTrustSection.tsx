import React from 'react';

interface TrustBadge {
  name: string;
  style: React.CSSProperties;
}

const TRUST_BADGES: TrustBadge[] = [
  {
    name: 'ZERO DATA SELLING',
    style: {
      fontFamily: 'Impact, "Arial Narrow", sans-serif',
      fontWeight: 700,
      letterSpacing: '0.05em',
      fontSize: '17px',
    },
  },
  {
    name: 'CLIENT-SIDE PRIVACY',
    style: {
      fontFamily: '"Times New Roman", Times, serif',
      fontWeight: 400,
      letterSpacing: '0.04em',
      fontSize: '15px',
    },
  },
  {
    name: '100% OFFLINE-FIRST PWA',
    style: {
      fontFamily: '"Arial Black", Arial, sans-serif',
      fontWeight: 900,
      letterSpacing: '0.06em',
      fontSize: '14px',
    },
  },
  {
    name: 'LOCAL DEVICE STORAGE',
    style: {
      fontFamily: '"Courier New", monospace',
      fontWeight: 700,
      letterSpacing: '0.14em',
      fontSize: '14px',
    },
  },
  {
    name: 'NO ADS OR TRACKERS',
    style: {
      fontFamily: 'Verdana, sans-serif',
      fontWeight: 700,
      letterSpacing: '0.06em',
      fontSize: '13px',
      textTransform: 'uppercase',
    },
  },
  {
    name: 'One-Click Data Export',
    style: {
      fontFamily: 'Georgia, serif',
      fontWeight: 600,
      letterSpacing: '-0.02em',
      fontSize: '16px',
    },
  },
  {
    name: 'Row-Level Security',
    style: {
      fontFamily: 'Palatino, "Book Antiqua", serif',
      fontWeight: 500,
      letterSpacing: '0.02em',
      fontSize: '15px',
    },
  },
  {
    name: 'BIOMETRIC LOCK SUPPORT',
    style: {
      fontFamily: 'Helvetica, Arial, sans-serif',
      fontWeight: 700,
      letterSpacing: '0.04em',
      fontSize: '14px',
    },
  },
];

export const FinoryxTrustSection: React.FC = () => {
  return (
    <section id="security" className="bg-[#F5F5F5] px-6 py-12 md:py-16 border-y border-black/5">
      {/* Scoped marquee styles */}
      <style>{`
        @keyframes trust-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .trust-track {
          display: flex;
          width: max-content;
          animation: trust-marquee 30s linear infinite;
        }
        .trust-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-[88rem] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 items-center">
        {/* Left Column (1/4): Privacy & Security Intro */}
        <div className="md:col-span-1">
          <p className="text-black/70 text-base leading-relaxed whitespace-pre-line font-normal">
            Engineered for privacy-first security{'\n'}and complete data ownership.
          </p>
        </div>

        {/* Right Column (3/4): Infinite Security Badges Marquee */}
        <div className="md:col-span-3 overflow-hidden relative">
          <div className="trust-track">
            {TRUST_BADGES.map((badge, idx) => (
              <span
                key={`trust-1-${idx}`}
                className="mx-10 shrink-0 text-black/50 whitespace-nowrap select-none transition-colors duration-200 hover:text-black"
                style={badge.style}
              >
                {badge.name}
              </span>
            ))}
            {TRUST_BADGES.map((badge, idx) => (
              <span
                key={`trust-2-${idx}`}
                className="mx-10 shrink-0 text-black/50 whitespace-nowrap select-none transition-colors duration-200 hover:text-black"
                style={badge.style}
              >
                {badge.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinoryxTrustSection;
