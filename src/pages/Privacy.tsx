import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20 px-6 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-black mb-8">
          Privacy Policy
        </h1>
        <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed space-y-6">
          <p className="text-lg">
            At Finoryx, your privacy is our highest priority. We believe that financial data belongs exclusively to you.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">1. We Do Not Sell Your Data</h2>
          <p>
            We strictly do not sell, rent, or trade your personal or financial information to third parties, advertisers, or data brokers. Your data is used exclusively to provide you with insights, tracking, and the core features of the Finoryx platform.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">2. You Own Your Financial Data</h2>
          <p>
            You are entering your financial data voluntarily into our system. There is no forced data extraction. You retain full ownership of all data you input, and you can export or delete your entire transaction history at any time with a single click.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">3. What We Collect</h2>
          <p>
            We collect the basic information required to operate your account: your email address for authentication, and the transaction details, categories, and budgets you manually input or sync.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">4. Client-Side Processing</h2>
          <p>
            Much of our intelligence and categorization happens directly on your device. We minimize server roundtrips to ensure your sensitive data is exposed to the internet as little as possible. 
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">5. Your Consent</h2>
          <p>
            By using Finoryx, you consent to our collection and use of your data as outlined in this policy. If we decide to change our privacy policy, we will post those changes on this page.
          </p>
        </div>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default Privacy;
