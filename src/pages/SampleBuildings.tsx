import { Building2 } from "lucide-react";

const samples = [
  {
    src: "/sample/Front view 2.jpg.jpeg",
    label: "Sample Residential House",
    description: "Typical low-rise residential structure used as a reference model for flood impact assessment in high-risk zones.",
    tag: "Residential",
    tagColor: "#ff4444",
  },
  {
    src: "/sample/92- F Farooq Final VIEW.jpg.jpeg",
    label: "Sample Commercial Plaza",
    description: "Mid-rise commercial plaza representing retail and office structures assessed for flood damage estimation.",
    tag: "Commercial",
    tagColor: "#ffaa00",
  },
];

const SampleBuildings = () => {
  return (
    <div className="min-h-screen pt-16 grid-overlay">
      <div className="container mx-auto px-6 py-10 space-y-10">

        {/* ── Header ── */}
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-primary" />
            <h1 className="font-display text-2xl tracking-wider neon-text">
              SAMPLE BUILDINGS
            </h1>
          </div>
          <p className="text-sm text-muted-foreground pl-9">
            Reference building models used for flood impact and damage assessment
          </p>
        </div>

        {/* ── Cards grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {samples.map((item) => (
            <div
              key={item.label}
              className="glass-panel neon-border rounded-2xl overflow-hidden
                hover:bg-primary/5 transition-all duration-300 group"
            >
              {/* Image */}
              <div className="relative w-full bg-background/60 overflow-hidden"
                style={{ height: "320px" }}>
                <img
                  src={item.src}
                  alt={item.label}
                  className="w-full h-full object-cover object-center
                    group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                {/* Tag badge */}
                <span
                  className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px]
                    font-display tracking-wider font-semibold"
                  style={{
                    color: item.tagColor,
                    background: `${item.tagColor}22`,
                    border: `1px solid ${item.tagColor}55`,
                    boxShadow: `0 0 10px ${item.tagColor}33`,
                  }}
                >
                  {item.tag}
                </span>
              </div>

              {/* Info */}
              <div className="p-6 space-y-2">
                <h2 className="font-display text-base tracking-wider text-foreground">
                  {item.label}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SampleBuildings;
