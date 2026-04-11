import { useState, useCallback, useMemo } from "react";
import {
  Waves, RotateCcw, BarChart3,
  Loader2, CheckCircle2, FileWarning,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import MapScene, { type FloodConfig } from "@/components/MapScene";
import FloodSimulationDialog from "@/components/FloodSimulationDialog";
import { SectorDropdown, type SectorOption } from "@/components/SectorDropdown";
import { AddSectorDialog } from "@/components/AddSectorDialog";
import { sectorInfo } from "@/data/mockData";
import { type DxfStatus } from "@/components/DxfFloorPlan";

// ── Types ──────────────────────────────────────────────────────────────────
interface CustomSector {
  id: string;
  name: string;
  dxfContent: string;
}

// ── DXF status badge ───────────────────────────────────────────────────────
function DxfStatusBadge({ status }: { status: DxfStatus }) {
  if (status === "idle") return null;
  if (status === "loading")
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        Loading DXF…
      </span>
    );
  if (status === "ok")
    return (
      <span className="flex items-center gap-1.5 text-xs text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5" />
        DXF loaded
      </span>
    );
  return (
    <span
      className="flex items-center gap-1.5 text-xs text-amber-400 cursor-help"
      title={
        "DXF file not found in /public/dwg/\n" +
        "Expected: sector-a.dxf · sector-c.dxf · sector-k.dxf · phase-5.dxf\n\n" +
        "Convert DWG → DXF with LibreCAD, FreeCAD, or AutoCAD,\n" +
        "then save to the public/dwg/ folder."
      }
    >
      <FileWarning className="w-3.5 h-3.5" />
      DXF not found
    </span>
  );
}

// ── Built-in sector options ────────────────────────────────────────────────
const BUILTIN_OPTIONS: SectorOption[] = [
  { id: "A",  name: "Sector A",  isBuiltin: true },
  { id: "C",  name: "Sector C",  isBuiltin: true },
  { id: "K",  name: "Sector K",  isBuiltin: true },
  { id: "P5", name: "Phase 5",   isBuiltin: true },
];

// ── Page component ─────────────────────────────────────────────────────────
const MapViewer = () => {
  const navigate = useNavigate();

  // Sector state
  const [activeSectorId, setActiveSectorId] = useState<string | null>(null);
  const [customSectors, setCustomSectors] = useState<CustomSector[]>([]);

  // Flood state
  const [floodConfig, setFloodConfig]     = useState<FloodConfig | null>(null);
  const [simulationDone, setSimulationDone] = useState(false);

  // Dialog visibility
  const [addSectorOpen, setAddSectorOpen]   = useState(false);
  const [floodDialogOpen, setFloodDialogOpen] = useState(false);

  // DXF status for toolbar badge
  const [dxfStatus, setDxfStatus] = useState<DxfStatus>("idle");
  const handleDxfStatus = useCallback((s: DxfStatus) => setDxfStatus(s), []);

  // All sector options (built-in + custom)
  const allOptions: SectorOption[] = useMemo(() => [
    ...BUILTIN_OPTIONS,
    ...customSectors.map((cs) => ({ id: cs.id, name: cs.name, isBuiltin: false })),
  ], [customSectors]);

  // Custom DXF content for the active sector (undefined for built-in)
  const customDxfContent = useMemo(() => {
    const cs = customSectors.find((s) => s.id === activeSectorId);
    return cs?.dxfContent ?? null;
  }, [activeSectorId, customSectors]);

  // Selected sector display name
  const activeSectorName = allOptions.find((o) => o.id === activeSectorId)?.name ?? null;

  // Description for built-in sectors
  const activeSectorDesc = activeSectorId && ["A", "C", "K"].includes(activeSectorId)
    ? sectorInfo[activeSectorId as "A" | "C" | "K"].description
    : null;

  // ── Handlers ──
  const handleSelectSector = (id: string) => {
    if (id === activeSectorId) return;
    setActiveSectorId(id);
    setFloodConfig(null);
    setSimulationDone(false);
    setDxfStatus("idle");
  };

  const handleAddSector = (name: string, dxfContent: string) => {
    const id = `custom-${Date.now()}`;
    const newSector: CustomSector = { id, name, dxfContent };
    setCustomSectors((prev) => [...prev, newSector]);
    // Auto-select the new sector
    setActiveSectorId(id);
    setFloodConfig(null);
    setSimulationDone(false);
    setDxfStatus("idle");
  };

  const handleStartSimulation = (sector: "A" | "C" | "K", floodMeters: number) => {
    setFloodConfig({ targetMeters: floodMeters, active: true });
    setSimulationDone(false);
    setFloodDialogOpen(false);
  };

  const handleSimulationComplete = () => {
    setSimulationDone(true);
    setFloodConfig((prev) => prev ? { ...prev, active: false } : null);
  };

  const handleReset = () => {
    setFloodConfig(null);
    setSimulationDone(false);
  };

  const isSimulatingActive = floodConfig?.active === true;

  return (
    <div className="h-screen pt-16 flex flex-col">

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-2 glass-panel border-b border-border/50 shrink-0 relative z-40">

        {/* Sector dropdown */}
        <SectorDropdown
          options={allOptions}
          selected={activeSectorId}
          onSelect={handleSelectSector}
          onAddSector={() => setAddSectorOpen(true)}
        />

        {/* Description / DXF status */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {activeSectorDesc && (
            <span className="text-xs text-muted-foreground hidden sm:block truncate">
              {activeSectorDesc}
            </span>
          )}
          {activeSectorId && <DxfStatusBadge status={dxfStatus} />}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {simulationDone && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-border
                text-muted-foreground hover:border-primary/40 hover:text-primary transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-border
              text-muted-foreground hover:border-primary/40 hover:text-primary transition-all"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Dashboard
          </button>

          <button
            onClick={simulationDone ? () => setFloodDialogOpen(true) : () => setFloodDialogOpen(true)}
            disabled={isSimulatingActive || !activeSectorId}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg font-display text-xs tracking-wider
              transition-all border bg-primary/20 border-primary/60 text-primary
              hover:bg-primary/30 hover:shadow-[0_0_16px_rgba(0,204,204,0.3)]
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSimulatingActive ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> SIMULATING…</>
            ) : simulationDone ? (
              <><Waves className="w-3.5 h-3.5" /> NEW SIMULATION</>
            ) : (
              <><Waves className="w-3.5 h-3.5" /> RUN FLOOD SIMULATION</>
            )}
          </button>
        </div>
      </div>

      {/* ── 3-D map ── */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <MapScene
          activeSector={activeSectorId}
          activeSectorName={activeSectorName}
          customDxfContent={customDxfContent}
          floodConfig={floodConfig}
          onSimulationComplete={handleSimulationComplete}
          onReset={handleReset}
          onDxfStatus={handleDxfStatus}
        />
      </div>

      {/* ── Dialogs ── */}
      <AddSectorDialog
        open={addSectorOpen}
        onClose={() => setAddSectorOpen(false)}
        onAdd={handleAddSector}
      />

      <FloodSimulationDialog
        open={floodDialogOpen}
        onClose={() => setFloodDialogOpen(false)}
        onStart={handleStartSimulation}
      />
    </div>
  );
};

export default MapViewer;
