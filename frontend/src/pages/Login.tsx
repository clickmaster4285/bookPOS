import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Lock, Mail, Loader2, Eye, EyeOff, AlertCircle, ArrowRight, Github, Chrome, Apple, Zap, Shield, BarChart3, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const FloatingShape = ({ className, delay = 0 }: { className?: string, delay?: number }) => (
  <motion.div
    className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
    animate={{
      opacity: [0.1, 0.2, 0.1],
      scale: [1, 1.1, 1],
      rotate: [0, 90, 180, 270, 360]
    }}
    transition={{
      duration: 15 + delay,
      repeat: Infinity,
      ease: "linear"
    }}
  />
);

// Animated background pattern component
const AnimatedBackground = () => (
  <>
    {/* Gradient mesh background */}
    <div className="absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/3 to-accent/2"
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
    <FloatingShape className="w-[500px] h-[500px] bg-primary/20 top-[-20%] left-[-15%]" delay={0} />
    <FloatingShape className="w-[400px] h-[400px] bg-secondary/15 bottom-[-20%] right-[-15%]" delay={5} />
    <FloatingShape className="w-[300px] h-[300px] bg-accent/10 top-[30%] right-[-10%]" delay={10} />

    {/* Animated grid pattern overlay */}
    <motion.div
      className="absolute inset-0 opacity-[0.015]"
      style={{
        backgroundImage: `linear-gradient(0deg, transparent 24%, rgba(255, 215, 0, 0.05) 25%, rgba(255, 215, 0, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 215, 0, 0.05) 75%, rgba(255, 215, 0, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 215, 0, 0.05) 25%, rgba(255, 215, 0, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 215, 0, 0.05) 75%, rgba(255, 215, 0, 0.05) 76%, transparent 77%, transparent)`,
        backgroundSize: "50px 50px",
      }}
      animate={{
        opacity: [0.015, 0.03, 0.015],
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  </>
);

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@bookstore.com");
  const [password, setPassword] = useState("admin123");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setIsLoggingIn(true);

      setTimeout(() => {
        toast({
          title: "Login Successful",
          description: "Welcome back, Admin!",
        });
        navigate("/dashboard");
      }, 1500);
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      {/* Animated Background */}
      <AnimatedBackground />

      <AnimatePresence mode="wait">
        {!isLoggingIn ? (
          <motion.div
            key="login-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-screen flex items-center justify-center relative z-10"
          >
            <div className="w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left Side - Premium Branding */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="hidden lg:flex flex-col justify-center"
              >
                <div className="mb-12">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    animate={{
                      y: [0, -10, 0],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="inline-block bg-gradient-to-br from-primary to-secondary p-4 rounded-3xl shadow-2xl shadow-primary/30 mb-8 w-fit"
                  >
                    <BookOpen className="h-12 w-12 text-white" />
                  </motion.div>

                  <h1 className="text-6xl font-black mb-6 leading-[1.1] text-foreground font-heading">
                    Midnight<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Emerald POS</span>
                  </h1>

                  <p className="text-xl text-muted-foreground mb-12 max-w-md leading-relaxed">
                    The premium point-of-sale system built exclusively for modern bookstores. Experience intelligence, speed, and elegance.
                  </p>
                </div>

                <div className="space-y-8">
                  {[
                    { icon: Zap, title: "Lightning Fast", desc: "Process complex transactions in seconds" },
                    { icon: Shield, title: "Secure & Private", desc: "Local-first architecture, zero cloud concerns" },
                    { icon: BarChart3, title: "Smart Analytics", desc: "Real-time insights into your business" },
                    { icon: Palette, title: "Beautiful Design", desc: "Crafted for modern booksellers" }
                  ].map((feature, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.3 + i * 0.1 }}
                      whileHover={{ x: 8 }}
                      className="flex gap-4 cursor-pointer group"
                    >
                      <div className="flex-shrink-0">
                        <motion.div
                          className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/10 group-hover:from-primary/30 group-hover:to-secondary/20 transition-all"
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
                  ))}
                </div>
              </motion.div>

              {/* Right Side - Login Form */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="w-full max-w-lg mx-auto"
              >
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 lg:p-12 shadow-2xl">
                  <div className="mb-10">
                    <h2 className="text-4xl font-black mb-3 text-foreground font-heading">Sign In</h2>
                    <p className="text-muted-foreground text-lg">
                      Access your bookstore dashboard
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-6">
                    {/* Email Field */}
                    <motion.div
                      className="space-y-3"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.3 }}
                    >
                      <Label htmlFor="email" className="text-base font-bold text-foreground flex items-center gap-2">
                        <Mail className="h-4 w-4 text-primary" />
                        Email Address
                      </Label>
                      <div className="relative group">
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur"
                          whileHover={{ scale: 1.02 }}
                        />
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 group-hover:text-primary transition-colors" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="admin@bookstore.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="pl-12 h-14 bg-white/5 border border-white/10 rounded-2xl text-base focus:bg-white/10 focus:border-primary/50 transition-all"
                            required
                          />
                        </div>
                      </div>
                    </motion.div>

                    {/* Password Field */}
                    <motion.div
                      className="space-y-3"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.4 }}
                    >
                      <div className="flex items-center justify-between">
                        <Label htmlFor="password" className="text-base font-bold text-foreground flex items-center gap-2">
                          <Lock className="h-4 w-4 text-primary" />
                          Password
                        </Label>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          type="button"
                          className="text-sm font-bold text-primary hover:text-secondary transition-colors"
                        >
                          Forgot password?
                        </motion.button>
                      </div>
                      <div className="relative group">
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur"
                          whileHover={{ scale: 1.02 }}
                        />
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/60 group-hover:text-primary transition-colors" />
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pl-12 pr-12 h-14 bg-white/5 border border-white/10 rounded-2xl text-base focus:bg-white/10 focus:border-primary/50 transition-all"
                            required
                          />
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/60 hover:text-primary transition-colors"
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>

                    {/* Demo Info */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="bg-accent/10 border border-accent/20 rounded-2xl p-4 flex items-start gap-3"
                    >
                      <AlertCircle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-bold text-foreground mb-1">Demo Credentials</p>
                        <p className="text-muted-foreground text-xs">Email: admin@bookstore.com</p>
                        <p className="text-muted-foreground text-xs">Password: admin123</p>
                      </div>
                    </motion.div>

                    {/* Sign In Button */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                    >
                      <Button
                        type="submit"
                        className="w-full h-14 text-base font-black rounded-2xl bg-gradient-to-r from-primary to-secondary hover:shadow-2xl hover:shadow-primary/40 transition-all shadow-lg shadow-primary/20"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          <motion.div
                            className="flex items-center justify-center gap-2"
                            whileHover={{ gap: 12 }}
                          >
                            Sign In
                            <motion.div
                              animate={{ x: [0, 4, 0] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              <ArrowRight className="h-5 w-5" />
                            </motion.div>
                          </motion.div>
                        )}
                      </Button>
                    </motion.div>

                    {/* Social Login */}
                    <div className="relative my-8">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-gradient-to-br from-background via-background to-primary/5 text-muted-foreground font-bold">
                          OR CONTINUE WITH
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { icon: Chrome, label: "Google", color: "from-red-500 to-orange-500" },
                        { icon: Github, label: "GitHub", color: "from-slate-700 to-slate-800" },
                        { icon: Apple, label: "Apple", color: "from-gray-800 to-gray-900" }
                      ].map((provider, i) => (
                        <motion.button
                          key={i}
                          whileHover={{ scale: 1.08, y: -3 }}
                          whileTap={{ scale: 0.95 }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                          title={provider.label}
                          type="button"
                          className="h-13 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 flex items-center justify-center transition-all group relative overflow-hidden"
                        >
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-10"
                            whileHover={{ opacity: 0.1 }}
                          />
                          <motion.div
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 opacity-0 group-hover:opacity-5"
                            style={{
                              background: `conic-gradient(from 0deg, rgba(0, 168, 120, 0.2), transparent)`
                            }}
                          />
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
                      >
                        Contact Administrator
                      </motion.button>
                    </p>
                  </form>

                  {/* Footer */}
                  <div className="mt-8 pt-8 border-t border-white/10 flex justify-center gap-6 text-xs text-muted-foreground">
                    <a href="#" className="hover:text-primary transition-colors font-medium">Privacy</a>
                    <a href="#" className="hover:text-primary transition-colors font-medium">Terms</a>
                    <a href="#" className="hover:text-primary transition-colors font-medium">Support</a>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          /* Loading Screen */
          <motion.div
            key="loading-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center z-20"
          >
            <motion.div
              animate={{
                scale: [1, 1.15, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="bg-gradient-to-br from-primary to-secondary p-6 rounded-3xl shadow-2xl shadow-primary/40 mb-8 relative"
            >
              {/* Rotating border effect */}
              <motion.div
                className="absolute inset-0 rounded-3xl bg-gradient-to-r from-primary via-secondary to-accent opacity-0 blur"
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <BookOpen className="h-16 w-16 text-white relative z-10" />
            </motion.div>

            <h2 className="text-3xl font-black tracking-tight mb-4 text-foreground font-heading">Preparing your workspace</h2>
            <p className="text-muted-foreground mb-6 text-sm">Loading your bookstore dashboard...</p>

            <div className="flex gap-2 mt-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -8, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  className="w-3 h-3 bg-gradient-to-b from-primary to-secondary rounded-full shadow-md shadow-primary/50"
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login;
