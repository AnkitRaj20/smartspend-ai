import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';
import { Mic, Zap, Brain, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductAIVoice = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20">
        <section className="px-6 max-w-7xl mx-auto text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium mb-6">
            <Mic className="w-4 h-4" /> Feature Spotlight
          </div>
          <h1 className="text-4xl md:text-6xl font-medium tracking-tight text-black mb-6 max-w-4xl mx-auto">
            Log expenses with your voice. Let AI do the rest.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop manually typing every transaction. Simply speak naturally, and our advanced AI engine instantly categorizes, dates, and logs your spending.
          </p>
          <Link to="/signup" className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2">
            Try AI Voice Free <Zap className="w-4 h-4" />
          </Link>
        </section>

        <section className="px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12 mb-20">
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Brain className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Natural Language</h3>
            <p className="text-black/60 leading-relaxed">
              Say "I spent $15 on Starbucks for breakfast" and Finoryx perfectly parses the amount, merchant, and assigns the Food category.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Zap className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Lightning Fast</h3>
            <p className="text-black/60 leading-relaxed">
              Processed instantly. No waiting. Open the app, hold the mic, and your ledger is updated before you put your phone back in your pocket.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Shield className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Privacy First</h3>
            <p className="text-black/60 leading-relaxed">
              Voice data is transcribed securely and never stored. Only the parsed metadata reaches your database, keeping your financial life private.
            </p>
          </div>
        </section>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default ProductAIVoice;
