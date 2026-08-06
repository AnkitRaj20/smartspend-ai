import React from 'react';
import { ArrowRight, Users, Repeat, Sparkles } from 'lucide-react';

interface FinoryxInfoSectionProps {
  onDiscoverClick?: () => void;
}

export const FinoryxInfoSection: React.FC<FinoryxInfoSectionProps> = ({ onDiscoverClick }) => {
  return (
    <section id="ai-intelligence" className="bg-[#F5F5F5] px-6 py-24">
      <div className="max-w-[88rem] mx-auto">
        {/* Row 1: 2-column header layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16 items-start">
          {/* Left Column: Heading + CTA */}
          <div>
            <h2
              className="text-black text-4xl sm:text-5xl font-medium leading-tight mb-8"
              style={{ letterSpacing: '-0.03em' }}
            >
              Meet Finoryx AI.
            </h2>

            {/* Black pill "Discover features" button with white arrow circle */}
            <button
              type="button"
              onClick={onDiscoverClick}
              className="group inline-flex items-center gap-3 bg-black text-white text-base font-medium pl-7 pr-2 py-2 rounded-full hover:bg-gray-800 transition-all duration-200 active:scale-95 shadow-sm cursor-pointer"
            >
              <span>Discover features</span>
              <span className="bg-white rounded-full p-2 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="w-4 h-4 text-black" />
              </span>
            </button>
          </div>

          {/* Right Column: Statement */}
          <div>
            <p className="text-black/70 text-2xl sm:text-3xl md:text-3xl leading-relaxed font-normal">
              Finoryx is a smart personal finance engine that turns your everyday spending, voice memos, and shared group bills into structured financial clarity.
            </p>
          </div>
        </div>

        {/* Row 2: 4-column card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Spans 2 cols on lg with aesthetic background image */}
          <div
            className="sm:col-span-2 lg:col-span-2 rounded-2xl overflow-hidden p-7 min-h-80 flex flex-col justify-between relative shadow-sm transition-transform duration-300 hover:-translate-y-1 group"
            style={{
              backgroundImage: `url('https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260423_164207_f243351d-ed59-48ec-83a0-a5e996bdbe3c.png&w=1280&q=85')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Soft gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/20 pointer-events-none" />

            <div className="relative z-10 flex items-start justify-between">
              <h3
                className="text-black text-2xl sm:text-3xl font-medium leading-snug"
                style={{ letterSpacing: '-0.02em' }}
              >
                Speed that saves time.
              </h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-emerald-800 text-xs font-semibold shadow-sm border border-black/5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Voice & 1-Tap Logging</span>
              </span>
            </div>

            <div className="relative z-10">
              <p className="text-black/80 text-base max-w-sm leading-relaxed font-normal">
                Log expenses in seconds. AI voice parsing extracts amounts, categories, and tags from queries like <span className="font-medium text-black">"₹800 dinner split with Rohan"</span>.
              </p>
            </div>
          </div>

          {/* Card 2: Solid #2B2644 (Group Splits) */}
          <div
            className="col-span-1 rounded-2xl p-7 min-h-80 flex flex-col justify-between shadow-sm transition-transform duration-300 hover:-translate-y-1 relative"
            style={{ backgroundColor: '#2B2644' }}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300 bg-emerald-950/70 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  <Users className="w-3 h-3 text-emerald-400" /> Shared Ledgers
                </span>
              </div>
              <h3
                className="text-white text-2xl font-medium leading-snug whitespace-pre-line"
                style={{ letterSpacing: '-0.02em' }}
              >
                Splitwise-style{'\n'}group splits.
              </h3>
            </div>

            <div>
              <p className="text-white/60 text-base leading-relaxed font-normal">
                Create shared trip ledgers, split apartment rent with flatmates, track who owes whom, and settle up easily.
              </p>
            </div>
          </div>

          {/* Card 3: Solid #2B2644 (Recurring & Budgets) */}
          <div
            className="col-span-1 rounded-2xl p-7 min-h-80 flex flex-col justify-between shadow-sm transition-transform duration-300 hover:-translate-y-1 relative"
            style={{ backgroundColor: '#2B2644' }}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300 bg-emerald-950/70 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  <Repeat className="w-3 h-3 text-emerald-400" /> Zero Bill Surprises
                </span>
              </div>
              <h3
                className="text-white text-2xl font-medium leading-snug whitespace-pre-line"
                style={{ letterSpacing: '-0.02em' }}
              >
                Recurring bills &{'\n'}smart budgets.
              </h3>
            </div>

            <div>
              <p className="text-white/60 text-base leading-relaxed font-normal">
                Auto-track subscriptions like Netflix & gym, forecast upcoming renewals, and set category budget progress bars.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinoryxInfoSection;
