import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';
import { Repeat, BellRing, Calendar, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductRecurring = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20">
        <section className="px-6 max-w-7xl mx-auto text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium mb-6">
            <Repeat className="w-4 h-4" /> Subscription Tracking
          </div>
          <h1 className="text-4xl md:text-6xl font-medium tracking-tight text-black mb-6 max-w-4xl mx-auto">
            Never pay for a forgotten subscription again.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Manage all your SaaS, streaming, and recurring bills in one place. Finoryx tracks exactly when they hit and alerts you before you get charged.
          </p>
          <Link to="/signup" className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2">
            Track Subscriptions <Repeat className="w-4 h-4" />
          </Link>
        </section>

        <section className="px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12 mb-20">
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Calendar className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Unified Calendar</h3>
            <p className="text-black/60 leading-relaxed">
              See exactly which days of the month are your highest-spend days based on when your recurring subscriptions are due.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <BellRing className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Pre-Charge Alerts</h3>
            <p className="text-black/60 leading-relaxed">
              Get an email or push notification 3 days before a major subscription renews, giving you time to cancel if needed.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <ShieldAlert className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Ghost Subscriptions</h3>
            <p className="text-black/60 leading-relaxed">
              Our AI detects recurring charges you might not have manually entered, helping you spot forgotten or unauthorized recurring fees.
            </p>
          </div>
        </section>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default ProductRecurring;
