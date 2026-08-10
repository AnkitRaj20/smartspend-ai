import React from 'react';
import { ArrowRight } from 'lucide-react';

interface HaloUseCasesSectionProps {
  onKnowMoreClick?: () => void;
}

export const HaloUseCasesSection: React.FC<HaloUseCasesSectionProps> = ({ onKnowMoreClick }) => {
  return (
    <section id="rewards" className="bg-[#F5F5F5] px-6 py-24">
      <div className="max-w-[88rem] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-start">
        {/* Left Column: Eyebrow + Heading + Paragraph */}
        <div className="md:pr-12 md:pt-2">
          <p className="text-black/60 text-sm mb-2 font-medium tracking-wide">
            USD Halo in Practice
          </p>
          <h2
            className="text-5xl md:text-6xl font-medium leading-none mb-6 text-black"
            style={{ letterSpacing: '-0.04em' }}
          >
            Use modes
          </h2>
          <p className="text-black/60 text-base leading-relaxed max-w-sm font-normal">
            USD Halo powers a wide range of modes for builders, companies and treasuries wanting safe and rewarding stablecoin integrations plus more
          </p>
        </div>

        {/* Right Column: Large card with background video */}
        <div className="relative rounded-3xl overflow-hidden min-h-[560px] sm:min-h-[640px] md:min-h-[720px] shadow-sm flex flex-col justify-start">
          {/* Background Video */}
          <video
            autoPlay
            muted
            loop
            playsInline
            className="object-cover absolute inset-0 w-full h-full pointer-events-none"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_183428_ab5e672a-f608-4dcb-b319-f3e040f02e2d.mp4"
          />

          {/* Subtle gradient overlay to enhance legibility */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-black/10 pointer-events-none" />

          {/* Overlay Content */}
          <div className="relative z-10 p-8 sm:p-10 md:p-12 flex flex-col items-start">
            <h3
              className="text-4xl md:text-5xl font-medium leading-tight mb-5 text-black"
              style={{ letterSpacing: '-0.03em' }}
            >
              Commerce
            </h3>

            <p className="text-black/70 text-base max-w-md mb-8 leading-relaxed font-normal">
              Lift customer retention by offering USD Halo, a trusted dollar-backed stablecoin with strong yields, letting your patrons earn with zero effort on your platform.
            </p>

            {/* Inline-flex link "Know more" with leading circular icon */}
            <button
              type="button"
              onClick={onKnowMoreClick}
              className="group inline-flex items-center gap-3 text-black font-medium text-base hover:opacity-80 transition-all cursor-pointer focus:outline-none"
            >
              <span className="w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center group-hover:bg-white shadow-sm transition-all duration-200">
                <ArrowRight className="w-4 h-4 text-black transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
              <span>Know more</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HaloUseCasesSection;
