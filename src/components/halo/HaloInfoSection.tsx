import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HaloInfoSectionProps {
  onDiscoverClick?: () => void;
}

export const HaloInfoSection: React.FC<HaloInfoSectionProps> = ({ onDiscoverClick }) => {
  return (
    <section id="ecosystem" className="bg-[#F5F5F5] px-6 py-24">
      <div className="max-w-[88rem] mx-auto">
        {/* Row 1: 2-column header layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16 items-start">
          {/* Left Column: Heading + CTA */}
          <div>
            <h2
              className="text-black text-4xl sm:text-5xl font-medium leading-tight mb-8"
              style={{ letterSpacing: '-0.03em' }}
            >
              Meet USD Halo.
            </h2>

            {/* Black pill "Discover it" button with white arrow circle */}
            <button
              type="button"
              onClick={onDiscoverClick}
              className="group inline-flex items-center gap-3 bg-black text-white text-base font-medium pl-7 pr-2 py-2 rounded-full hover:bg-gray-800 transition-all duration-200 active:scale-95 shadow-sm"
            >
              <span>Discover it</span>
              <span className="bg-white rounded-full p-2 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="w-4 h-4 text-black" />
              </span>
            </button>
          </div>

          {/* Right Column: Statement */}
          <div>
            <p className="text-black/70 text-2xl sm:text-3xl md:text-3xl leading-relaxed font-normal">
              USD Halo is a reward-earning dollar coin that lets your savings grow while remaining tied to the U.S. dollar.
            </p>
          </div>
        </div>

        {/* Row 2: 4-column card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Spans 2 cols on lg with floral background image */}
          <div
            className="sm:col-span-2 lg:col-span-2 rounded-2xl overflow-hidden p-7 min-h-80 flex flex-col justify-between relative shadow-sm transition-transform duration-300 hover:-translate-y-1"
            style={{
              backgroundImage: `url('https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260423_164207_f243351d-ed59-48ec-83a0-a5e996bdbe3c.png&w=1280&q=85')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {/* Soft gradient overlay to ensure text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white/20 pointer-events-none" />

            <div className="relative z-10">
              <h3
                className="text-black text-2xl sm:text-3xl font-medium leading-snug"
                style={{ letterSpacing: '-0.02em' }}
              >
                Savings that bloom
              </h3>
            </div>

            <div className="relative z-10">
              <p className="text-black/80 text-base max-w-xs leading-relaxed font-normal">
                Gain steady returns as your dollar tokens are routed into top-performing DeFi strategies.
              </p>
            </div>
          </div>

          {/* Card 2: Solid #2B2644 */}
          <div
            className="col-span-1 rounded-2xl p-7 min-h-80 flex flex-col justify-between shadow-sm transition-transform duration-300 hover:-translate-y-1"
            style={{ backgroundColor: '#2B2644' }}
          >
            <div>
              <h3
                className="text-white text-2xl font-medium leading-snug whitespace-pre-line"
                style={{ letterSpacing: '-0.02em' }}
              >
                Always fluid,{'\n'}always pegged.
              </h3>
            </div>

            <div>
              <p className="text-white/60 text-base leading-relaxed font-normal">
                Keep fully dollar-anchored with on-demand access to funds — no lockups or waits.
              </p>
            </div>
          </div>

          {/* Card 3: Solid #2B2644 */}
          <div
            className="col-span-1 rounded-2xl p-7 min-h-80 flex flex-col justify-between shadow-sm transition-transform duration-300 hover:-translate-y-1"
            style={{ backgroundColor: '#2B2644' }}
          >
            <div>
              <h3
                className="text-white text-2xl font-medium leading-snug whitespace-pre-line"
                style={{ letterSpacing: '-0.02em' }}
              >
                Fully{'\n'}automated
              </h3>
            </div>

            <div>
              <p className="text-white/60 text-base leading-relaxed font-normal">
                Skip the task of tuning positions yourself. USD Halo runs in the background for you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HaloInfoSection;
