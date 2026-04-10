import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Battery, Activity, Shield, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Battery, title: "Health Prediction", desc: "AI-powered battery health analysis using voltage, temperature, and cycle data." },
  { icon: Activity, title: "Real-time Monitoring", desc: "Track battery parameters and visualize trends with interactive charts." },
  { icon: Shield, title: "Smart Alerts", desc: "Color-coded status indicators for instant health assessment." },
  { icon: TrendingUp, title: "Trend Analysis", desc: "Historical tracking to identify degradation patterns over time." },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <Battery className="h-6 w-6 text-primary" />
          <span className="font-heading font-bold text-lg text-foreground">Smart Battery Guardian</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate("/login")}>Log in</Button>
          <Button onClick={() => navigate("/signup")}>Sign up</Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm text-accent-foreground mb-6">
            <Activity className="h-3.5 w-3.5" /> Hackathon Project 2026
          </div>
          <h1 className="font-heading text-5xl md:text-6xl font-bold text-foreground leading-tight max-w-3xl mx-auto">
            Predict Your Battery's <span className="text-primary">Health</span> Instantly
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
            Input battery parameters, get instant health predictions with visual insights and actionable recommendations.
          </p>
          <div className="mt-8 flex gap-3 justify-center">
            <Button size="lg" onClick={() => navigate("/dashboard")} className="px-8">
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/login")}>
              Log in
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
              className="rounded-xl bg-card p-6 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-shadow"
            >
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
