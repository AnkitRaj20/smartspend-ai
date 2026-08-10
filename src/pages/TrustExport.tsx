import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';
import { FileDown, TableProperties, DownloadCloud, Unlock } from 'lucide-react';
import { Link } from 'react-router-dom';

const TrustExport = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20">
        <section className="px-6 max-w-7xl mx-auto text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium mb-6">
            <FileDown className="w-4 h-4" /> One-Click CSV Export
          </div>
          <h1 className="text-4xl md:text-6xl font-medium tracking-tight text-black mb-6 max-w-4xl mx-auto">
            Your data isn't trapped here. Take it anytime.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            We hate platforms that hold your financial history hostage. With Finoryx, you are never locked in. Export every single transaction, category, and receipt to a universal format with one click.
          </p>
          <Link to="/signup" className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors inline-flex items-center gap-2">
            Try Finoryx Free <Unlock className="w-4 h-4" />
          </Link>
        </section>

        <section className="px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12 mb-20">
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <TableProperties className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Universal CSV Format</h3>
            <p className="text-black/60 leading-relaxed">
              Downloads instantly in a clean, standard comma-separated values (.csv) format that opens perfectly in Excel, Google Sheets, or Apple Numbers.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <DownloadCloud className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">Full Data Dump</h3>
            <p className="text-black/60 leading-relaxed">
              We don't limit exports. Download your entire lifetime history of transactions, or filter by specific date ranges and accounts before exporting.
            </p>
          </div>
          <div className="p-8 rounded-3xl bg-gray-50 border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-black/5 flex items-center justify-center mb-6 shadow-sm">
              <Unlock className="w-6 h-6 text-black" />
            </div>
            <h3 className="text-xl font-medium mb-3 text-black">No Vendor Lock-in</h3>
            <p className="text-black/60 leading-relaxed">
              If you decide Finoryx isn't for you, exporting your data and moving to another platform takes seconds. Your data is truly yours.
            </p>
          </div>
        </section>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default TrustExport;
