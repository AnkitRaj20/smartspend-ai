import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Mic, CheckCircle2, ArrowRight, Sparkles, Users, Target, Repeat, ShieldCheck } from 'lucide-react';
import FinoryxLogo from './FinoryxLogo';

interface FinoryxInteractiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFeature?: string;
}

export const FinoryxInteractiveModal: React.FC<FinoryxInteractiveModalProps> = ({
  isOpen,
  onClose,
  initialFeature = 'voice',
}) => {
  const [activeTab, setActiveTab] = useState(initialFeature);
  const [voiceQuery, setVoiceQuery] = useState('₹850 Starbucks coffee with Sarah from HDFC');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedResult, setSimulatedResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleSimulateVoice = () => {
    setIsSimulating(true);
    setSimulatedResult(null);
    setTimeout(() => {
      setIsSimulating(false);
      setSimulatedResult({
        amount: '₹850.00',
        category: 'Food & Dining',
        account: 'HDFC Bank (Primary)',
        notes: 'Coffee with Sarah',
        confidence: '99.4%',
        suggestedBudgetImpact: 'Safe (4.2% of Dining monthly budget)',
      });
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl bg-[#FDFDFD] rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/10 overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-black/60 hover:text-black hover:bg-black/5 transition-colors focus:outline-none"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center text-white">
            <FinoryxLogo className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-medium text-black tracking-tight">Finoryx Interactive Engine</h3>
            <p className="text-xs text-black/60">Live feature simulation & capability preview</p>
          </div>
        </div>

        {/* Feature Selector Tabs */}
        <div className="flex gap-2 p-1 bg-black/5 rounded-2xl mb-6 overflow-x-auto">
          {[
            { id: 'voice', label: 'Voice AI Parser', icon: Mic },
            { id: 'groups', label: 'Group Debt Minimizer', icon: Users },
            { id: 'guardrails', label: 'Budget Guardrails', icon: Target },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSimulatedResult(null);
                }}
                className={`flex-1 min-w-[120px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium transition-all ${
                  isActive ? 'bg-white text-black shadow-sm' : 'text-black/60 hover:text-black'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Voice AI Demo */}
        {activeTab === 'voice' && (
          <div>
            <p className="text-sm font-medium text-black mb-2">Test AI Natural Language Query</p>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={voiceQuery}
                onChange={(e) => setVoiceQuery(e.target.value)}
                className="flex-1 bg-[#F5F5F5] border border-black/10 rounded-xl px-4 py-2.5 text-sm text-black focus:outline-none focus:ring-1 focus:ring-black"
                placeholder="e.g. ₹500 Uber ride from Axis"
              />
              <button
                type="button"
                onClick={handleSimulateVoice}
                disabled={isSimulating}
                className="bg-black text-white px-4 py-2.5 rounded-xl text-xs font-medium hover:bg-gray-800 transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isSimulating ? 'Parsing...' : 'Parse'}
              </button>
            </div>

            {/* Quick prompt suggestions */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {[
                '₹2400 Grocery at Blinkit yesterday',
                '₹499 Netflix recurring subscription',
                '₹15000 mutual fund SIP debited',
              ].map((suggestion, sIdx) => (
                <button
                  key={sIdx}
                  type="button"
                  onClick={() => {
                    setVoiceQuery(suggestion);
                  }}
                  className="text-xs bg-black/5 hover:bg-black/10 text-black/70 px-2.5 py-1 rounded-lg transition-colors"
                >
                  "{suggestion}"
                </button>
              ))}
            </div>

            {/* Parsed Output Box */}
            {simulatedResult ? (
              <div className="bg-[#2B2644] text-white rounded-2xl p-5 mb-6 animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-xs text-white/60 mb-3 pb-2 border-b border-white/10">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> NLP Parsed ({simulatedResult.confidence})
                  </span>
                  <span>Instant Entry Created</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-white/50 block">Amount</span>
                    <span className="font-semibold text-lg">{simulatedResult.amount}</span>
                  </div>
                  <div>
                    <span className="text-xs text-white/50 block">Category</span>
                    <span className="font-medium text-white">{simulatedResult.category}</span>
                  </div>
                  <div>
                    <span className="text-xs text-white/50 block">Debited From</span>
                    <span className="text-white/80">{simulatedResult.account}</span>
                  </div>
                  <div>
                    <span className="text-xs text-white/50 block">Guardrail Status</span>
                    <span className="text-emerald-400 text-xs">{simulatedResult.suggestedBudgetImpact}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#F5F5F5] rounded-2xl p-4 text-center text-xs text-black/50 mb-6">
                Click "Parse" or type a command above to test the autonomous extraction.
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Group Debt Minimizer Demo */}
        {activeTab === 'groups' && (
          <div className="mb-6">
            <p className="text-sm font-medium text-black mb-3">Goa Trip Shared Ledger (4 Members)</p>
            <div className="space-y-2 mb-4">
              <div className="p-3 bg-[#F5F5F5] rounded-xl flex items-center justify-between text-xs">
                <span>Total Trip Expenses: <strong>₹32,400</strong></span>
                <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-medium">3 Transactions simplified</span>
              </div>
              <div className="p-3 bg-white border border-black/10 rounded-xl text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-black/70">Rahul owes Ankit:</span>
                  <span className="font-semibold text-black">₹3,250</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/70">Priya owes Ankit:</span>
                  <span className="font-semibold text-black">₹1,800</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-black/60">
              Our graph settlement algorithm reduces 12 criss-cross payments into just 2 simple settlements.
            </p>
          </div>
        )}

        {/* Tab 3: Budget Guardrails */}
        {activeTab === 'guardrails' && (
          <div className="mb-6">
            <p className="text-sm font-medium text-black mb-3">Predictive Category Budgets</p>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-black/70">Dining & Cafes (₹8,200 / ₹10,000)</span>
                  <span className="text-amber-600 font-semibold">82% Used</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '82%' }} />
                </div>
                <p className="text-[11px] text-amber-700 mt-1">
                  ⚠️ AI Alert: At current burn rate, you will exceed this limit in 4 days.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-black/70">Groceries & Essentials (₹4,100 / ₹12,000)</span>
                  <span className="text-emerald-600 font-semibold">34% Safe</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '34%' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/signup"
            onClick={onClose}
            className="flex-1 bg-black text-white text-center py-3 rounded-full font-medium text-sm hover:bg-gray-800 transition-colors"
          >
            Start Using Finoryx Free
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-full border border-black/10 text-sm font-medium text-black hover:bg-black/5 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinoryxInteractiveModal;
