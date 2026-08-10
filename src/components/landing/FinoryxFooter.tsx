import React from 'react';
import { Link } from 'react-router-dom';
import FinoryxLogo from './FinoryxLogo';

export const FinoryxFooter: React.FC = () => {
  return (
    <footer className="bg-[#F5F5F5] px-6 py-16 border-t border-black/10">
      <div className="max-w-[88rem] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-16">
          {/* Brand Info */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <FinoryxLogo className="w-7 h-7 text-black" />
              <span className="text-2xl font-medium tracking-tight text-black">Finoryx</span>
            </Link>
            <p className="text-black/60 text-sm max-w-sm leading-relaxed mb-6 font-normal">
              The autonomous AI financial intelligence platform built for modern spending, multi-account tracking, and effortless group splitting.
            </p>
            <div className="flex items-center gap-2 text-xs text-black/50">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational • Offline-First Active</span>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-black/40 mb-4">
              Product
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/product/ai-voice" className="text-black/70 hover:text-black transition-colors">
                  AI Voice Expense
                </Link>
              </li>
              <li>
                <Link to="/product/predictive-budgets" className="text-black/70 hover:text-black transition-colors">
                  Predictive Budgets
                </Link>
              </li>
              <li>
                <Link to="/product/group-engine" className="text-black/70 hover:text-black transition-colors">
                  Group Splitwise Engine
                </Link>
              </li>
              <li>
                <Link to="/product/recurring" className="text-black/70 hover:text-black transition-colors">
                  Recurring Subscriptions
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Access */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-black/40 mb-4">
              Platform
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/pricing" className="text-black/70 hover:text-black transition-colors">
                  Pricing Plans
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-black/70 hover:text-black transition-colors">
                  Web App Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="text-black/70 hover:text-black transition-colors">
                  Create Free Account
                </Link>
              </li>
              <li>
                <a href="#security" className="text-black/70 hover:text-black transition-colors">
                  Security Standards
                </a>
              </li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-black/40 mb-4">
              Privacy & Trust
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/trust/zero-data" className="text-black/60 hover:text-black transition-colors">
                  Zero Data Selling
                </Link>
              </li>
              <li>
                <Link to="/trust/client-side" className="text-black/60 hover:text-black transition-colors">
                  Client-Side Privacy
                </Link>
              </li>
              <li>
                <Link to="/trust/offline" className="text-black/60 hover:text-black transition-colors">
                  100% Offline-First Storage
                </Link>
              </li>
              <li>
                <Link to="/trust/export" className="text-black/60 hover:text-black transition-colors">
                  One-Click CSV Data Export
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-black/50">
          <p>© {new Date().getFullYear()} Finoryx AI Technologies Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-black transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-black transition-colors">
              Terms of Service
            </Link>
            <Link to="/security" className="hover:text-black transition-colors">
              Security
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FinoryxFooter;
