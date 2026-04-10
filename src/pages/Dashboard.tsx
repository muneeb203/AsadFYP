import { dashboardStats, buildings } from "@/data/mockData";
import { DollarSign, Building2, AlertTriangle, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const statCards = [
  {
    label: "Total Estimated Damage",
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
  { name: "High", value: dashboardStats.highRisk, color: "#ff4444" },
  { name: "Medium", value: dashboardStats.mediumRisk, color: "#ffaa00" },
  { name: "Low", value: dashboardStats.lowRisk, color: "#4488ff" },
];

const barData = dashboardStats.byArea.map((a) => ({
  name: a.area,
  damage: a.damage,
  buildings: a.count,
}));

const Dashboard = () => {
  return (
    <div className="min-h-screen pt-16 grid-overlay">
      <div className="container mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="font-display text-2xl tracking-wider neon-text">DASHBOARD</h1>
          <p className="text-sm text-muted-foreground mt-1">Flood damage analytics overview</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, accent }) => (
            <div
              key={label}
              className="glass-panel neon-border rounded-xl p-5 hover:bg-primary/5 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-3">
                <Icon className={`w-5 h-5 ${accent}`} />
              </div>
              <div className={`text-2xl font-bold font-display tracking-wide ${accent}`}>
                {value}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar chart */}
          <div className="glass-panel neon-border rounded-xl p-6">
            <h3 className="font-display text-xs tracking-wider neon-text mb-4">
              DAMAGE COST BY AREA
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2a3a" />
                <XAxis dataKey="name" tick={{ fill: "#7aa", fontSize: 11 }} />
                <YAxis tick={{ fill: "#7aa", fontSize: 11 }} tickFormatter={(v) => `PKR ${(v / 1000000).toFixed(1)}M`} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(222 40% 10% / 0.9)",
                    border: "1px solid hsl(185 100% 50% / 0.3)",
                    borderRadius: "8px",
                    color: "#e0f0ff",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [`PKR ${value.toLocaleString()}`, "Damage"]}
                />
                <Bar dataKey="damage" fill="#00cccc" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div className="glass-panel neon-border rounded-xl p-6">
            <h3 className="font-display text-xs tracking-wider neon-text mb-4">
              RISK DISTRIBUTION
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(222 40% 10% / 0.9)",
                    border: "1px solid hsl(185 100% 50% / 0.3)",
                    borderRadius: "8px",
                    color: "#e0f0ff",
                    fontSize: 12,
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

        {/* Buildings table */}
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
                  <tr key={b.id} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                    <td className="py-3 pr-4 text-foreground">{b.name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">Sector {b.sector}</td>
                    <td className="py-3 pr-4">
                      <span
                        className="px-2 py-0.5 rounded text-xs font-semibold uppercase"
                        style={{
                          color: b.riskLevel === "high" ? "#ff4444" : b.riskLevel === "medium" ? "#ffaa00" : "#4488ff",
                          background:
                            b.riskLevel === "high"
                              ? "#ff444420"
                              : b.riskLevel === "medium"
                              ? "#ffaa0020"
                              : "#4488ff20",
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
