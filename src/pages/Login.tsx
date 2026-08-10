import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Mic, Users, ArrowLeft } from "lucide-react";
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
      {/* Clean Dedicated Auth Navbar */}
      <header className="max-w-[88rem] w-full mx-auto flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-3 group transition-opacity hover:opacity-80">
          <FinoryxLogo className="w-8 h-8 text-black transition-transform duration-300 group-hover:scale-105" />
          <span className="text-2xl font-medium tracking-tight text-black">Finoryx</span>
        </Link>

        <div className="flex items-center gap-4">
          <span className="hidden sm:inline-block text-sm text-black/60">
            Don't have an account?
          </span>
          <Link
            to="/signup"
            className="px-5 py-2 rounded-full border border-black/15 hover:border-black bg-white text-black text-sm font-medium transition-all hover:shadow-xs active:scale-95"
          >
            Create Account
          </Link>
        </div>
      </header>

      {/* Master Split Canvas */}
      <main className="max-w-[88rem] w-full mx-auto my-auto py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl sm:rounded-[32px] border border-black/5 shadow-xl overflow-hidden min-h-[640px]">
          
          {/* Left Column (5 cols): Cinematic Media & Layered Live Simulation Widgets */}
          <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#2B2644] p-10 lg:p-12 flex-col justify-between">
            {/* Background Video */}
            <video
              autoPlay
              muted
              loop
              playsInline
              className="object-cover absolute inset-0 w-full h-full pointer-events-none opacity-40 mix-blend-luminosity"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_183428_ab5e672a-f608-4dcb-b319-f3e040f02e2d.mp4"
            />

            {/* Subtle gradient vignette */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#2B2644] via-[#2B2644]/90 to-[#2B2644]/70 pointer-events-none" />

            {/* Top Bar: Security Badge */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-medium border border-white/10 shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero-Tracker Architecture</span>
              </div>
            </div>

            {/* Center: Hero Value Proposition & Layered Dynamic Preview Cards */}
            <div className="relative z-10 my-auto py-6">
              <h2
                className="text-4xl font-medium text-white leading-tight mb-4"
                style={{ letterSpacing: "-0.03em" }}
              >
                Structured clarity for
                <br />
                <span className="text-white/70">modern financial flow.</span>
              </h2>
              <p className="text-white/70 text-sm max-w-md leading-relaxed font-normal mb-8">
                Log transactions via voice, simplify roommate expenses, and control recurring subscriptions in one unified ledger.
              </p>

              {/* Layered Floating Glass Widgets */}
              <div className="space-y-3 max-w-md">
                {/* Widget 1: Voice NLP simulation */}
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-md flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                      <Mic className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white truncate max-w-[120px] sm:max-w-[160px]">"₹650 Dinner split"</p>
                      <p className="text-[11px] text-white/50">Dining • Auto-Split</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    0.8s
                  </span>
                </div>

                {/* Widget 2: Group Ledger simulation */}
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-md flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-200">
                      <Users className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white truncate max-w-[120px] sm:max-w-[160px]">Goa Trip 2026</p>
                      <p className="text-[11px] text-white/50">3 transfers to 1</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
                    Settled
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Bar: Trust Indicators */}
            <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/10 text-[11px] text-white/60">
              <span>Client-Side Privacy</span>
              <span>100% Offline Local</span>
            </div>
          </div>

          {/* Right Column (7 cols): Clean Auth Form */}
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between bg-white">
            <div className="my-auto max-w-md w-full mx-auto">
              {/* Header */}
              <div className="mb-8">
                <h1
                  className="text-3xl sm:text-4xl font-medium text-black tracking-tight mb-2.5"
                  style={{ letterSpacing: "-0.03em" }}
                >
                  Welcome back
                </h1>
                <p className="text-black/60 text-sm sm:text-base leading-relaxed font-normal">
                  Sign in to manage your budgets, group ledgers, and voice expenses.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-black/70 ml-0.5" htmlFor="email">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#F5F5F5]/70 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between ml-0.5">
                    <label className="text-xs font-medium text-black/70" htmlFor="password">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40 pointer-events-none" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3.5 rounded-xl bg-[#F5F5F5]/70 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all"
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
                  className="w-full mt-3 inline-flex items-center justify-center gap-2 bg-black text-white py-3.5 px-6 rounded-full font-medium text-sm hover:bg-gray-800 transition-all duration-200 active:scale-95 shadow-md cursor-pointer disabled:opacity-50"
                >
                  <span>{loading ? "Signing in..." : "Sign in to Finoryx"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Bottom Switcher & Legal */}
            <div className="pt-6 mt-6 border-t border-black/5 flex items-center justify-between text-xs text-black/60">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-black transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
              <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Offline-First PWA</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Subtle bottom footer copyright */}
      <footer className="max-w-[88rem] w-full mx-auto text-center py-2 text-xs text-black/40">
        © {new Date().getFullYear()} Finoryx AI Technologies Inc. All rights reserved.
      </footer>
    </div>
  );
};

export default Login;
