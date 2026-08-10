import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, Sparkles, Smartphone, Mic, Users, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import FinoryxLogo from "@/components/landing/FinoryxLogo";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signUp, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/dashboard");
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast.error("Password too short", {
        description: "Password must be at least 6 characters",
        duration: 5000,
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await signUp(email, password, name);

      if (error) {
        toast.error("Signup failed", {
          description: error.message,
          duration: 5000,
        });
        setLoading(false);
      } else {
        toast.success("Account created successfully!", {
          description: "Welcome to Finoryx AI",
        });
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast.error("Signup failed", {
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
            Already have an account?
          </span>
          <Link
            to="/login"
            className="px-5 py-2 rounded-full border border-black/15 hover:border-black bg-white text-black text-sm font-medium transition-all hover:shadow-xs active:scale-95"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Master Split Canvas */}
      <main className="max-w-[88rem] w-full mx-auto my-auto py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl sm:rounded-[32px] border border-black/5 shadow-xl overflow-hidden min-h-[660px]">
          
          {/* Left Column (5 cols): Cinematic Media & Perks Showcase */}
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

            {/* Top Bar: Speed Badge */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-medium border border-white/10 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Instant Setup</span>
              </div>
            </div>

            {/* Center: Value Proposition & Perks List */}
            <div className="relative z-10 my-auto py-6">
              <h2
                className="text-4xl font-medium text-white leading-tight mb-4"
                style={{ letterSpacing: "-0.03em" }}
              >
                Take full control of
                <br />
                <span className="text-white/70">your cash flow.</span>
              </h2>
              <p className="text-white/70 text-sm max-w-md leading-relaxed font-normal mb-6">
                Join builders and smart savers tracking money with zero spreadsheet headaches.
              </p>

              {/* Feature Perks Checklist with Glass Treatment */}
              <div className="space-y-3 max-w-md">
                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                    <Mic className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Voice Logging</p>
                    <p className="text-[11px] text-white/50">Log expenses in &lt;1s via voice</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-200 shrink-0">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Group Splits</p>
                    <p className="text-[11px] text-white/50">Shared trip ledgers & simplification</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                    <Smartphone className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Offline-First</p>
                    <p className="text-[11px] text-white/50">Data stays local on your device</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="relative z-10 flex items-center justify-between pt-6 border-t border-white/10 text-[11px] text-white/60">
              <span>Free Forever</span>
              <span>CSV Export</span>
            </div>
          </div>

          {/* Right Column (7 cols): Clean Signup Form */}
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-16 flex flex-col justify-between bg-white">
            <div className="my-auto max-w-md w-full mx-auto">
              {/* Header */}
              <div className="mb-6">
                <h1
                  className="text-3xl sm:text-4xl font-medium text-black tracking-tight mb-2"
                  style={{ letterSpacing: "-0.03em" }}
                >
                  Create your account
                </h1>
                <p className="text-black/60 text-sm sm:text-base leading-relaxed font-normal">
                  Start tracking expenses, group splits, and smart subscriptions in seconds.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-black/70 ml-0.5" htmlFor="name">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40 pointer-events-none" />
                    <input
                      id="name"
                      type="text"
                      placeholder="Ankit Raj"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5]/70 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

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
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F5F5F5]/70 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all"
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
                    <span className="text-[11px] text-black/40 font-normal">Min. 6 characters</span>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40 pointer-events-none" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F5F5F5]/70 border border-black/10 text-sm text-black placeholder:text-black/35 focus:outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 transition-all"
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
                  <span>{loading ? "Creating Account..." : "Create Free Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Bottom Switcher & Legal */}
            <div className="pt-4 mt-4 border-t border-black/5 flex items-center justify-between text-xs text-black/60">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-black transition-colors">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>
              <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Free Starter Tier</span>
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

export default Signup;
