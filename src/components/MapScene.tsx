import { useRef, useState, useCallback, useEffect } from "react";
import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import {
  sectorBuildings,
  sectorInfo,
  riskColors,
  type Building,
} from "@/data/mockData";
import { DxfFloorPlan, type DxfStatus, type Sector as DxfSector } from "@/components/DxfFloorPlan";

// Scale: 1 Three.js unit ≈ 2 real-world meters
// User enters flood in meters → convert to Three.js units by × 0.5
export const METERS_TO_UNITS = 0.5;

// Flood animation duration in seconds
const FLOOD_DURATION = 8;

// ─────────────────────────────────────────────
// Building mesh with per-frame flood coloring
// ─────────────────────────────────────────────
function BuildingMesh({
  building,
  onSelect,
  isSelected,
  floodRef,
}: {
  building: Building;
  onSelect: (b: Building | null) => void;
  isSelected: boolean;
  floodRef: React.MutableRefObject<number>;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [popupFloodFraction, setPopupFloodFraction] = useState(0);
  const riskColor = riskColors[building.riskLevel];
  const buildingHeight = building.size[1];

  useFrame(() => {
    if (!mesh.current) return;
    const mat = mesh.current.material as THREE.MeshStandardMaterial;
    const floodUnits = floodRef.current;
    const fraction = Math.min(floodUnits / buildingHeight, 1);

    // Keep popup in sync (throttled by 1% threshold)
    if (isSelected && Math.abs(fraction - popupFloodFraction) > 0.01) {
      setPopupFloodFraction(fraction);
    }

    if (fraction >= 1) {
      // Fully submerged — dark blue with subtle pulse
      mat.color.set("#002277");
      mat.emissive.set("#0044aa");
      mat.emissiveIntensity = 0.35 + Math.sin(Date.now() / 600) * 0.1;
      mat.opacity = 0.55;
    } else if (fraction > 0) {
      // Partially flooded — lerp from risk colour → flood blue
      const rc = new THREE.Color(riskColor);
      rc.lerp(new THREE.Color("#0044bb"), fraction * 0.75);
      mat.color.set(rc);
      mat.emissive.set(rc);
      mat.emissiveIntensity = hovered || isSelected ? 0.4 : 0.18 + fraction * 0.15;
      mat.opacity = 0.85;
    } else {
      // Dry — normal risk colour
      mat.color.set(riskColor);
      mat.emissive.set(riskColor);
      mat.emissiveIntensity = hovered || isSelected ? 0.4 : 0.15;
      mat.opacity = 0.85;
    }
  });

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelect(isSelected ? null : building);
    },
    [building, isSelected, onSelect]
  );

  const floodDamage = Math.round(building.estimatedDamage * popupFloodFraction);

  return (
    <mesh
      ref={mesh}
      position={[building.position[0], building.size[1] / 2, building.position[2]]}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={building.size} />
      <meshStandardMaterial
        color={riskColor}
        emissive={riskColor}
        emissiveIntensity={0.15}
        transparent
        opacity={0.85}
      />

      {isSelected && (
        <Html distanceFactor={8} center style={{ pointerEvents: "none" }}>
          <div className="glass-panel neon-border rounded-lg p-4 min-w-[250px] animate-fade-in">
            <h3 className="font-display text-xs tracking-wider neon-text mb-0.5">
              {building.name}
            </h3>
            <div className="text-[10px] text-muted-foreground mb-2">
              {building.type} · {building.riskZone}
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Risk Level</span>
                <span
                  style={{ color: riskColors[building.riskLevel] }}
                  className="font-semibold uppercase"
                >
                  {building.riskLevel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Est. Damage</span>
                <span className="text-foreground font-semibold">
                  PKR {building.estimatedDamage.toLocaleString()}
                </span>
              </div>

              {popupFloodFraction > 0 && (
                <>
                  <div className="border-t border-border/50 my-1" />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Submerged</span>
                    <span className="text-blue-400 font-semibold">
                      {Math.round(popupFloodFraction * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Flood Damage</span>
                    <span className="text-red-400 font-semibold">
                      PKR {floodDamage.toLocaleString()}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </Html>
      )}
    </mesh>
  );
}

// ─────────────────────────────────────────────
// Animated flood — runs inside the Canvas
// ─────────────────────────────────────────────
function FloodAnimator({
  floodRef,
  targetUnits,
  isActive,
  onComplete,
}: {
  floodRef: React.MutableRefObject<number>;
  targetUnits: number;
  isActive: boolean;
  onComplete: () => void;
}) {
  const startTimeRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  useFrame(({ clock }) => {
    if (!isActive) {
      startTimeRef.current = null;
      completedRef.current = false;
      return;
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime();
    }

    const elapsed = clock.getElapsedTime() - startTimeRef.current;
    const t = Math.min(elapsed / FLOOD_DURATION, 1);

    // Ease-in-out cubic
    const eased =
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    floodRef.current = targetUnits * eased;

    if (t >= 1 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  });

  return null;
}

// ─────────────────────────────────────────────
// Water surface + volume (purely visual)
// ─────────────────────────────────────────────
function WaterVolume({ floodRef }: { floodRef: React.MutableRefObject<number> }) {
  const surfaceRef = useRef<THREE.Mesh>(null);
  const volumeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const level = floodRef.current;
    const visible = level > 0.01;

    if (surfaceRef.current) {
      surfaceRef.current.visible = visible;
      surfaceRef.current.position.y = level;
      const mat = surfaceRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.45 + Math.sin(clock.getElapsedTime() * 2.5) * 0.07;
    }

    if (volumeRef.current) {
      volumeRef.current.visible = visible;
      // Box center at level/2, height = level (use scale.y)
      volumeRef.current.position.y = level / 2;
      volumeRef.current.scale.y = Math.max(level, 0.001);
    }
  });

  return (
    <>
      {/* Rippling surface plane */}
      <mesh ref={surfaceRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial
          color="#00aaff"
          transparent
          opacity={0.45}
          side={THREE.DoubleSide}
          roughness={0.05}
          metalness={0.4}
        />
      </mesh>

      {/* Translucent water body */}
      <mesh ref={volumeRef} visible={false}>
        <boxGeometry args={[30, 1, 30]} />
        <meshStandardMaterial
          color="#003399"
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>
    </>
  );
}

// ─────────────────────────────────────────────
// Risk zone overlays per sector
// ─────────────────────────────────────────────
function RiskZones({ sector }: { sector: "A" | "C" | "K" }) {
  const zones = sectorInfo[sector].riskZones;
  return (
    <>
      {zones.map((z, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={z.position}
        >
          <planeGeometry args={z.size as [number, number]} />
          <meshBasicMaterial
            color={z.color}
            transparent
            opacity={z.opacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}

// ─────────────────────────────────────────────
// MapScene — exported component
// ─────────────────────────────────────────────
export interface FloodConfig {
  targetMeters: number;
  active: boolean;
}

/** Sectors that have a built-in DXF file served from /public/dwg/ */
const BUILTIN_SECTORS = new Set(["A", "C", "K", "P5"]);

/** Sectors that also have 3-D building models + risk zone overlays */
const BUILDING_DATA_SECTORS = new Set(["A", "C", "K"]);

interface MapSceneProps {
  /** "A" | "C" | "K" | "P5" for built-in, or any string id for custom */
  activeSector: string | null;
  /** Human-readable name shown in the flood status panel */
  activeSectorName?: string | null;
  /** DXF text content — only needed when activeSector is a custom id */
  customDxfContent?: string | null;
  floodConfig: FloodConfig | null;
  onSimulationComplete: () => void;
  onReset: () => void;
  onDxfStatus?: (status: DxfStatus) => void;
}

const MapScene = ({
  activeSector,
  activeSectorName,
  customDxfContent,
  floodConfig,
  onSimulationComplete,
  onReset,
  onDxfStatus,
}: MapSceneProps) => {
  const [selected, setSelected] = useState<Building | null>(null);
  const [displayFloodUnits, setDisplayFloodUnits] = useState(0);

  const floodRef = useRef(0);

  const isSimulating = floodConfig?.active ?? false;
  const targetUnits = floodConfig
    ? floodConfig.targetMeters * METERS_TO_UNITS
    : 0;

  // isBuiltin — has a DXF file in /public/dwg/ (A, C, K, P5)
  const isBuiltin = activeSector ? BUILTIN_SECTORS.has(activeSector) : false;
  // hasBuildingData — has 3-D building models + risk zones (A, C, K only)
  const hasBuildingData = activeSector ? BUILDING_DATA_SECTORS.has(activeSector) : false;
  const displayBuildings = hasBuildingData && activeSector
    ? sectorBuildings[activeSector as "A" | "C" | "K"]
    : [];

  // Reset selected building when sector changes
  useEffect(() => {
    setSelected(null);
    if (!floodConfig?.active) {
      floodRef.current = 0;
      setDisplayFloodUnits(0);
    }
  }, [activeSector]);

  // Drive React DOM panel updates via rAF (reads from ref, not React state)
  useEffect(() => {
    if (!floodConfig) {
      setDisplayFloodUnits(0);
      return;
    }
    let rafId: number;
    const tick = () => {
      setDisplayFloodUnits(+(floodRef.current.toFixed(3)));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [floodConfig]);

  // Computed stats for the overlay panel
  const displayFloodMeters = displayFloodUnits / METERS_TO_UNITS;
  const fullySubmergedCount = displayBuildings.filter(
    (b) => displayFloodUnits >= b.size[1]
  ).length;
  const partiallyFloodedCount = displayBuildings.filter(
    (b) => displayFloodUnits > 0 && displayFloodUnits < b.size[1]
  ).length;
  const totalFloodDamage = displayBuildings.reduce((sum, b) => {
    const frac = Math.min(displayFloodUnits / b.size[1], 1);
    return sum + b.estimatedDamage * frac;
  }, 0);

  const progressPct =
    targetUnits > 0
      ? Math.min((displayFloodUnits / targetUnits) * 100, 100)
      : 0;

  return (
    <div className="w-full h-full relative" style={{ minHeight: 0 }}>
      <Canvas
        camera={{ position: [18, 22, 18], fov: 50 }}
        gl={{ antialias: true }}
        style={{ width: "100%", height: "100%" }}
      >
        <fog attach="fog" args={["#0a0e1a", 15, 40]} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={0.5} color="#88ccff" />
        <pointLight position={[0, 5, 0]} intensity={0.3} color="#00ccff" />

        <gridHelper args={[25, 50, "#003355", "#002233"]} position={[0, 0, 0]} />

        {/* Risk zones only available for sectors with building data (A, C, K) */}
        {hasBuildingData && activeSector && (
          <RiskZones sector={activeSector as "A" | "C" | "K"} />
        )}

        {/* DXF floor plan — built-in uses URL fetch, custom uses inline content */}
        {activeSector && (
          isBuiltin
            ? <DxfFloorPlan sector={activeSector as DxfSector} onStatus={onDxfStatus} />
            : <DxfFloorPlan dxfContent={customDxfContent ?? undefined} onStatus={onDxfStatus} />
        )}

        <WaterVolume floodRef={floodRef} />

        <FloodAnimator
          floodRef={floodRef}
          targetUnits={isSimulating ? targetUnits : 0}
          isActive={isSimulating}
          onComplete={onSimulationComplete}
        />

        {displayBuildings.map((b) => (
          <BuildingMesh
            key={b.id}
            building={b}
            onSelect={setSelected}
            isSelected={selected?.id === b.id}
            floodRef={floodRef}
          />
        ))}

        <OrbitControls
          enablePan
          maxPolarAngle={Math.PI / 2.2}
          minDistance={6}
          maxDistance={60}
        />
      </Canvas>

      {/* ── Risk legend ── */}
      <div className="absolute top-4 right-4 glass-panel neon-border rounded-lg p-4 space-y-2 z-10">
        <h4 className="font-display text-xs tracking-wider neon-text mb-3">
          RISK LEGEND
        </h4>
        {[
          { label: "High Risk", color: "#ff4444" },
          { label: "Medium Risk", color: "#ffaa00" },
          { label: "Low Risk", color: "#4488ff" },
          { label: "Flooded", color: "#0055aa" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <div
              className="w-3 h-3 rounded-sm"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 8px ${color}66`,
              }}
            />
            <span className="text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      {/* ── Flood status panel (shown during / after simulation) ── */}
      {floodConfig && activeSector && (
        <div className="absolute top-4 left-4 glass-panel neon-border rounded-lg p-4 space-y-3 min-w-[230px] z-10">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-xs tracking-wider neon-text">
              FLOOD STATUS
            </h4>
            {isSimulating && (
              <span className="text-[10px] text-blue-400 animate-pulse">
                ● LIVE
              </span>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Sector</span>
              <span className="text-foreground font-semibold">
                {activeSectorName ?? `Sector ${activeSector}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Water Level</span>
              <span className="text-blue-400 font-bold text-sm">
                {displayFloodMeters.toFixed(2)} m
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fully Submerged</span>
              <span className="text-red-400 font-semibold">
                {fullySubmergedCount} / {displayBuildings.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Partially Flooded</span>
              <span className="text-amber-400 font-semibold">
                {partiallyFloodedCount}
              </span>
            </div>
            <div className="flex justify-between border-t border-border/40 pt-2 mt-1">
              <span className="text-muted-foreground">Est. Damage</span>
              <span className="text-red-400 font-bold">
                PKR {Math.round(totalFloodDamage).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          {isSimulating && (
            <div className="space-y-1">
              <div className="text-[10px] text-muted-foreground">
                Flood progress
              </div>
              <div className="h-1.5 bg-background rounded-full overflow-hidden border border-border/50">
                <div
                  className="h-full rounded-full transition-none"
                  style={{
                    width: `${progressPct}%`,
                    background:
                      "linear-gradient(90deg, #0044aa, #00aaff)",
                    boxShadow: "0 0 6px #00aaff88",
                  }}
                />
              </div>
            </div>
          )}

          {!isSimulating && displayFloodUnits > 0 && (
            <button
              onClick={onReset}
              className="w-full py-1.5 rounded-lg text-xs border border-border text-muted-foreground
                hover:border-primary/40 hover:text-primary transition-all"
            >
              ↺ RESET WATER
            </button>
          )}
        </div>
      )}

      {/* ── Risk zone legend — sectors with building data only (A, C, K) ── */}
      {hasBuildingData && activeSector && (
        <div className="absolute bottom-14 right-4 glass-panel rounded-lg p-3 space-y-1.5 z-10 max-w-[200px]">
          <h5 className="font-display text-[10px] tracking-wider text-muted-foreground mb-2">
            RISK ZONES — SECTOR {activeSector}
          </h5>
          {sectorInfo[activeSector as "A" | "C" | "K"].riskZones.map((z) => (
            <div key={z.label} className="flex items-center gap-2 text-[10px]">
              <div
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: z.color, opacity: 0.8, boxShadow: `0 0 6px ${z.color}66` }}
              />
              <span className="text-muted-foreground">{z.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Bottom hint ── */}
      <div className="absolute bottom-4 left-4 glass-panel rounded-lg px-4 py-2 text-xs text-muted-foreground z-10">
        {!activeSector
          ? 'Click "Run Flood Simulation" to begin'
          : isSimulating
          ? "Simulation running — rotate & zoom freely"
          : "Click a building for damage details"}
      </div>
    </div>
  );
};

export default MapScene;
