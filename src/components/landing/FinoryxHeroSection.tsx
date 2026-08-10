import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, TrendingUp } from 'lucide-react';

interface FinoryxHeroSectionProps {
  onStartClick?: () => void;
}

interface FeaturePill {
  name: string;
  style: React.CSSProperties;
}

const FEATURE_CAPABILITIES: FeaturePill[] = [
  {
    name: 'AI Voice Logging',
    style: {
      fontFamily: 'Arial, sans-serif',
      fontWeight: 900,
      letterSpacing: '0.06em',
      fontSize: '13px',
      textTransform: 'uppercase',
    },
  },
  {
    name: 'Predictive Budgets',
    style: {
      fontFamily: 'Georgia, serif',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      fontSize: '15px',
    },
  },
  {
    name: 'Group Bill Splitting',
    style: {
      fontFamily: '"Trebuchet MS", sans-serif',
      fontWeight: 600,
      letterSpacing: '0.01em',
      fontSize: '15px',
      fontStyle: 'italic',
    },
  },
  {
    name: 'Receipt OCR Parser',
    style: {
      fontFamily: '"Courier New", monospace',
      fontWeight: 700,
      letterSpacing: '0.08em',
      fontSize: '13px',
      textTransform: 'uppercase',
    },
  },
  {
    name: 'Recurring Subscriptions',
    style: {
      fontFamily: 'Palatino, "Book Antiqua", serif',
      fontWeight: 500,
      letterSpacing: '-0.01em',
      fontSize: '15px',
    },
  },
  {
    name: 'Multi-Account Ledgers',
    style: {
      fontFamily: 'Impact, "Arial Narrow", sans-serif',
      fontWeight: 400,
      letterSpacing: '0.04em',
      fontSize: '14px',
      textTransform: 'uppercase',
    },
  },
  {
    name: 'SIP & Wealth Tracker',
    style: {
      fontFamily: 'Verdana, sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.03em',
      fontSize: '13px',
    },
  },
  {
    name: '100% Offline-First PWA',
    style: {
      fontFamily: 'Georgia, serif',
      fontWeight: 700,
      letterSpacing: '0.02em',
      fontSize: '14px',
    },
  },
];

export const FinoryxHeroSection: React.FC<FinoryxHeroSectionProps> = ({ onStartClick }) => {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onStartClick) {
      onStartClick();
    } else {
      navigate('/signup');
    }
  };

  return (
    <div id="hero" className="flex-1 px-6 pt-20 pb-6 flex items-end">
      {/* Scoped marquee styles */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-track {
          display: flex;
          width: max-content;
          animation: marquee 24s linear infinite;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Inner card with height: calc(100vh - 96px) */}
      <div
        className="relative w-full rounded-2xl overflow-hidden shadow-sm"
        style={{ height: 'calc(100vh - 96px)' }}
      >
        {/* Background video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="object-cover absolute inset-0 w-full h-full pointer-events-none"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_161253_c72b1869-400f-45ed-ac0c-52f68c2ed5bd.mp4"
        />

        {/* Content overlay */}
        <div className="relative z-10 flex flex-col items-start justify-start h-full p-6 sm:p-10 md:p-12 pt-24 sm:pt-28 md:pt-32">
          {/* Subtle Live Hybrid Status Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-black/5 text-xs text-black font-medium mb-5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-black/80">Autonomous AI Intelligence</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-emerald-700 bg-emerald-50/90 font-semibold px-2 py-0.5 rounded-full border border-emerald-200/60 text-[11px]">
              <TrendingUp className="w-3 h-3" /> +18.4% Net Worth
            </span>
          </div>

          <h1
            className="text-black text-5xl sm:text-6xl md:text-7xl font-medium leading-[1.08] max-w-xl mb-4"
            style={{ letterSpacing: '-0.04em' }}
          >
            Your Money
            <br />
            Intelligent
          </h1>

          <p
            className="text-black/70 text-base md:text-lg max-w-md mb-8 leading-relaxed font-normal"
            style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}
          >
            An automated, AI-powered financial intelligence platform built for effortless expense tracking, predictive budgeting, and real-time wealth optimization.
          </p>

          {/* Pill CTA button with trailing white circle arrow */}
          <div className="flex items-center gap-4 flex-wrap">
            <button
              type="button"
              onClick={handleAction}
              className="group inline-flex items-center gap-3 bg-black text-white text-base md:text-lg font-medium pl-8 pr-2 py-2 rounded-full hover:bg-gray-800 transition-all duration-200 active:scale-95 shadow-md cursor-pointer"
            >
              <span>Start for free</span>
              <span className="bg-white rounded-full p-2 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="w-5 h-5 text-black" />
              </span>
            </button>
          </div>

          {/* Feature Capabilities Marquee Row */}
          <div className="mt-14 sm:mt-16 md:mt-20 w-full max-w-lg overflow-hidden relative">
            <div className="marquee-track">
              {FEATURE_CAPABILITIES.map((item, idx) => (
                <span
                  key={`hero-feature-1-${idx}`}
                  className="mx-6 shrink-0 text-black/60 whitespace-nowrap select-none transition-colors duration-200 hover:text-black flex items-center gap-3"
                  style={item.style}
                >
                  <span>{item.name}</span>
                  <span className="w-1 h-1 rounded-full bg-black/30 shrink-0" />
                </span>
              ))}
              {FEATURE_CAPABILITIES.map((item, idx) => (
                <span
                  key={`hero-feature-2-${idx}`}
                  className="mx-6 shrink-0 text-black/60 whitespace-nowrap select-none transition-colors duration-200 hover:text-black flex items-center gap-3"
                  style={item.style}
                >
                  <span>{item.name}</span>
                  <span className="w-1 h-1 rounded-full bg-black/30 shrink-0" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinoryxHeroSection;
