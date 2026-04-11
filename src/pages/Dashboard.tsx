import { useState, useMemo } from "react";
import { dashboardStats, buildings } from "@/data/mockData";
import { DollarSign, Building2, AlertTriangle, TrendingUp, Waves } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

// ── Damage calculator constants ────────────────────────────────────────────
const BASE_FLOOD_LEVEL   = 1.0;   // metres — base reference level
const BASE_DAMAGE        = 154_440_000; // PKR at 1 m flood
const STEP_SIZE          = 0.5;   // metres per step
const INCREASE_PER_STEP  = 0.20;  // 20 % more per 0.5 m

/** Compound 20 % increase for every 0.5 m above 1 m */
function calcFloodDamage(floodM: number): number {
  if (floodM <= 0) return 0;
  if (floodM <= BASE_FLOOD_LEVEL) {
    // Linear ramp from 0 → BASE_DAMAGE between 0 m and 1 m
    return Math.round(BASE_DAMAGE * (floodM / BASE_FLOOD_LEVEL));
  }
  const steps = (floodM - BASE_FLOOD_LEVEL) / STEP_SIZE;
  return Math.round(BASE_DAMAGE * Math.pow(1 + INCREASE_PER_STEP, steps));
}

function formatPKR(v: number) {
  if (v >= 1_000_000_000) return `PKR ${(v / 1_000_000_000).toFixed(2)} B`;
  if (v >= 1_000_000)     return `PKR ${(v / 1_000_000).toFixed(2)} M`;
  return `PKR ${v.toLocaleString()}`;
}

// ── Static data ────────────────────────────────────────────────────────────
const statCards = [
  {
    label: "Total Estimated Damage (1 m flood)",
    value: `PKR ${dashboardStats.totalDamage.toLocaleString()}`,
    icon: DollarSign,
    accent: "text-primary",
  },
  {
    label: "Buildings Affected",
    value: dashboardStats.totalBuildings,
    icon: Building2,
    accent: "text-primary",
  },
  {
    label: "High Risk Buildings",
    value: dashboardStats.highRisk,
    icon: AlertTriangle,
    accent: "text-risk-high",
  },
  {
    label: "Risk Distribution",
    value: `${dashboardStats.highRisk}H / ${dashboardStats.mediumRisk}M / ${dashboardStats.lowRisk}L`,
    icon: TrendingUp,
    accent: "text-primary",
  },
];

const pieData = [
  { name: "High",   value: dashboardStats.highRisk,   color: "#ff4444" },
  { name: "Medium", value: dashboardStats.mediumRisk,  color: "#ffaa00" },
  { name: "Low",    value: dashboardStats.lowRisk,     color: "#4488ff" },
];

const barData = dashboardStats.byArea.map((a) => ({
  name: a.area, damage: a.damage, buildings: a.count,
}));

// Build projection rows: 0.5 m → 12 m in 0.5 m steps
const projectionRows = Array.from({ length: 24 }, (_, i) => {
  const level = parseFloat(((i + 1) * 0.5).toFixed(1));
  return { level, damage: calcFloodDamage(level) };
});

