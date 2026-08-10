import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, ShieldCheck, Sparkles, TrendingUp, Wallet, DollarSign } from 'lucide-react';
import LogoIcon from './LogoIcon';

interface HaloWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export const HaloWalletModal: React.FC<HaloWalletModalProps> = ({ isOpen, onClose, title = 'USD Halo Digital Vault' }) => {
  const [depositAmount, setDepositAmount] = useState<number>(5000);
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  if (!isOpen) return null;

  const apyRate = 0.0824; // 8.24% APY
  const annualEarnings = depositAmount * apyRate;
  const monthlyEarnings = annualEarnings / 12;

  const handleConnect = (walletName: string) => {
    setSelectedWallet(walletName);
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg bg-[#FDFDFD] rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/10 overflow-hidden animate-in zoom-in-95 duration-200"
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
            <LogoIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-medium text-black tracking-tight">{title}</h3>
            <p className="text-xs text-black/60">Pegged 1:1 USD • Auto-yielding protocol</p>
          </div>
        </div>

        {!isConnected ? (
          <div>
            {/* Wallet options */}
            <p className="text-sm font-medium text-black mb-3">Select your Web3 provider or email</p>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { name: 'MetaMask', icon: '🦊', desc: 'Popular EVM wallet' },
                { name: 'Coinbase Wallet', icon: '🔵', desc: 'Smart wallet' },
                { name: 'Phantom', icon: '👻', desc: 'Multi-chain' },
                { name: 'WalletConnect', icon: '🔗', desc: 'Scan QR code' },
              ].map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleConnect(item.name)}
                  disabled={isConnecting}
                  className="flex flex-col items-start p-3.5 rounded-2xl border border-black/10 bg-white hover:border-black/30 hover:shadow-sm transition-all text-left group"
                >
                  <span className="text-2xl mb-1.5">{item.icon}</span>
                  <span className="text-sm font-medium text-black">{item.name}</span>
                  <span className="text-xs text-black/50">{item.desc}</span>
                </button>
              ))}
            </div>

            {/* Yield Simulator Widget */}
            <div className="bg-[#F5F5F5] rounded-2xl p-5 border border-black/5 mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-black/60 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  Yield Simulator (8.24% Net APY)
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  DeFi Optimized
                </span>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-black/70">Deposit Amount:</span>
                  <span className="font-semibold text-black">${depositAmount.toLocaleString()} USD</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="100000"
                  step="500"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/5">
                <div>
                  <p className="text-xs text-black/50">Est. Monthly Payout</p>
                  <p className="text-lg font-medium text-black">+${monthlyEarnings.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-black/50">Est. Annual Return</p>
                  <p className="text-lg font-medium text-emerald-700">+${annualEarnings.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Security Proof */}
            <div className="flex items-center gap-2 text-xs text-black/60 justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Audited smart contracts • 100% liquid reserves • Zero lockup</span>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-medium text-black mb-2">Connected with {selectedWallet}!</h4>
            <p className="text-sm text-black/70 max-w-sm mx-auto mb-6">
              Your USD Halo balance will automatically compound hourly directly inside your vault.
            </p>

            <div className="bg-[#2B2644] text-white rounded-2xl p-5 mb-6 text-left">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs text-white/60">USD Halo Active Balance</span>
                <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-white/90">Mainnet Pegged</span>
              </div>
              <div className="text-3xl font-medium mb-1">
                ${depositAmount.toLocaleString()}.00 <span className="text-sm font-normal text-white/60">HALO</span>
              </div>
              <div className="text-xs text-emerald-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Compounding live at 8.24% APR
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full bg-black text-white py-3 rounded-full font-medium hover:bg-gray-800 transition-colors"
            >
              Enter Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HaloWalletModal;
