import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, BarChart3, Users, Zap, ArrowRight, ShieldCheck, ShoppingCart, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const slides = [
  {
    title: "Modern Bookstore Management",
    description: "Empower your bookstore with real-time inventory, seamless billing, and detailed analytics.",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=2000",
    color: "bg-blue-600"
  },
  {
    title: "Seamless POS Experience",
    description: "Fast, intuitive, and reliable checkout process designed for high-volume sales.",
    image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=2000",
    color: "bg-indigo-600"
  },
  {
    title: "Insightful Business Analytics",
    description: "Make data-driven decisions with comprehensive reports and sales performance metrics.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=2000",
    color: "bg-purple-600"
  }
];

const Landing = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight">BookStore<span className="text-primary text-2xl">POS</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</a>
            <a href="#about" className="text-sm font-medium hover:text-primary transition-colors">About</a>
            <Button variant="ghost" className="text-sm font-medium" onClick={() => navigate("/login")}>Log In</Button>
            <Button size="sm" onClick={() => navigate("/login")}>Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero Slider */}
      <section className="relative h-[85vh] overflow-hidden mt-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
          >
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-[10s] scale-110"
              style={{ backgroundImage: `url(${slides[currentSlide].image})` }}
            />
            <div className="absolute inset-0 bg-black/50" />
            <div className="absolute inset-0 flex items-center justify-center text-center px-6">
              <div className="max-w-3xl">
                <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight"
                >
                  {slides[currentSlide].title}
                </motion.h1>
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto"
                >
                  {slides[currentSlide].description}
                </motion.p>
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                  <Button size="lg" className="h-12 px-8 text-md" onClick={() => navigate("/login")}>
                    Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="lg" className="h-12 px-8 text-md bg-white/10 text-white border-white/20 hover:bg-white/20">
                    Watch Demo
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        
        {/* Slider Indicators */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-2 transition-all rounded-full ${currentSlide === i ? "w-8 bg-white" : "w-2 bg-white/40"}`}
            />
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Powerful Features for Modern Retail</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Everything you need to run your bookstore efficiently, from basic inventory to advanced employee management.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: ShoppingCart, title: "Smart Billing", desc: "Intuitive POS interface with coupon support, discounts, and multiple payment methods." },
              { icon: BarChart3, title: "Inventory Control", desc: "Real-time stock tracking, low-stock alerts, and automated reorder suggestions." },
              { icon: Users, title: "Staff Management", desc: "Define roles, manage permissions, and track employee performance with ease." },
              { icon: ShieldCheck, title: "Secure & Reliable", desc: "Local data persistence with detailed activity logs for every action taken." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="bg-card border rounded-xl p-6 shadow-sm hover:shadow-md transition-all"
              >
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-primary mb-1">500+</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Bookstores</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary mb-1">1M+</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Sales Daily</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary mb-1">99.9%</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Uptime</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary mb-1">24/7</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="max-w-3xl mx-auto bg-card border rounded-3xl p-12 shadow-xl">
            <h2 className="text-4xl font-bold mb-6">Ready to transform your business?</h2>
            <p className="text-lg text-muted-foreground mb-10">Join thousands of bookstore owners who have already modernized their operations with our POS.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="h-14 px-10 text-lg shadow-lg shadow-primary/20" onClick={() => navigate("/login")}>
                Get Started Now
              </Button>
              <Button variant="outline" size="lg" className="h-14 px-10 text-lg">
                Contact Sales
              </Button>
            </div>
            <div className="mt-8 flex items-center justify-center gap-6">
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground font-medium"><CheckCircle2 className="h-4 w-4 text-success" /> No credit card required</span>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground font-medium"><CheckCircle2 className="h-4 w-4 text-success" /> 14-day free trial</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary/50 py-12 border-t">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <span className="text-lg font-bold tracking-tight">BookStore<span className="text-primary">POS</span></span>
            </div>
            <div className="flex gap-10 text-sm font-medium text-muted-foreground">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Contact Support</a>
            </div>
            <p className="text-sm text-muted-foreground">© 2026 BookStore POS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
