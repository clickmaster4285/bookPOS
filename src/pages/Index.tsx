import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  BarChart3,
  Users,
  Package,
  CreditCard,
  TrendingUp,
  Shield,
  Zap,
  Star,
  ArrowRight,
  CheckCircle,
  BookOpen,
  Calculator,
  Receipt,
  Store,
  Mail,
  Phone,
  MapPin,
  Clock
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const salesData = [
  { month: "Jan", sales: 12000 }, { month: "Feb", sales: 15000 }, { month: "Mar", sales: 18000 },
  { month: "Apr", sales: 22000 }, { month: "May", sales: 25000 }, { month: "Jun", sales: 28000 },
];

const inventoryData = [
  { name: "Fiction", value: 35, color: "#005249" },
  { name: "Non-Fiction", value: 25, color: "#00A878" },
  { name: "Textbooks", value: 20, color: "#FFD700" },
  { name: "Magazines", value: 20, color: "#6B7280" },
];

const FloatingShape = ({ delay = 0 }: { delay?: number }) => (
  <motion.div
    className="absolute rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 blur-xl"
    style={{
      width: Math.random() * 200 + 100,
      height: Math.random() * 200 + 100,
      left: Math.random() * 100 + "%",
      top: Math.random() * 100 + "%",
    }}
    animate={{
      x: [0, 30, 0],
      y: [0, -30, 0],
      rotate: [0, 180, 360],
    }}
    transition={{
      duration: 20 + Math.random() * 10,
      repeat: Infinity,
      delay,
    }}
  />
);

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Floating Shapes */}
      <FloatingShape delay={0} />
      <FloatingShape delay={2} />
      <FloatingShape delay={4} />

      {/* Hero Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="mb-6 bg-accent text-accent-foreground px-4 py-2 text-sm font-medium">
              ✨ Premium Bookstore POS Software
            </Badge>
            <h1 className="text-heading-1 font-heading text-primary mb-6">
              Midnight Emerald POS
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Transform your bookstore with intelligent inventory management, smart billing, and real-time analytics. Built for modern booksellers.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 max-w-md mx-auto mb-8"
          >
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">$45,230</div>
                <div className="text-sm text-muted-foreground">Today's Sales</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-secondary">127</div>
                <div className="text-sm text-muted-foreground">Transactions</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-4 text-lg font-semibold"
              onClick={() => navigate("/pos")}
            >
              Start Selling Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8 py-4 text-lg"
              onClick={() => navigate("/products")}
            >
              View Demo
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid */}
      <section className="py-24 px-6 bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed specifically for bookstore operations
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: ShoppingCart,
                title: "Smart Billing",
                description: "Intelligent discount engine with 6+ types, tax calculations, and receipt generation",
                color: "text-primary"
              },
              {
                icon: Package,
                title: "Real-time Inventory",
                description: "Track stock levels, variants, suppliers, and automated reorder suggestions",
                color: "text-secondary"
              },
              {
                icon: Users,
                title: "Employee Roles",
                description: "Role-based permissions for Admin, Manager, Cashier, and Stock Clerk positions",
                color: "text-accent"
              },
              {
                icon: BarChart3,
                title: "Analytics Dashboard",
                description: "Sales reports, inventory insights, and performance metrics at your fingertips",
                color: "text-primary"
              },
              {
                icon: Shield,
                title: "Activity Tracking",
                description: "Complete audit trail of all transactions and inventory changes",
                color: "text-secondary"
              },
              {
                icon: Zap,
                title: "Fast Performance",
                description: "Lightning-fast checkout process with hold bills and customer loyalty",
                color: "text-accent"
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group"
              >
                <Card className="h-full backdrop-blur-sm bg-white/5 border-white/10 hover:border-primary/30 transition-all duration-300">
                  <CardContent className="p-8">
                    <feature.icon className={`h-12 w-12 ${feature.color} mb-4 group-hover:scale-110 transition-transform`} />
                    <h3 className="text-xl font-semibold mb-3 text-foreground">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Intelligence */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Live Intelligence
            </h2>
            <p className="text-lg text-muted-foreground">
              Real-time insights to optimize your bookstore operations
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Card className="backdrop-blur-sm bg-white/5 border-white/10">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold mb-6 text-foreground">Monthly Sales Trend</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 9% 46%)" opacity={0.3} />
                      <XAxis dataKey="month" stroke="hsl(220 9% 46%)" />
                      <YAxis stroke="hsl(220 9% 46%)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(220 13% 18%)',
                          border: '1px solid hsl(220 9% 46%)',
                          borderRadius: '8px'
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        stroke="#00A878"
                        strokeWidth={3}
                        dot={{ fill: '#00A878', strokeWidth: 2, r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Card className="backdrop-blur-sm bg-white/5 border-white/10">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold mb-6 text-foreground">Inventory Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={inventoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {inventoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-4 mt-4">
                    {inventoryData.map((item) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm text-muted-foreground">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes with our intuitive setup process
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Setup Your Store",
                description: "Add your products, set up suppliers, and configure your discount rules in our easy-to-use dashboard.",
                icon: Store
              },
              {
                step: "02",
                title: "Start Selling",
                description: "Use our lightning-fast POS interface to process transactions, apply discounts, and manage inventory.",
                icon: ShoppingCart
              },
              {
                step: "03",
                title: "Grow & Analyze",
                description: "Track performance with detailed analytics, manage customer loyalty, and optimize your operations.",
                icon: TrendingUp
              }
            ].map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="text-center"
              >
                <div className="relative">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="mx-auto mb-6 w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center"
                  >
                    <step.icon className="h-10 w-10 text-primary" />
                  </motion.div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center font-bold text-sm">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Trusted by Bookstores Worldwide
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of booksellers who have transformed their operations
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "10,000+", label: "Booksellers" },
              { number: "500K+", label: "Transactions" },
              { number: "$50M+", label: "Revenue Processed" },
              { number: "99.9%", label: "Uptime" }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-heading-1 font-heading text-primary mb-2">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Deep-Dive */}
      <section className="py-24 px-6 bg-gradient-to-b from-muted/20 to-background">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-muted-foreground">
              Every tool you need to run a successful bookstore
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Calculator, title: "Smart Billing", desc: "Multi-level discounts, tax handling" },
              { icon: BookOpen, title: "Book Management", desc: "ISBN tracking, categories, variants" },
              { icon: Users, title: "Customer Loyalty", desc: "Points system, credit balance" },
              { icon: Receipt, title: "POS Terminal", desc: "Fast checkout, receipt printing" },
              { icon: Store, title: "Multi-Store", desc: "Terminal management, transfers" },
              { icon: TrendingUp, title: "Reports", desc: "Sales analytics, profit margins" },
              { icon: Package, title: "Suppliers", desc: "Purchase orders, auto-restock" },
              { icon: Shield, title: "Security", desc: "Role permissions, audit logs" }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{
                  y: -10,
                  boxShadow: "0 20px 40px rgba(0, 82, 73, 0.1)"
                }}
                className="group cursor-pointer"
              >
                <Card className="h-full backdrop-blur-sm bg-white/5 border-white/10 hover:border-primary/30 transition-all duration-300">
                  <CardContent className="p-6 text-center">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="mx-auto mb-4 p-3 rounded-full bg-primary/10 w-fit"
                    >
                      <feature.icon className="h-8 w-8 text-primary group-hover:text-secondary transition-colors" />
                    </motion.div>
                    <h3 className="font-semibold mb-2 text-foreground">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-muted-foreground">
              Everything you need to know about Midnight Emerald POS
            </p>
          </motion.div>

          <div className="space-y-6">
            {[
              {
                question: "How long does setup take?",
                answer: "Most bookstores are up and running within 30 minutes. Our guided setup wizard walks you through adding products, configuring discounts, and setting up employee roles."
              },
              {
                question: "Is my data secure?",
                answer: "Absolutely. All data is stored locally on your device with optional cloud backup. We never store sensitive payment information and use industry-standard encryption."
              },
              {
                question: "Can I use it offline?",
                answer: "Yes! Midnight Emerald POS works completely offline. All transactions and inventory updates sync when you're back online."
              },
              {
                question: "What payment methods are supported?",
                answer: "We support all major payment methods including cash, credit cards, digital wallets, and customer credit accounts."
              },
              {
                question: "Do you offer customer support?",
                answer: "Yes! We provide 24/7 email support, comprehensive documentation, and video tutorials. Premium support plans include phone assistance."
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="backdrop-blur-sm bg-white/5 border-white/10">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-3 text-foreground">{faq.question}</h3>
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Trusted by Bookstores
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of booksellers using Midnight Emerald POS
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "This POS system transformed our bookstore operations. Sales increased by 40% in the first quarter.",
                author: "Sarah Johnson",
                role: "Owner, Literary Haven Books",
                rating: 5
              },
              {
                quote: "The inventory management is incredible. We never run out of stock anymore, and our customers love it.",
                author: "Michael Chen",
                role: "Manager, Page Turner Books",
                rating: 5
              },
              {
                quote: "Best investment we've made. The analytics help us understand exactly what our customers want.",
                author: "Emma Rodriguez",
                role: "CEO, Boundless Books",
                rating: 5
              }
            ].map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <Card className="h-full backdrop-blur-sm bg-white/5 border-white/10">
                  <CardContent className="p-8">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                      ))}
                    </div>
                    <blockquote className="text-foreground mb-6 italic">
                      "{testimonial.quote}"
                    </blockquote>
                    <div>
                      <div className="font-semibold text-foreground">{testimonial.author}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 px-6 bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-heading-2 font-heading text-primary mb-4">
              Get In Touch
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Ready to transform your bookstore? Our team is here to help you get started.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold mb-4 text-foreground">Contact Information</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Mail className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">Email</div>
                        <div className="text-muted-foreground">support@midnightemerald.com</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Phone className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">Phone</div>
                        <div className="text-muted-foreground">+1 (555) 123-4567</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <MapPin className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">Address</div>
                        <div className="text-muted-foreground">123 Book Street, Reading City, RC 12345</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">Support Hours</div>
                        <div className="text-muted-foreground">Mon-Fri: 9AM-6PM EST</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-foreground">Why Choose Us?</h3>
                  <div className="space-y-3">
                    {[
                      "Free 30-day trial",
                      "24/7 email support",
                      "No setup fees",
                      "Cancel anytime"
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-secondary flex-shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Card className="backdrop-blur-sm bg-white/5 border-white/10">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold mb-6 text-foreground">Send us a Message</h3>
                  <form className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2 text-foreground">First Name</label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="John"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2 text-foreground">Last Name</label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Email</label>
                      <input
                        type="email"
                        className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="john@bookstore.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Store Name</label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Literary Haven Books"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-foreground">Message</label>
                      <textarea
                        rows={4}
                        className="w-full px-4 py-3 bg-background border border-input rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                        placeholder="Tell us about your bookstore and how we can help..."
                      />
                    </div>
                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3">
                      Send Message
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 bg-gradient-to-r from-primary via-secondary to-accent">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-heading-2 font-heading text-white mb-6">
              Ready to Transform Your Bookstore?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join the modern booksellers who have upgraded to Midnight Emerald POS. Start selling smarter today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-4 text-lg font-semibold shadow-lg"
                onClick={() => navigate("/pos")}
              >
                Get Started Free
                <CheckCircle className="ml-2 h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white hover:text-primary px-8 py-4 text-lg"
                onClick={() => navigate("/settings")}
              >
                Learn More
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-heading font-semibold mb-4 text-primary">Midnight Emerald POS</h3>
              <p className="text-muted-foreground mb-4">
                Premium point-of-sale software designed specifically for bookstores. Transform your operations with intelligent inventory management and smart billing.
              </p>
              <div className="flex space-x-4">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Integrations</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Status</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">About</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Press</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-muted-foreground/20 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-muted-foreground text-sm">
                © 2024 Midnight Emerald POS. All rights reserved.
              </p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Privacy Policy</a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Terms of Service</a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Cookie Policy</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
