import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';

const Terms = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20 px-6 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-black mb-8">
          Terms of Service
        </h1>
        <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed space-y-6">
          <p className="text-lg">
            Welcome to Finoryx. By using our application, you agree to these terms. Please read them carefully.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing and using Finoryx, you accept and agree to be bound by the terms and provision of this agreement.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">2. Voluntary Data Entry</h2>
          <p>
            Our service allows you to track and manage your finances. You are entering your financial data into our system entirely of your own volition. There is no forceful data collection, hidden scraping, or mandatory linking of external accounts required to use the basic features of our app.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">3. Not Financial Advice</h2>
          <p>
            Finoryx provides AI-driven financial insights and expense tracking tools. However, these tools are for informational and organizational purposes only. We are not registered financial advisors, and nothing on the platform should be construed as professional financial, investment, or legal advice.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">4. User Responsibilities</h2>
          <p>
            You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer or device. You agree to accept responsibility for all activities that occur under your account.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">5. Limitation of Liability</h2>
          <p>
            In no event shall Finoryx, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
          </p>
        </div>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default Terms;
