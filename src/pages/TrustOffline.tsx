import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';
import { WifiOff, DatabaseZap, HardDrive, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';

const TrustOffline = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20">
        <section className="px-6 max-w-7xl mx-auto text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium mb-6">
            <WifiOff className="w-4 h-4" /> 100% Offline-First Storage
          </div>
          <h1 className="text-4xl md:text-6xl font-medium tracking-tight text-black mb-6 max-w-4xl mx-auto">
            Your finances work, even when the internet doesn't.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Finoryx is built on a progressive offline-first architecture. This means your data lives locally on your device first, providing absolute privacy and unmatched speed, syncing to the cloud only when a connection is available.
          </p>
          <Link to="/signup" className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2">
            Try Offline Mode <WifiOff className="w-4 h-4" />
          </Link>
        </section>

        <section className="px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12 mb-20">
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <HardDrive className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Local Database</h3>
            <p className="text-black/60 leading-relaxed">
              We utilize advanced browser storage APIs (like IndexedDB) to keep a secure, encrypted copy of your ledger right on your phone or computer.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Smartphone className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Log Anywhere</h3>
            <p className="text-black/60 leading-relaxed">
              On a subway? In a dead zone? You can still add expenses. Finoryx queues your changes securely and syncs them automatically in the background later.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <DatabaseZap className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Seamless Sync</h3>
            <p className="text-black/60 leading-relaxed">
              Conflict resolution algorithms ensure that if you make changes on your phone offline, and your laptop online, your data merges perfectly without duplication.
            </p>
          </div>
        </section>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default TrustOffline;
