export interface Building {
  id: string;
  name: string;
  type: string;
  position: [number, number, number]; // [x, 0, z] — y is always 0 (base at ground)
  size: [number, number, number];     // [width, height, depth] in Three.js units (1 unit ≈ 2 real meters)
  riskLevel: "high" | "medium" | "low";
  estimatedDamage: number;           // PKR
  sector: "A" | "C" | "K";
  riskZone: string;
}

export interface RiskZone {
  position: [number, number, number];
  size: [number, number];
  color: string;
  opacity: number;
  label: string;
  riskLevel: "high" | "medium" | "low";
}

export interface SectorInfo {
  id: "A" | "C" | "K";
  name: string;
  description: string;
  overallRisk: "high" | "medium" | "low";
  riskZones: RiskZone[];
}

// ---------------------------------------------------------------------------
// SECTOR A — High-density residential & commercial near main drainage channel
// ---------------------------------------------------------------------------
export const sectorBuildings: Record<"A" | "C" | "K", Building[]> = {
  // ---------------------------------------------------------------------------
  // SECTOR A — High-density residential & commercial near main drainage channel
  // positions × 2, footprints (X,Z) × 1.8 vs original
  // ---------------------------------------------------------------------------
  A: [
    {
      id: "A1",
      name: "Residential Block A-1",
      type: "Residential",
      position: [-6, 0, -4],
      size: [2.2, 6.0, 1.8],
      riskLevel: "high",
      estimatedDamage: 15300000,
      sector: "A",
      riskZone: "High Risk Zone",
    },
    {
      id: "A2",
      name: "Commercial Plaza A-2",
      type: "Commercial",
      position: [-2, 0, -6],
      size: [2.7, 10.0, 2.7],
      riskLevel: "high",
      estimatedDamage: 21600000,
      sector: "A",
      riskZone: "High Risk Zone",
    },
    {
      id: "A3",
      name: "Masjid A-3",
      type: "Religious",
      position: [-4.5, 0, 1.0],
      size: [1.8, 7.5, 1.8],
      riskLevel: "high",
      estimatedDamage: 9000000,
      sector: "A",
      riskZone: "High Risk Zone",
    },
    {
      id: "A4",
      name: "School A-4",
      type: "Educational",
      position: [1.0, 0, 3.0],
      size: [3.2, 7.0, 2.5],
      riskLevel: "medium",
      estimatedDamage: 13500000,
      sector: "A",
      riskZone: "Medium Risk Zone",
    },
    {
      id: "A5",
      name: "District Hospital A-5",
      type: "Healthcare",
      position: [-8.5, 0, 2.5],
      size: [3.6, 12.0, 2.7],
      riskLevel: "high",
      estimatedDamage: 36000000,
      sector: "A",
      riskZone: "High Risk Zone",
    },
  ],

  // ---------------------------------------------------------------------------
  // SECTOR C — Mid-density residential & commercial, moderate flood exposure
  // ---------------------------------------------------------------------------
  C: [
    {
      id: "C1",
      name: "Residential Tower C-1",
      type: "Residential",
      position: [-2, 0, -4],
      size: [1.8, 15.0, 1.8],
      riskLevel: "medium",
      estimatedDamage: 8100000,
      sector: "C",
      riskZone: "Medium Risk Zone",
    },
    {
      id: "C2",
      name: "Community Center C-2",
      type: "Community",
      position: [3.0, 0, -1.5],
      size: [2.3, 6.0, 2.3],
      riskLevel: "medium",
      estimatedDamage: 5760000,
      sector: "C",
      riskZone: "Medium Risk Zone",
    },
    {
      id: "C3",
      name: "Office Block C-3",
      type: "Commercial",
      position: [-1.0, 0, 3.0],
      size: [1.8, 10.0, 1.4],
      riskLevel: "medium",
      estimatedDamage: 10440000,
      sector: "C",
      riskZone: "Medium Risk Zone",
    },
    {
      id: "C4",
      name: "Shops Row C-4",
      type: "Retail",
      position: [5.5, 0, 2.5],
      size: [4.0, 5.0, 1.6],
      riskLevel: "low",
      estimatedDamage: 3240000,
      sector: "C",
      riskZone: "Low Risk Zone",
    },
  ],

  // ---------------------------------------------------------------------------
  // SECTOR K — Outer zone with mixed residential, industrial, commercial
  // ---------------------------------------------------------------------------
  K: [
    {
      id: "K1",
      name: "Villa Complex K-1",
      type: "Residential",
      position: [-4, 0, -4],
      size: [1.8, 6.0, 1.8],
      riskLevel: "low",
      estimatedDamage: 3600000,
      sector: "K",
      riskZone: "Low Risk Zone",
    },
    {
      id: "K2",
      name: "Apartment Block K-2",
      type: "Residential",
      position: [1.0, 0, -3.5],
      size: [2.2, 11.0, 1.8],
      riskLevel: "medium",
      estimatedDamage: 6840000,
      sector: "K",
      riskZone: "Medium Risk Zone",
    },
    {
      id: "K3",
      name: "Site Office K-3",
      type: "Industrial",
      position: [-2.5, 0, 3.0],
      size: [3.6, 5.0, 3.2],
      riskLevel: "low",
      estimatedDamage: 2700000,
      sector: "K",
      riskZone: "Low Risk Zone",
    },
    {
      id: "K4",
      name: "Roots Millenium K-4",
      type: "Educational",
      position: [4.0, 0, -1.5],
      size: [2.7, 7.0, 2.7],
      riskLevel: "medium",
      estimatedDamage: 11160000,
      sector: "K",
      riskZone: "Medium Risk Zone",
    },
    {
      id: "K5",
      name: "Petrol Station K-5",
      type: "Fuel/Commercial",
      position: [3.0, 0, 4.5],
      size: [2.7, 5.0, 2.7],
      riskLevel: "high",
      estimatedDamage: 7200000,
      sector: "K",
      riskZone: "High Risk Zone",
    },
  ],
};

