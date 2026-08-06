import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';

export const FinoryxCTASection: React.FC = () => {
  return (
    <section className="bg-[#F5F5F5] px-6 py-20">
      <div className="max-w-[88rem] mx-auto">
        <div
          className="rounded-3xl p-10 sm:p-14 md:p-16 relative overflow-hidden shadow-xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-10"
          style={{ backgroundColor: '#2B2644' }}
        >
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />

          {/* Left Text */}
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-medium text-white/90 mb-6 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Zero setup friction • Free forever tier</span>
            </div>

            <h2
              className="text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.1] mb-6 text-white"
              style={{ letterSpacing: '-0.04em' }}
            >
              Ready to automate
              <br />
              your financial life?
            </h2>

            <p className="text-white/70 text-base md:text-lg leading-relaxed max-w-lg font-normal mb-6">
              Join thousands of creators, professionals, and households who master their money with Finoryx AI.
            </p>

            <div className="flex flex-wrap items-center gap-6 text-xs text-white/60">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Bank-grade encryption</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-400" />
                <span>Instant 30s onboarding</span>
              </div>
            </div>
          </div>

          {/* Right Action */}
          <div className="relative z-10 w-full md:w-auto">
            <Link
              to="/signup"
              className="group inline-flex items-center justify-between gap-4 bg-white text-black text-base md:text-lg font-medium pl-8 pr-2.5 py-2.5 rounded-full hover:bg-gray-100 transition-all duration-200 shadow-lg active:scale-95 w-full md:w-auto"
            >
              <span>Get started free</span>
              <span className="bg-black text-white rounded-full p-2.5 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="w-5 h-5 text-white" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinoryxCTASection;
