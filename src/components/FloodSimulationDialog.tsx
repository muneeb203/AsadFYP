import { useState } from "react";
import { X, Waves, Play, MapPin, Building2 } from "lucide-react";
import { sectorInfo, sectorBuildings, riskColors } from "@/data/mockData";

type Sector = "A" | "C" | "K";

interface FloodSimulationDialogProps {
  open: boolean;
  onClose: () => void;
  onStart: (sector: Sector, floodMeters: number) => void;
}

const SECTOR_ICONS: Record<Sector, string> = { A: "A", C: "C", K: "K" };

export default function FloodSimulationDialog({
  open,
  onClose,
  onStart,
}: FloodSimulationDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [floodHeight, setFloodHeight] = useState(4.0);

  if (!open) return null;

  const sectors: Sector[] = ["A", "C", "K"];

  const handleStart = () => {
    if (selectedSector) {
      onStart(selectedSector, floodHeight);
      // reset internal state
      setStep(1);
      setSelectedSector(null);
      setFloodHeight(4.0);
    }
  };

  const handleClose = () => {
    setStep(1);
    setSelectedSector(null);
    setFloodHeight(4.0);
    onClose();
  };

  const riskBadgeColor = (risk: "high" | "medium" | "low") =>
    riskColors[risk];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm">
      <div
        className="glass-panel neon-border rounded-2xl p-8 w-full max-w-lg mx-4 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Waves className="w-5 h-5 text-primary animate-pulse" />
            <h2 className="font-display text-lg tracking-wider neon-text">
              FLOOD SIMULATION
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Step indicator ── */}
        <div className="flex items-center gap-2 mb-6">
          {([1, 2] as const).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step >= s
                    ? "bg-primary text-background shadow-[0_0_10px_rgba(0,204,204,0.5)]"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {s}
              </div>
              {s < 2 && (
                <div
                  className={`h-px w-12 transition-all duration-500 ${
                    step > s ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
          <span className="text-xs text-muted-foreground ml-2">
            {step === 1 ? "Select Sector" : "Set Flood Height"}
          </span>
        </div>

        {/* ══════════════════════════════
            STEP 1 — Sector selection
           ══════════════════════════════ */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Choose the DHA sector DWG to simulate flood impact:
            </p>

            <div className="grid grid-cols-3 gap-3">
              {sectors.map((sector) => {
                const info = sectorInfo[sector];
                const bldCount = sectorBuildings[sector].length;
                const isSelected = selectedSector === sector;
                return (
                  <button
                    key={sector}
                    onClick={() => setSelectedSector(sector)}
                    className={`rounded-xl p-4 text-left border transition-all duration-200 ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(0,204,204,0.25)]"
                        : "border-border bg-background/30 hover:border-primary/50 hover:bg-primary/5"
                    }`}
                  >
                    {/* Sector letter */}
                    <div className="font-display text-3xl font-bold neon-text leading-none mb-1">
                      {SECTOR_ICONS[sector]}
                    </div>
                    <div className="text-[11px] font-medium text-foreground/80 mb-2">
                      Sector {sector}
                    </div>

                    {/* Risk badge */}
                    <div className="flex items-center gap-1 mb-1">
                      <div
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: riskBadgeColor(info.overallRisk) }}
                      />
                      <span className="text-[10px] text-muted-foreground capitalize">
                        {info.overallRisk} risk
                      </span>
                    </div>

                    {/* Building count */}
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Building2 className="w-3 h-3" />
                      {bldCount} buildings
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedSector && (
              <div className="glass-panel rounded-lg p-3 text-xs text-muted-foreground flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                <span>{sectorInfo[selectedSector].description}</span>
              </div>
            )}

            <button
              onClick={() => setStep(2)}
              disabled={!selectedSector}
              className="w-full py-2.5 rounded-lg font-display text-sm tracking-wider transition-all
                bg-primary/20 border border-primary/50 text-primary hover:bg-primary/30
                disabled:opacity-30 disabled:cursor-not-allowed"
            >
              NEXT →
            </button>
          </div>
        )}

        {/* ══════════════════════════════
            STEP 2 — Flood height
           ══════════════════════════════ */}
        {step === 2 && selectedSector && (
          <div className="space-y-5">
            <p className="text-sm text-muted-foreground">
              Set flood water height for{" "}
              <span className="text-primary font-semibold">
                Sector {selectedSector}
              </span>
              :
            </p>

            {/* Height display */}
            <div className="glass-panel rounded-xl p-4 text-center border border-primary/20">
              <div className="font-display text-5xl neon-text font-bold leading-none">
                {floodHeight.toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                meters above ground level
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                ({(floodHeight * 3.28).toFixed(1)} ft)
              </div>
            </div>

            {/* Slider */}
            <div className="space-y-2">
              <input
                type="range"
                min={0.5}
                max={12.0}
                step={0.5}
                value={floodHeight}
                onChange={(e) => setFloodHeight(parseFloat(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0.5 m</span>
                <span>6.0 m</span>
                <span>12.0 m</span>
              </div>
            </div>

            {/* Quick-select buttons */}
            <div className="grid grid-cols-5 gap-2">
              {[2.0, 4.0, 6.0, 9.0, 12.0].map((h) => (
                <button
                  key={h}
                  onClick={() => setFloodHeight(h)}
                  className={`py-1.5 rounded text-xs font-medium border transition-all ${
                    floodHeight === h
                      ? "border-primary bg-primary/20 text-primary shadow-[0_0_8px_rgba(0,204,204,0.3)]"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {h}m
                </button>
              ))}
            </div>

            {/* Flood severity indicator */}
            <div className="glass-panel rounded-lg p-3 text-xs space-y-1">
              <div className="text-muted-foreground mb-1 font-medium">Severity estimate:</div>
              {floodHeight < 3.0 && (
                <div className="flex items-center gap-2 text-amber-400">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  Minor flooding — ground floors affected
                </div>
              )}
              {floodHeight >= 3.0 && floodHeight < 7.0 && (
                <div className="flex items-center gap-2 text-orange-400">
                  <div className="w-2 h-2 rounded-full bg-orange-400" />
                  Moderate flooding — significant structural damage
                </div>
              )}
              {floodHeight >= 7.0 && floodHeight < 10.5 && (
                <div className="flex items-center gap-2 text-red-400">
                  <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                  Severe flooding — multiple buildings submerged
                </div>
              )}
              {floodHeight >= 10.5 && (
                <div className="flex items-center gap-2 text-red-500">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  Catastrophic — entire sector submerged
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-2.5 rounded-lg text-sm border border-border
                  text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all"
              >
                ← BACK
              </button>
              <button
                onClick={handleStart}
                className="flex-[2] py-2.5 rounded-lg font-display text-sm tracking-wider
                  bg-primary/20 border border-primary text-primary hover:bg-primary/30
                  flex items-center justify-center gap-2 transition-all
                  shadow-[0_0_20px_rgba(0,204,204,0.2)] hover:shadow-[0_0_30px_rgba(0,204,204,0.35)]"
              >
                <Play className="w-4 h-4 fill-primary" />
                RUN SIMULATION
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
