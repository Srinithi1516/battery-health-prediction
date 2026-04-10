import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Battery, Activity, Thermometer, Zap, RotateCcw, LogOut, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { predictBatteryHealth, savePrediction, getHistory, type PredictionResult } from "@/lib/battery";
import { toast } from "sonner";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function HealthGauge({ health, status }: { health: number; status: string }) {
  const color = status === "Good" ? "text-health-good" : status === "Moderate" ? "text-health-moderate" : "text-health-critical";
  const bg = status === "Good" ? "bg-health-good/10" : status === "Moderate" ? "bg-health-moderate/10" : "bg-health-critical/10";
  return (
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`rounded-2xl ${bg} p-8 flex flex-col items-center justify-center`}>
      <span className={`font-heading text-6xl font-bold ${color}`}>{health}%</span>
      <span className={`text-sm font-medium mt-2 ${color}`}>{status}</span>
      <span className="text-xs text-muted-foreground mt-1">Battery Health</span>
    </motion.div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [voltage, setVoltage] = useState("3.7");
  const [current, setCurrent] = useState("1.2");
  const [temperature, setTemperature] = useState("25");
  const [chargeCycles, setChargeCycles] = useState("200");
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<PredictionResult[]>(getHistory);

  const handlePredict = () => {
    const v = parseFloat(voltage), c = parseFloat(current), t = parseFloat(temperature), cy = parseInt(chargeCycles);
    if ([v, c, t, cy].some(isNaN)) { toast.error("Please enter valid numbers"); return; }
    const pred = predictBatteryHealth({ voltage: v, current: c, temperature: t, chargeCycles: cy });
    savePrediction(pred);
    setResult(pred);
    setHistory(getHistory());
    toast.success(`Health: ${pred.health}% — ${pred.status}`);
  };

  const trendData = [...history].reverse().slice(-10).map((h, i) => ({
    name: `#${i + 1}`,
    health: h.health,
  }));

  const barData = result ? [
    { name: "Voltage", value: result.inputs.voltage },
    { name: "Current", value: result.inputs.current },
    { name: "Temp", value: result.inputs.temperature },
    { name: "Cycles", value: result.inputs.chargeCycles / 10 },
  ] : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <nav className="flex items-center justify-between px-6 py-3 border-b border-border max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Battery className="h-5 w-5 text-primary" />
          <span className="font-heading font-semibold text-foreground">Battery Guardian</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}><Home className="h-4 w-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => { localStorage.removeItem("sbg_user"); navigate("/"); }}><LogOut className="h-4 w-4" /></Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Form */}
          <div className="rounded-xl bg-card p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" /> Battery Parameters
            </h2>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Voltage (V)</Label>
                <Input value={voltage} onChange={e => setVoltage(e.target.value)} type="number" step="0.1" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Current (A)</Label>
                <Input value={current} onChange={e => setCurrent(e.target.value)} type="number" step="0.1" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Temperature (°C)</Label>
                <Input value={temperature} onChange={e => setTemperature(e.target.value)} type="number" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Charge Cycles</Label>
                <Input value={chargeCycles} onChange={e => setChargeCycles(e.target.value)} type="number" className="mt-1" />
              </div>
              <Button onClick={handlePredict} className="w-full mt-2">
                <Activity className="h-4 w-4 mr-2" /> Predict Health
              </Button>
            </div>
          </div>

          {/* Result */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <HealthGauge health={result.health} status={result.status} />
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-card p-4 shadow-[var(--shadow-card)]">
                        <p className="text-xs text-muted-foreground">Total Predictions</p>
                        <p className="font-heading text-2xl font-bold text-foreground">{history.length}</p>
                      </div>
                      <div className="rounded-xl bg-card p-4 shadow-[var(--shadow-card)]">
                        <p className="text-xs text-muted-foreground">Last Result</p>
                        <p className="font-heading text-2xl font-bold text-foreground">{result.health}%</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-card p-4 shadow-[var(--shadow-card)]">
                      <p className="text-xs text-muted-foreground mb-1">Recommendation</p>
                      <p className="text-sm text-foreground">{result.recommendation}</p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="empty" className="rounded-xl bg-card p-12 shadow-[var(--shadow-card)] text-center">
                  <Battery className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">Enter battery parameters and click Predict to see results</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Charts */}
            {result && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-xl bg-card p-5 shadow-[var(--shadow-card)]">
                  <h3 className="font-heading text-sm font-semibold text-foreground mb-3">Health Trend</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip />
                      <Line type="monotone" dataKey="health" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="rounded-xl bg-card p-5 shadow-[var(--shadow-card)]">
                  <h3 className="font-heading text-sm font-semibold text-foreground mb-3">Input Parameters</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                      <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                      <Tooltip />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-semibold text-foreground flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-primary" /> Prediction History
              </h2>
            </div>
            <div className="rounded-xl bg-card shadow-[var(--shadow-card)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Date</th>
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Voltage</th>
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Current</th>
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Temp</th>
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Cycles</th>
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Health</th>
                      <th className="text-left p-3 text-xs text-muted-foreground font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 10).map((h, i) => {
                      const statusColor = h.status === "Good" ? "text-health-good" : h.status === "Moderate" ? "text-health-moderate" : "text-health-critical";
                      return (
                        <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                          <td className="p-3 text-foreground">{new Date(h.timestamp).toLocaleDateString()}</td>
                          <td className="p-3 text-foreground">{h.inputs.voltage}V</td>
                          <td className="p-3 text-foreground">{h.inputs.current}A</td>
                          <td className="p-3 text-foreground">{h.inputs.temperature}°C</td>
                          <td className="p-3 text-foreground">{h.inputs.chargeCycles}</td>
                          <td className="p-3 font-semibold text-foreground">{h.health}%</td>
                          <td className={`p-3 font-medium ${statusColor}`}>{h.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
