import React from 'react';
import { FinoryxNavbar } from '@/components/landing/FinoryxNavbar';
import FinoryxFooter from '@/components/landing/FinoryxFooter';

const Security = () => {
  return (
    <div className="min-h-screen bg-white selection:bg-emerald-200">
      <FinoryxNavbar />
      <main className="pt-32 pb-20 px-6 max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-black mb-8">
          Security Standards
        </h1>
        <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed space-y-6">
          <p className="text-lg">
            We treat your financial data with the utmost care. Finoryx employs modern, industry-standard security practices to ensure your information is safe.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">1. Enterprise-Grade Encryption</h2>
          <p>
            All data transmitted between your device and our servers is protected using TLS/SSL encryption. Any sensitive data stored in our databases is encrypted at rest using industry-standard AES-256 encryption.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">2. Secure Authentication</h2>
          <p>
            Your account is secured using modern cryptographic hashing algorithms for passwords. We utilize secure, HTTP-only, SameSite cookies to protect your active sessions against Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF) attacks.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">3. Local AI Processing</h2>
          <p>
            Whenever possible, complex calculations and categorizations are processed locally on your device. This minimizes the footprint of your data on our servers and vastly reduces the risk of mass data breaches. 
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">4. Application Security</h2>
          <p>
            Our web platform incorporates robust rate-limiting to prevent brute-force attacks and is protected by security headers (like Content Security Policy) to mitigate injection attacks. We continuously monitor our infrastructure for vulnerabilities.
          </p>

          <h2 className="text-2xl font-medium text-black mt-10 mb-4">5. Total Data Control</h2>
          <p>
            Because you enter your data directly, you maintain absolute control over what is stored in Finoryx. You can securely export your data or permanently delete your account—and all associated records—instantly, without having to contact support.
          </p>
        </div>
      </main>
      <FinoryxFooter />
    </div>
  );
};

export default Security;