// ---------------------------------------------------------------------------
// Sector metadata + risk zone overlays
// ---------------------------------------------------------------------------
export const sectorInfo: Record<"A" | "C" | "K", SectorInfo> = {
  A: {
    id: "A",
    name: "Sector A",
    description: "High-density residential & commercial near main drainage channel",
    overallRisk: "high",
    riskZones: [
      {
        position: [-5.0, 0.01, -1.0],
        size: [12, 12],
        color: "#ff4444",
        opacity: 0.10,
        label: "High Risk Zone",
        riskLevel: "high",
      },
      {
        position: [2.0, 0.01, 3.0],
        size: [6, 6],
        color: "#ffaa00",
        opacity: 0.08,
        label: "Medium Risk Zone",
        riskLevel: "medium",
      },
    ],
  },
  C: {
    id: "C",
    name: "Sector C",
    description: "Mid-density residential & commercial with moderate flood exposure",
    overallRisk: "medium",
    riskZones: [
      {
        position: [-1.0, 0.01, -1.5],
        size: [8, 10],
        color: "#ffaa00",
        opacity: 0.09,
        label: "Medium Risk Zone",
        riskLevel: "medium",
      },
      {
        position: [5.5, 0.01, 2.5],
        size: [7, 6],
        color: "#4488ff",
        opacity: 0.07,
        label: "Low Risk Zone",
        riskLevel: "low",
      },
    ],
  },
  K: {
    id: "K",
    name: "Sector K",
    description: "Outer zone — mixed residential, industrial and commercial properties",
    overallRisk: "medium",
    riskZones: [
      {
        position: [-2.5, 0.01, 1.0],
        size: [8, 10],
        color: "#4488ff",
        opacity: 0.07,
        label: "Low Risk Zone",
        riskLevel: "low",
      },
      {
        position: [3.0, 0.01, -1.0],
        size: [8, 8],
        color: "#ffaa00",
        opacity: 0.08,
        label: "Medium Risk Zone",
        riskLevel: "medium",
      },
      {
        position: [3.0, 0.01, 4.5],
        size: [5, 5],
        color: "#ff4444",
        opacity: 0.09,
        label: "High Risk Zone",
        riskLevel: "high",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Flat list for dashboard compatibility
// ---------------------------------------------------------------------------
export const buildings: Building[] = [
  ...sectorBuildings.A,
  ...sectorBuildings.C,
  ...sectorBuildings.K,
];

export const riskColors = {
  high: "#ff4444",
  medium: "#ffaa00",
  low: "#4488ff",
};

export const dashboardStats = {
  totalDamage: buildings.reduce((sum, b) => sum + b.estimatedDamage, 0),
  totalBuildings: buildings.length,
  highRisk: buildings.filter((b) => b.riskLevel === "high").length,
  mediumRisk: buildings.filter((b) => b.riskLevel === "medium").length,
  lowRisk: buildings.filter((b) => b.riskLevel === "low").length,
  byArea: [
    {
      area: "Sector A",
      damage: sectorBuildings.A.reduce((s, b) => s + b.estimatedDamage, 0),
      count: sectorBuildings.A.length,
    },
    {
      area: "Sector C",
      damage: sectorBuildings.C.reduce((s, b) => s + b.estimatedDamage, 0),
      count: sectorBuildings.C.length,
    },
    {
      area: "Sector K",
      damage: sectorBuildings.K.reduce((s, b) => s + b.estimatedDamage, 0),
      count: sectorBuildings.K.length,
    },
  ],
};
