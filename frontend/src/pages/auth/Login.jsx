import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Lock, Mail, Loader2, Eye, EyeOff, AlertCircle, ArrowRight, Code, Globe, Smartphone, Zap, Shield, BarChart3, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAuth from "@/hooks/useAuth";
import { toast } from "sonner";

const FloatingShape = ({ className, delay = 0 }) => (
  <motion.div
    className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
    initial={{ opacity: 0.4, scale: 1 }}
    animate={{
      opacity: [0.4, 0.8, 0.4],
      scale: [1, 1.2, 1],
      rotate: [0, 90, 180, 270, 360]
    }}
    transition={{
      duration: 15 + delay,
      repeat: Infinity,
      ease: "linear"
    }}
  />
);

// Memoized Feature Item Component
const FeatureItem = ({ feature, index }) => (
  <motion.div
    initial={{ opacity: 0, x: -30 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
    whileHover={{ x: 8 }}
    className="flex gap-4 cursor-pointer group"
  >
    <div className="shrink-0">
      <motion.div
        className="p-3 rounded-xl bg-linear-to-br from-primary/20 to-secondary/10 group-hover:from-primary/30 group-hover:to-secondary/20 transition-all"
        whileHover={{ scale: 1.1, rotate: 5 }}
      >
        <feature.icon className="h-6 w-6 text-primary" />
      </motion.div>
    </div>
    <div>
      <h3 className="font-bold text-foreground mb-1">{feature.title}</h3>
      <p className="text-sm text-muted-foreground">{feature.desc}</p>
    </div>
  </motion.div>
);

// Animated background pattern component - Alternative with stronger grid
const AnimatedBackground = () => (<>
  {/* Gradient mesh background */}
  <div className="absolute inset-0 overflow-hidden">
    <motion.div
      className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/10"
      style={{
        backgroundSize: "200% 200%"
      }}
      animate={{
        backgroundPosition: ["0% 0%", "100% 100%"],
      }}
      transition={{
        duration: 20,
        repeat: Infinity,
        repeatType: "reverse"
      }}
    />
  </div>

  {/* Floating shapes */}
  <FloatingShape className="w-96 h-96 bg-primary/40 top-[-10%] left-[-10%] rounded-full blur-3xl" delay={0} />
  <FloatingShape className="w-[32rem] h-[32rem] bg-secondary/35 bottom-[-10%] right-[-10%] rounded-full blur-3xl" delay={5} />
  <FloatingShape className="w-80 h-80 bg-accent/30 top-[40%] right-[-5%] rounded-full blur-3xl" delay={10} />

  {/* Grid pattern with SVG for guaranteed visibility */}
  <div className="absolute inset-0 pointer-events-none">
    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 215, 0, 0.25)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      <motion.rect
        width="100%"
        height="100%"
        fill="url(#grid)"
        initial={{ opacity: 0.15 }}
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  </div>

  {/* Additional dot pattern for depth */}
  <div
    className="absolute inset-0 opacity-[0.03] pointer-events-none"
    style={{
      backgroundImage: `radial-gradient(circle, rgba(255,215,0,0.2) 1px, transparent 1px)`,
      backgroundSize: "32px 32px",
    }}
  />
</>);

const Login = () => {
  const { login, isLoginLoading } = useAuth();
  const [email, setEmail] = useState("admin@bookstore.com");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Memoize static data to prevent re-renders
  const features = useMemo(() => [
    { icon: Zap, title: "Lightning Fast", desc: "Process complex transactions in seconds" },
    { icon: Shield, title: "Secure & Private", desc: "Local-first architecture, zero cloud concerns" },
    { icon: BarChart3, title: "Smart Analytics", desc: "Real-time insights into your business" },
    { icon: Palette, title: "Beautiful Design", desc: "Crafted for modern booksellers" }
  ], []);

  const socialProviders = useMemo(() => [
    { icon: Globe, label: "Google", color: "from-red-500 to-orange-500" },
    { icon: Code, label: "GitHub", color: "from-slate-700 to-slate-800" },
    { icon: Smartphone, label: "Apple", color: "from-gray-800 to-gray-900" }
  ], []);

  const validateForm = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email is required";
    else if (!email.includes('@')) newErrors.email = "Invalid email format";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6) newErrors.password = "Password must be at least 6 characters";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await login({ email, password });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (<div className="min-h-screen w-full flex items-center justify-center bg-linear-to-br from-background via-background to-primary/10 relative overflow-hidden">
    {/* Animated Background */}
    <AnimatedBackground />

    <AnimatePresence mode="wait">
      {isLoginLoading ? (
        /* Loading Screen */
        <motion.div key="loading-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center z-20">
          <motion.div animate={{
            scale: [1, 1.15, 1],
            rotate: [0, 180, 360],
          }} transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut"
          }} className="bg-linear-to-br from-primary to-secondary p-6 rounded-3xl shadow-2xl shadow-primary/40 mb-8 relative">
            {/* Rotating border effect */}
            <motion.div className="absolute inset-0 rounded-3xl bg-linear-to-r from-primary via-secondary to-accent opacity-0 blur" animate={{ opacity: [0, 0.5, 0] }} transition={{ duration: 2, repeat: Infinity }} />
            <BookOpen className="h-16 w-16 text-white relative z-10" />
          </motion.div>

          <h2 className="text-3xl font-black tracking-tight mb-4 text-foreground font-heading">Preparing your workspace</h2>
          <p className="text-muted-foreground mb-6 text-sm">Authenticating and loading your dashboard...</p>

          <div className="flex gap-2 mt-2">
            {[0, 1, 2].map((i) => (<motion.div key={i} animate={{ opacity: [0.3, 1, 0.3], y: [0, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} className="w-3 h-3 bg-linear-to-b from-primary to-secondary rounded-full shadow-md shadow-primary/50" />))}
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="login-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full h-screen flex items-center justify-center relative z-10"
        >
          <div className="w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Premium Branding */}
            <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="hidden lg:flex flex-col justify-center">
              <div className="mb-12">
                <motion.div whileHover={{ scale: 1.05 }} animate={{
                  y: [0, -10, 0],
                }} transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }} className="inline-block bg-linear-to-br from-primary to-secondary p-4 rounded-3xl shadow-2xl shadow-primary/30 mb-8 w-fit">
                  <BookOpen className="h-12 w-12 text-white" />
                </motion.div>

                <h1 className="text-6xl font-black mb-6 leading-[1.1] text-foreground font-heading">
                  Clickmasters<br />
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary"> POS System</span>
                </h1>

                <p className="text-xl text-muted-foreground mb-12 max-w-md leading-relaxed">
                  The premium point-of-sale system built exclusively for modern bookstores. Experience intelligence, speed, and elegance.
                </p>
              </div>

              <div className="space-y-8">
                {features.map((feature, i) => (
                  <FeatureItem key={i} feature={feature} index={i} />
                ))}
              </div>
            </motion.div>

            {/* Right Side - Login Form */}
            <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="w-full max-w-3xl mx-auto">
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 lg:p-12 shadow-2xl">
                <div className="mb-6 lg:mb-10">
                  <h2 className="text-3xl lg:text-4xl font-black mb-2 lg:mb-3 text-foreground font-heading">Sign In</h2>
                  <p className="text-muted-foreground text-base lg:text-lg">
                    Access your bookstore dashboard
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                  {/* Email Field */}
                  <motion.div className="space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
                    <Label htmlFor="email" className="text-base font-bold text-foreground flex items-center gap-2">
                      <Mail className="h-4 w-4 text-primary" />
                      Email Address
                    </Label>
                    <div className="relative group">
                      <motion.div className="absolute inset-0 bg-linear-to-r from-primary/20 to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur" whileHover={{ scale: 1.02 }} />
                      <div className="relative border rounded-md">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 group-hover:text-primary transition-colors" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="admin@bookstore.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors({ ...errors, email: '' });
                          }}
                          className={`pl-12 h-14 bg-white/5 border ${errors.email ? 'border-red-500' : 'border-white/10'} rounded-2xl text-base focus:bg-white/10 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all`}
                          required
                          aria-label="Email address"
                        />
                      </div>
                    </div>
                    {errors.email && (
                      <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                    )}
                  </motion.div>

                  {/* Password Field */}
                  <motion.div className="space-y-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-base font-bold text-foreground flex items-center gap-2">
                        <Lock className="h-4 w-4 text-primary" />
                        Password
                      </Label>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        type="button"
                        className="text-sm font-bold text-primary hover:text-secondary transition-colors"
                        aria-label="Reset password"
                      >
                        Forgot password?
                      </motion.button>
                    </div>
                    <div className="relative group">
                      <motion.div className="absolute inset-0 bg-linear-to-r from-primary/20 to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur" whileHover={{ scale: 1.02 }} />
                      <div className="relative border rounded-md">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 group-hover:text-primary transition-colors" />
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) setErrors({ ...errors, password: '' });
                          }}
                          className={`pl-12 pr-12 h-14 bg-white/5 border ${errors.password ? 'border-red-500' : 'border-white/10'} rounded-2xl text-base focus:bg-white/10 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all`}
                          required
                          aria-label="Password"
                        />
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/60 hover:text-primary transition-colors"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </motion.button>
                      </div>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                    )}
                  </motion.div>

                  {/* Demo Info */}
                  <motion.div whileHover={{ scale: 1.02 }} className="bg-accent/10 border border-accent/20 rounded-2xl p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-bold text-foreground mb-1">Demo Credentials</p>
                      <p className="text-muted-foreground text-xs">Email: admin@bookstore.com</p>
                      <p className="text-muted-foreground text-xs">Password: admin123</p>
                    </div>
                  </motion.div>

                  {/* Sign In Button */}
                  <motion.div whileHover={{ scale: 1.02 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
                    <Button
                      type="submit"
                      className="w-full h-14 text-base font-black rounded-2xl bg-linear-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/40 transition-all shadow-lg shadow-primary/20"
                      disabled={isLoginLoading || isSubmitting}
                    >
                      {isLoginLoading || isSubmitting ? (<>
                        <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                        Signing in...
                      </>) : (<motion.div className="flex items-center justify-center gap-2" whileHover={{ gap: 12 }}>
                        Sign In
                        <motion.div animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                          <ArrowRight className="h-5 w-5" />
                        </motion.div>
                      </motion.div>)}
                    </Button>
                  </motion.div>

                  {/* Social Login */}
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-linear-to-br from-background via-background to-primary/5 text-muted-foreground font-bold">
                        OR CONTINUE WITH
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {socialProviders.map((provider, i) => (
                      <motion.button
                        key={i}
                        whileHover={{ scale: 1.08, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                        title={provider.label}
                        type="button"
                        aria-label={`Sign in with ${provider.label}`}
                        className="h-13 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 flex items-center justify-center transition-all group relative overflow-hidden"
                      >
                        <motion.div className="absolute inset-0 bg-linear-to-r opacity-0 group-hover:opacity-10" whileHover={{ opacity: 0.1 }} />
                        <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="absolute inset-0 opacity-0 group-hover:opacity-5" style={{
                          background: `conic-gradient(from 0deg, rgba(0, 168, 120, 0.2), transparent)`
                        }} />
                        <provider.icon className="h-5 w-5 text-foreground/70 group-hover:text-foreground transition-colors relative z-10" />
                      </motion.button>
                    ))}
                  </div>

                  {/* Sign Up Link */}
                  <p className="text-center text-muted-foreground mt-8">
                    Don&apos;t have an account?{" "}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      type="button"
                      className="font-bold text-primary hover:text-secondary transition-colors"
                      aria-label="Contact administrator"
                    >
                      Contact Administrator
                    </motion.button>
                  </p>
                </form>

                {/* Footer */}
                <div className="mt-8 pt-8 border-t border-white/10 flex justify-center gap-6 text-xs text-muted-foreground">
                  <a href="#" className="hover:text-primary transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-sm">Privacy</a>
                  <a href="#" className="hover:text-primary transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-sm">Terms</a>
                  <a href="#" className="hover:text-primary transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-sm">Support</a>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>);
};

export default Login;