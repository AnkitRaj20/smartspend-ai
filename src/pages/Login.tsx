import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, CheckCircle2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import FinoryxLogo from "@/components/landing/FinoryxLogo";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(email, password);

      if (error) {
        toast.error("Login failed", {
          description: error.message,
          duration: 5000,
        });
        setLoading(false);
      } else {
        toast.success("Welcome back!", {
          description: "Successfully authenticated into Finoryx",
        });
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast.error("Login failed", {
        description: err.message || "An unexpected error occurred",
        duration: 5000,
      });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Bar with Brand Link */}
      <header className="max-w-[88rem] w-full mx-auto flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-2.5 group">
          <FinoryxLogo className="w-8 h-8 text-black transition-transform duration-300 group-hover:scale-105" />
          <span className="text-2xl font-medium tracking-tight text-black">Finoryx</span>
        </Link>
        <div className="flex items-center gap-2 text-xs font-medium text-black/60 bg-white px-3.5 py-1.5 rounded-full border border-black/5 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Private & Secure • Offline Ready</span>
        </div>
      </header>

      {/* Main Split Grid */}
      <main className="max-w-[88rem] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto py-8">
        {/* Left Side: Login Form Card (5 cols on lg) */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto lg:mx-0">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-black/5 shadow-sm">
            {/* Header */}
            <div className="mb-8">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-3 border border-emerald-200/50">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>AI Financial Intelligence</span>
              </span>
              <h1
                className="text-3xl sm:text-4xl font-medium text-black tracking-tight mb-2"
                style={{ letterSpacing: "-0.03em" }}
              >
                Welcome back
              </h1>
              <p className="text-black/60 text-sm leading-relaxed">
                Sign in to access your ledgers, voice logging, and expense insights.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-black/70 ml-1" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
                  <input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5]/60 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-xs font-medium text-black/70" htmlFor="password">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F5F5F5]/60 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black transition-all"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-black/40 hover:text-black transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-black text-white py-3.5 px-6 rounded-full font-medium text-sm hover:bg-gray-800 transition-all duration-200 active:scale-95 shadow-md cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? "Authenticating..." : "Sign in to Finoryx"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Signup Link */}
            <div className="mt-8 pt-6 border-t border-black/5 text-center">
              <p className="text-xs text-black/60">
                Don't have an account yet?{" "}
                <Link to="/signup" className="text-black font-semibold hover:underline">
                  Create account free
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Cinematic Visual Showcase Card (7 cols on lg) */}
        <div className="hidden lg:flex lg:col-span-7 relative rounded-3xl overflow-hidden min-h-[580px] shadow-sm flex-col justify-between p-10 bg-[#2B2644]">
          {/* Subtle background ambient light */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Row: Micro Badges */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-medium border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>256-Bit Encrypted Data</span>
            </div>
            <span className="text-xs text-white/50">v2.4 Production Engine</span>
          </div>

          {/* Middle: Value Proposition Statement */}
          <div className="relative z-10 my-auto py-8">
            <h2
              className="text-4xl lg:text-5xl font-medium text-white leading-tight mb-4"
              style={{ letterSpacing: "-0.03em" }}
            >
              Effortless tracking.
              <br />
              <span className="text-white/70">Intelligent growth.</span>
            </h2>
            <p className="text-white/70 text-base max-w-md leading-relaxed font-normal">
              Log daily transactions in seconds using natural voice commands, split bills with roommates, and eliminate subscription surprises.
            </p>
          </div>

          {/* Bottom Row: Simulated Metric Card */}
          <div className="relative z-10 grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <p className="text-xs text-white/50 mb-1">Live Speed Benchmark</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-medium text-white">0.8s</span>
                <span className="text-[11px] text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Voice NLP
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <p className="text-xs text-white/50 mb-1">Data Privacy</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-medium text-white">100%</span>
                <span className="text-[11px] text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Zero Data Sold
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="max-w-[88rem] w-full mx-auto text-center py-2 text-xs text-black/40">
        © {new Date().getFullYear()} Finoryx AI Technologies Inc. All rights reserved.
      </footer>
    </div>
  );
};

export default Login;
