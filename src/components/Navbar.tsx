import { NavLink } from "react-router-dom";
import { Droplets, Map, LayoutDashboard, Home, Building2 } from "lucide-react";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/map", label: "Map Viewer", icon: Map },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/samples", label: "Sample Buildings", icon: Building2 },
];

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-6">
        <div className="flex items-center gap-3">
          <Droplets className="w-6 h-6 text-primary animate-pulse-glow" />
          <span className="font-display text-lg tracking-wider neon-text">
            FLOOD<span className="text-foreground">VISION</span>
          </span>
        </div>

        <div className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "neon-border neon-text bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
