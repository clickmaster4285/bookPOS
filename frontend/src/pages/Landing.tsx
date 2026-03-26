import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { 
  BookOpen, BarChart3, Users, Zap, ArrowRight, ShieldCheck, 
  ShoppingCart, CheckCircle2, Globe, Sparkles, Layout, Database,
  MessageSquare, Star, Headphones, Layers, TrendingUp, Search, Mail, Phone, MapPin,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ScrollReveal = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => (
  <motion.div
    initial={{ y: 40, opacity: 0 }}
    whileInView={{ y: 0, opacity: 1 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
  >
    {children}
  </motion.div>
);

const AbstractShape = ({ className, delay = 0 }: { className?: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ 
      opacity: [0.1, 0.2, 0.1],
      scale: [1, 1.1, 1],
      rotate: [0, 90, 180, 270, 360]
    }}
    transition={{ duration: 25, repeat: Infinity, delay, ease: "linear" }}
    className={`absolute rounded-full blur-[100px] pointer-events-none ${className}`}
  />
);

const Landing = () => {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 1.1]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/20 selection:text-primary overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/70 backdrop-blur-2xl border-b border-primary/5">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2.5 rounded-xl shadow-lg shadow-primary/10">
              <BookOpen className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold tracking-tighter font-heading text-foreground">
              BookStore<span className="text-primary italic">POS</span>
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-10">
            {["Features", "Solutions", "Testimonials", "Support"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors tracking-wide">
                {item}
              </a>
            ))}
            <div className="h-4 w-px bg-border mx-2" />
            <Button variant="ghost" className="font-bold" onClick={() => navigate("/login")}>Log In</Button>
            <Button size="lg" className="px-8 rounded-full font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-transform" onClick={() => navigate("/login")}>
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section - Full Width Immersive */}
      <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden">
        <motion.div style={{ scale: heroScale, opacity: heroOpacity }} className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/50 via-transparent to-primary/15 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=2400" 
            className="w-full h-full object-cover opacity-30 grayscale-[0.5]"
            alt="Library background"
          />
        </motion.div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-5 py-2.5 rounded-full mb-10">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-xs font-black uppercase tracking-[0.3em] text-primary">The New Standard in Retail</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[0.95] tracking-tighter text-foreground">
              The Intelligence Behind <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-600">Great Bookstores.</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
              A premium, high-performance POS system designed exclusively for the modern literary world. Experience the Midnight Emerald revolution.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button size="xl" className="rounded-full h-20 px-12 text-xl font-black group shadow-2xl shadow-primary/30" onClick={() => navigate("/login")}>
                Claim Your Free License <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-2 transition-transform" />
              </Button>
              <Button variant="outline" size="xl" className="rounded-full h-20 px-12 text-xl font-black border-primary/10 bg-white/50 backdrop-blur-md hover:bg-white/80">
                Explore Enterprise
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Floating Abstract Shapes */}
        <AbstractShape className="w-[600px] h-[600px] bg-primary/20 top-[-10%] right-[-10%]" />
        <AbstractShape className="w-[400px] h-[400px] bg-accent/10 bottom-[10%] left-[-10%]" delay={5} />
      </section>

      {/* Problem/Solution Section */}
      <section className="py-32 bg-secondary/30 relative border-y border-primary/5">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <ScrollReveal>
              <h2 className="label-text mb-6">The Challenge</h2>
              <h3 className="section-title mb-8">Stop fighting your software. <br /> Start growing your business.</h3>
              <div className="space-y-6">
                {[
                  "Legacy systems are slow, clunky, and prone to errors.",
                  "Inventory management shouldn't take hours of manual work.",
                  "Your data belongs to you—not a server in the cloud.",
                  "Retail employees deserve an interface they actually enjoy using."
                ].map((text, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="bg-destructive/10 p-1 rounded-full mt-1">
                      <X className="h-4 w-4 text-destructive" />
                    </div>
                    <p className="body-text text-foreground/80">{text}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <div className="bg-card rounded-[3rem] p-12 border border-primary/10 shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
                <h4 className="text-3xl font-black mb-8 text-primary">The Emerald Solution</h4>
                <div className="space-y-8">
                  {[
                    { icon: Zap, title: "Instant Performance", desc: "Native speed for every transaction." },
                    { icon: ShieldCheck, title: "Absolute Security", desc: "Local-first data with zero-trust encryption." },
                    { icon: BarChart3, title: "Deep Insights", desc: "Predictive analytics for your inventory." }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-6 group">
                      <div className="bg-primary/10 p-4 rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors duration-500">
                        <item.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h5 className="font-bold text-xl mb-1">{item.title}</h5>
                        <p className="text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Core Features Bento Grid */}
      <section id="features" className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="text-center mb-24">
            <ScrollReveal>
              <h2 className="label-text mb-4">Master Every Module</h2>
              <h3 className="section-title mb-6">Sophisticated tools for sophisticated stores.</h3>
              <p className="body-text max-w-2xl mx-auto">We've spent thousands of hours talking to bookstore owners to build the features that actually matter.</p>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 auto-rows-[350px]">
            <motion.div whileHover={{ y: -10 }} className="md:col-span-2 bg-card border border-primary/5 rounded-[2.5rem] p-12 relative overflow-hidden group">
              <ScrollReveal>
                <div className="flex flex-col h-full justify-between z-10 relative">
                  <div>
                    <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-8">
                      <ShoppingCart className="h-8 w-8 text-primary" />
                    </div>
                    <h4 className="text-3xl font-black mb-4 tracking-tighter">Hyper-Fast Checkout Engine</h4>
                    <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                      Process complex bills with multiple discounts, tax configurations, and payment methods in under 2 seconds. Our optimized POS engine is built for the rush hour.
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <Badge variant="secondary" className="px-4 py-2 rounded-full text-white">Barcodes</Badge>
                    <Badge variant="secondary" className="px-4 py-2 rounded-full text-white">Held Bills</Badge>
                    <Badge variant="secondary" className="px-4 py-2 rounded-full text-white">Coupons</Badge>
                  </div>
                </div>
                <div className="absolute right-[-5%] bottom-[-5%] w-[40%] h-full bg-primary/5 rounded-full blur-[80px] group-hover:bg-primary/10 transition-colors duration-1000" />
              </ScrollReveal>
            </motion.div>

            <motion.div whileHover={{ y: -10 }} className="bg-secondary rounded-[2.5rem] p-12 border border-primary/5 flex flex-col justify-between">
              <ScrollReveal>
                <div className="bg-accent/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-8">
                  <Database className="h-8 w-8 text-accent" />
                </div>
                <h4 className="text-2xl font-black mb-4 tracking-tighter">Restock Intelligence</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Automatic low-stock alerts and smart reorder suggestions based on your sales velocity.
                </p>
              </ScrollReveal>
            </motion.div>

            <motion.div whileHover={{ y: -10 }} className="bg-card border border-primary/5 rounded-[2.5rem] p-12 flex flex-col justify-between">
              <ScrollReveal>
                <div className="bg-emerald-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-8">
                  <Users className="h-8 w-8 text-emerald-500" />
                </div>
                <h4 className="text-2xl font-black mb-4 tracking-tighter">Staff Harmony</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Granular permission sets for admins, managers, and cashiers. Track every action with detailed logs.
                </p>
              </ScrollReveal>
            </motion.div>

            <motion.div whileHover={{ y: -10 }} className="md:col-span-2 bg-gradient-to-br from-primary/10 to-transparent border border-primary/5 rounded-[2.5rem] p-12 flex flex-col md:flex-row items-center gap-12">
              <ScrollReveal>
                <div className="flex-1">
                  <div className="bg-primary w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-2xl shadow-primary/30">
                    <TrendingUp className="h-8 w-8 text-white" />
                  </div>
                  <h4 className="text-3xl font-black mb-4 tracking-tighter">Business Pulse</h4>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    Visual reports that show you exactly where your profit is coming from. Understand your best customers and trending categories instantly.
                  </p>
                </div>
              </ScrollReveal>
              <div className="flex-1 grid grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-24 bg-background/50 rounded-2xl border border-primary/10 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8 text-primary" />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Marquee */}
      <section id="testimonials" className="py-32 bg-secondary/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="label-text mb-4">User Stories</h2>
            <h3 className="section-title">Trusted by Boutique Bookstores</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { name: "The Alchemist's Nook", quote: "The emerald interface is just stunning. My staff picked it up in minutes, and our checkout speed has doubled.", rating: 5 },
              { name: "Paper & Ink Society", quote: "Finally, a POS that understands book variants and ISBNs properly. The inventory intelligence is a game changer.", rating: 5 },
              { name: "Harbor View Books", quote: "The local-first approach gives me peace of mind. No more worrying about internet outages during a sale.", rating: 5 }
            ].map((t, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="bg-card p-10 rounded-[2rem] border border-primary/5 shadow-xl hover:shadow-primary/5 transition-all">
                  <div className="flex gap-1 mb-6">
                    {[...Array(t.rating)].map((_, i) => <Star key={i} className="h-5 w-5 fill-accent text-accent" />)}
                  </div>
                  <p className="text-lg font-medium mb-8 leading-relaxed italic text-foreground/80">"{t.quote}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center font-bold text-primary">
                      {t.name[0]}
                    </div>
                    <span className="font-bold tracking-tight">{t.name}</span>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Global Reach / Stats */}
      <section className="py-24 border-y border-primary/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {[
              { label: "Daily Transactions", value: "2M+" },
              { label: "Bookstores Empowered", value: "8,500" },
              { label: "Developer Community", value: "500+" },
              { label: "System Uptime", value: "99.99%" }
            ].map((stat, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <p className="text-5xl font-black text-primary mb-3 tracking-tighter">{stat.value}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="support" className="py-32 relative">
        <div className="container mx-auto px-6">
          <div className="bg-card rounded-[3.5rem] border border-primary/10 overflow-hidden shadow-2xl">
            <div className="grid lg:grid-cols-2">
              <div className="p-16 lg:p-24 bg-primary text-white relative">
                <AbstractShape className="w-[400px] h-[400px] bg-white/10 top-[-20%] left-[-20%]" />
                <div className="relative z-10">
                  <h3 className="text-4xl md:text-5xl font-black mb-10 tracking-tighter leading-tight">Need expert <br /> guidance?</h3>
                  <p className="text-xl text-white/80 mb-12 max-w-sm leading-relaxed">
                    Our dedicated support team is available 24/7 to help you transition your store to the next level.
                  </p>
                  <div className="space-y-8">
                    <div className="flex items-center gap-6 group cursor-pointer">
                      <div className="bg-white/10 p-4 rounded-2xl group-hover:bg-white/20 transition-colors">
                        <Mail className="h-6 w-6" />
                      </div>
                      <span className="text-lg font-bold">hello@bookstorepos.com</span>
                    </div>
                    <div className="flex items-center gap-6 group cursor-pointer">
                      <div className="bg-white/10 p-4 rounded-2xl group-hover:bg-white/20 transition-colors">
                        <Phone className="h-6 w-6" />
                      </div>
                      <span className="text-lg font-bold">+1 (888) EMERALD</span>
                    </div>
                    <div className="flex items-center gap-6 group cursor-pointer">
                      <div className="bg-white/10 p-4 rounded-2xl group-hover:bg-white/20 transition-colors">
                        <MapPin className="h-6 w-6" />
                      </div>
                      <span className="text-lg font-bold">New York • London • Tokyo</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-16 lg:p-24">
                <h4 className="text-2xl font-black mb-10 tracking-tighter">Send us a message</h4>
                <div className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">First Name</label>
                      <input className="w-full bg-secondary/50 border-none rounded-2xl p-5 focus:ring-2 ring-primary transition-all" placeholder="John" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Email Address</label>
                      <input className="w-full bg-secondary/50 border-none rounded-2xl p-5 focus:ring-2 ring-primary transition-all" placeholder="john@example.com" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Store Category</label>
                    <select className="w-full bg-secondary/50 border-none rounded-2xl p-5 focus:ring-2 ring-primary transition-all">
                      <option>Boutique Bookstore</option>
                      <option>Academic Library</option>
                      <option>Stationery Hub</option>
                      <option>Multi-chain Retail</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Message</label>
                    <textarea className="w-full bg-secondary/50 border-none rounded-2xl p-5 h-40 focus:ring-2 ring-primary transition-all" placeholder="How can we help you today?" />
                  </div>
                  <Button size="xl" className="w-full rounded-2xl h-16 text-lg font-black shadow-xl shadow-primary/20">
                    Send Message
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background py-32 border-t border-primary/5">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-20 mb-32">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-10">
                <div className="bg-primary p-2.5 rounded-xl">
                  <BookOpen className="h-6 w-6 text-primary-foreground" />
                </div>
                <span className="text-2xl font-bold tracking-tighter">BookStore<span className="text-primary italic">POS</span></span>
              </div>
              <p className="text-xl text-muted-foreground max-w-sm leading-relaxed font-medium">
                The most advanced point of sale system ever created for the literary world. Designed for the bookstores of tomorrow.
              </p>
              <div className="flex gap-6 mt-12">
                {[MessageSquare, Globe, Headphones].map((Icon, i) => (
                  <div key={i} className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center hover:bg-primary hover:text-white transition-all cursor-pointer">
                    <Icon className="h-5 w-5" />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h5 className="font-black mb-10 text-xs uppercase tracking-[0.3em] text-primary">Core Modules</h5>
              <ul className="space-y-6 text-lg font-bold text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">POS Billing</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Inventory AI</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Staff Logs</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Analytics Hub</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-black mb-10 text-xs uppercase tracking-[0.3em] text-primary">Trust & Legal</h5>
              <ul className="space-y-6 text-lg font-bold text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Data Privacy</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Security Audit</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms of Use</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-16 border-t border-primary/5 gap-8 text-muted-foreground">
            <p className="text-sm font-bold">© 2026 BookStore POS. Handcrafted for excellence.</p>
            <div className="flex gap-10 text-[10px] font-black tracking-[0.3em]">
              <span className="hover:text-primary transition-colors cursor-pointer">TWITTER</span>
              <span className="hover:text-primary transition-colors cursor-pointer">INSTAGRAM</span>
              <span className="hover:text-primary transition-colors cursor-pointer">LINKEDIN</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const Badge = ({ children, variant = "primary", className = "" }: { children: React.ReactNode, variant?: string, className?: string }) => (
  <span className={`text-[10px] font-black uppercase tracking-widest ${variant === "primary" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"} ${className}`}>
    {children}
  </span>
);

export default Landing;