// ── Component ──────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [floodLevel, setFloodLevel] = useState(1.0);

  const currentDamage  = useMemo(() => calcFloodDamage(floodLevel), [floodLevel]);
  const increaseVsBase = floodLevel > BASE_FLOOD_LEVEL
    ? (((currentDamage - BASE_DAMAGE) / BASE_DAMAGE) * 100).toFixed(1)
    : null;

  return (
    <div className="min-h-screen pt-16 grid-overlay">
      <div className="container mx-auto px-6 py-8 space-y-8">

        {/* ── Page title ── */}
        <div>
          <h1 className="font-display text-2xl tracking-wider neon-text">DASHBOARD</h1>
          <p className="text-sm text-muted-foreground mt-1">Flood damage analytics &amp; assessment</p>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, accent }) => (
            <div key={label}
              className="glass-panel neon-border rounded-xl p-5 hover:bg-primary/5 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-3">
                <Icon className={`w-5 h-5 ${accent}`} />
              </div>
              <div className={`text-2xl font-bold font-display tracking-wide ${accent}`}>{value}</div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* ══════════════════════════════════════════════
            FLOOD DAMAGE CALCULATOR
           ══════════════════════════════════════════════ */}
        <div className="glass-panel neon-border rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Waves className="w-5 h-5 text-primary animate-pulse" />
            <h3 className="font-display text-sm tracking-wider neon-text">
              FLOOD DAMAGE CALCULATOR
            </h3>
          </div>

          {/* Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Flood height</span>
              <span className="font-display text-primary text-base font-bold">
                {floodLevel.toFixed(1)} m
              </span>
            </div>

            <input
              type="range"
              min={0.5}
              max={12}
              step={0.5}
              value={floodLevel}
              onChange={(e) => setFloodLevel(parseFloat(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />

            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>0.5 m</span>
              <span>3 m</span>
              <span>6 m</span>
              <span>9 m</span>
              <span>12 m</span>
            </div>
          </div>

          {/* Live damage display */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Big damage number */}
            <div className="sm:col-span-2 glass-panel rounded-xl p-5 border border-primary/20">
              <div className="text-xs text-muted-foreground mb-1">
                Estimated total damage at {floodLevel.toFixed(1)} m flood
              </div>
              <div className="font-display text-3xl font-bold text-red-400 break-all">
                {formatPKR(currentDamage)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                PKR {currentDamage.toLocaleString()}
              </div>
            </div>

            {/* Stats column */}
            <div className="space-y-3">
              <div className="glass-panel rounded-lg p-3 border border-border/40">
                <div className="text-[10px] text-muted-foreground">Base (1 m)</div>
                <div className="text-sm font-semibold text-primary mt-0.5">
                  PKR 154,440,000
                </div>
              </div>
              <div className="glass-panel rounded-lg p-3 border border-border/40">
                <div className="text-[10px] text-muted-foreground">
                  {floodLevel > BASE_FLOOD_LEVEL
                    ? `Increase vs. base (+${((floodLevel - 1) / 0.5).toFixed(0)} steps)`
                    : "Increase vs. base"}
                </div>
                <div className={`text-sm font-semibold mt-0.5 ${increaseVsBase ? "text-red-400" : "text-muted-foreground"}`}>
                  {increaseVsBase ? `+${increaseVsBase}%` : "—"}
                </div>
              </div>
              <div className="glass-panel rounded-lg p-3 border border-border/40">
                <div className="text-[10px] text-muted-foreground">Rule</div>
                <div className="text-sm font-semibold text-amber-400 mt-0.5">
                  +20% per 0.5 m
                </div>
              </div>
            </div>
          </div>

          {/* Projection table */}
          <div>
            <h4 className="font-display text-[11px] tracking-wider text-muted-foreground mb-3">
              DAMAGE PROJECTION TABLE
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border">
                    <th className="pb-2 pr-4 font-medium">Flood Height</th>
                    <th className="pb-2 pr-4 font-medium">Steps above 1 m</th>
                    <th className="pb-2 pr-4 font-medium">Multiplier</th>
                    <th className="pb-2 text-right font-medium">Estimated Damage (PKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {projectionRows.map(({ level, damage }) => {
                    const isActive = level === floodLevel;
                    const steps    = level > 1 ? Math.round((level - 1) / 0.5) : 0;
                    const multi    = level > 1
                      ? Math.pow(1.2, steps).toFixed(3)
                      : level === 1 ? "1.000" : `${(level).toFixed(1)}×base`;

                    return (
                      <tr
                        key={level}
                        className={`border-b border-border/30 transition-colors ${
                          isActive
                            ? "bg-primary/15 text-primary"
                            : "hover:bg-primary/5 text-muted-foreground"
                        }`}
                      >
                        <td className={`py-2 pr-4 font-display font-semibold ${isActive ? "text-primary" : ""}`}>
                          {level.toFixed(1)} m
                          {isActive && (
                            <span className="ml-2 text-[9px] bg-primary/20 text-primary
                              px-1.5 py-0.5 rounded-full border border-primary/30">
                              ← selected
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-4">
                          {level > 1 ? `+${steps}` : level === 1 ? "base" : "—"}
                        </td>
                        <td className="py-2 pr-4">
                          {level > 1 ? `×${multi}` : level < 1 ? `×${(level).toFixed(2)}` : "×1.000"}
                        </td>
                        <td className={`py-2 text-right font-medium tabular-nums ${
                          isActive ? "text-red-400 font-bold" : ""
                        }`}>
                          {damage.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── Charts row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel neon-border rounded-xl p-6">
            <h3 className="font-display text-xs tracking-wider neon-text mb-4">
              DAMAGE COST BY AREA
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2a3a" />
                <XAxis dataKey="name" tick={{ fill: "#7aa", fontSize: 11 }} />
                <YAxis tick={{ fill: "#7aa", fontSize: 11 }}
                  tickFormatter={(v) => `PKR ${(v / 1_000_000).toFixed(0)}M`} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(222 40% 10% / 0.9)",
                    border: "1px solid hsl(185 100% 50% / 0.3)",
                    borderRadius: "8px", color: "#e0f0ff", fontSize: 12,
                  }}
                  formatter={(value: number) => [`PKR ${value.toLocaleString()}`, "Damage"]}
                />
                <Bar dataKey="damage" fill="#00cccc" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-panel neon-border rounded-xl p-6">
            <h3 className="font-display text-xs tracking-wider neon-text mb-4">
              RISK DISTRIBUTION
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%"
                  innerRadius={60} outerRadius={90} dataKey="value" stroke="none">
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(222 40% 10% / 0.9)",
                    border: "1px solid hsl(185 100% 50% / 0.3)",
                    borderRadius: "8px", color: "#e0f0ff", fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Buildings table ── */}
        <div className="glass-panel neon-border rounded-xl p-6">
          <h3 className="font-display text-xs tracking-wider neon-text mb-4">
            BUILDING DETAILS
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-3 pr-4">Building</th>
                  <th className="pb-3 pr-4">Area</th>
                  <th className="pb-3 pr-4">Risk</th>
                  <th className="pb-3 text-right">Est. Damage</th>
                </tr>
              </thead>
              <tbody>
                {buildings.map((b) => (
                  <tr key={b.id}
                    className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                    <td className="py-3 pr-4 text-foreground">{b.name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">Sector {b.sector}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase"
                        style={{
                          color: b.riskLevel === "high" ? "#ff4444"
                            : b.riskLevel === "medium" ? "#ffaa00" : "#4488ff",
                          background: b.riskLevel === "high" ? "#ff444420"
                            : b.riskLevel === "medium" ? "#ffaa0020" : "#4488ff20",
                        }}
                      >
                        {b.riskLevel}
                      </span>
                    </td>
                    <td className="py-3 text-right text-foreground font-medium">
                      PKR {b.estimatedDamage.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
