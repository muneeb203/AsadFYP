import { useNavigate } from "react-router-dom";
import { ChevronDown, Waves, Shield, BarChart3 } from "lucide-react";
import HomeScene from "@/components/HomeScene";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pt-16 relative">
      {/* 3D Scene */}
      <div className="h-[70vh] relative">
        <HomeScene />
        {/* Overlay text */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
          <div className="text-center space-y-4">
            <h1 className="font-display text-4xl md:text-5xl tracking-wider neon-text">
              FLOOD IMPACT
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Real-time visualization and damage assessment for DHA area
            </p>
          </div>
        </div>
        {/* Scan line effect */}
        <div className="absolute inset-0 pointer-events-none scan-line" />
      </div>

      {/* Blinking Arrow */}
      <div className="flex justify-center py-6">
        <button
          onClick={() => navigate("/map")}
          className="flex flex-col items-center gap-2 text-primary animate-blink-arrow cursor-pointer transition-all hover:scale-110 group"
        >
          <span className="text-xs font-display tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
            EXPLORE MAP
          </span>
          <ChevronDown className="w-8 h-8" />
        </button>
      </div>

      {/* Feature cards */}
      <div className="container mx-auto px-6 pb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: Waves, title: "Flood Simulation", desc: "Watch water levels rise with real-time 3D animation" },
          { icon: Shield, title: "Risk Mapping", desc: "Color-coded zones showing vulnerability levels" },
          { icon: BarChart3, title: "Damage Assessment", desc: "Building-level cost estimation and analytics" },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="glass-panel neon-border rounded-xl p-6 hover:bg-primary/5 transition-all duration-300 group"
          >
            <Icon className="w-8 h-8 text-primary mb-4 group-hover:animate-pulse-glow" />
            <h3 className="font-display text-sm tracking-wider text-foreground mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
