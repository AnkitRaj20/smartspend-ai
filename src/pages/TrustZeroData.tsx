import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';
import { ShieldCheck, Handshake, Lock, FileX2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const TrustZeroData = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20">
        <section className="px-6 max-w-7xl mx-auto text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium mb-6">
            <ShieldCheck className="w-4 h-4" /> Zero Data Selling
          </div>
          <h1 className="text-4xl md:text-6xl font-medium tracking-tight text-black mb-6 max-w-4xl mx-auto">
            Your data is yours. We never sell it.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            In an era where every financial app monetizes your transaction history, Finoryx stands apart. Our business model is based entirely on premium subscriptions—never on selling your financial life to third parties.
          </p>
          <Link to="/signup" className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2">
            Join the Secure Platform <ShieldCheck className="w-4 h-4" />
          </Link>
        </section>

        <section className="px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12 mb-20">
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <FileX2 className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">No Brokers</h3>
            <p className="text-black/60 leading-relaxed">
              We have zero partnerships with data brokers or advertising networks. Your spending habits never leave our encrypted ecosystem.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Handshake className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Aligned Incentives</h3>
            <p className="text-black/60 leading-relaxed">
              We make money when you find our AI tools valuable enough to subscribe. We are heavily incentivized to build a great product, not an ad engine.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Lock className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Complete Privacy</h3>
            <p className="text-black/60 leading-relaxed">
              Your name, email, and transaction meta-data are strictly isolated. Even our own engineers cannot view your unencrypted data.
            </p>
          </div>
        </section>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default TrustZeroData;
