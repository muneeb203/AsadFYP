/**
 * DxfFloorPlan — loads a .dxf file from /public/dwg/ and renders it as
 * line geometry on the Three.js ground plane.
 *
 * Supported entity types: LINE, LWPOLYLINE, POLYLINE, ARC, CIRCLE,
 *                         ELLIPSE, SPLINE
 *
 * File names expected in  public/dwg/ :
 *   sector-a.dxf  |  sector-c.dxf  |  sector-k.dxf
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import DxfParser from "dxf-parser";

export type Sector = "A" | "C" | "K" | "P5";
export type DxfStatus = "idle" | "loading" | "ok" | "error";

const DXF_URLS: Record<Sector, string> = {
  A:  "/dwg/sector-a.dxf",
  C:  "/dwg/sector-c.dxf",
  K:  "/dwg/sector-k.dxf",
  P5: "/dwg/phase-5.dxf",
};

// ── geometry helpers ───────────────────────────────────────────────────────

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

type Seg = [number, number, number, number]; // x1 y1 x2 y2

function entitiesToSegs(entities: ReturnType<DxfParser["parseSync"]>["entities"]): Seg[] {
  const out: Seg[] = [];

  for (const e of entities) {
    try {
      switch (e.type) {
        case "LINE": {
          const l = e as import("dxf-parser").DxfLine;
          out.push([l.start.x, l.start.y, l.end.x, l.end.y]);
          break;
        }
        case "LWPOLYLINE":
        case "POLYLINE": {
          const p = e as import("dxf-parser").DxfLwPolyline;
          const v = p.vertices || [];
          for (let i = 0; i < v.length - 1; i++)
            out.push([v[i].x, v[i].y, v[i + 1].x, v[i + 1].y]);
          if (p.shape && v.length > 1)
            out.push([v[v.length - 1].x, v[v.length - 1].y, v[0].x, v[0].y]);
          break;
        }
        case "ARC": {
          const a = e as import("dxf-parser").DxfArc;
          let sa = toRad(a.startAngle), ea = toRad(a.endAngle);
          if (ea < sa) ea += Math.PI * 2;
          const N = 24;
          for (let i = 0; i < N; i++) {
            const a1 = sa + ((ea - sa) * i) / N;
            const a2 = sa + ((ea - sa) * (i + 1)) / N;
            out.push([
              a.center.x + a.radius * Math.cos(a1),
              a.center.y + a.radius * Math.sin(a1),
              a.center.x + a.radius * Math.cos(a2),
              a.center.y + a.radius * Math.sin(a2),
            ]);
          }
          break;
        }
        case "CIRCLE": {
          const c = e as import("dxf-parser").DxfCircle;
          const N = 24;
          for (let i = 0; i < N; i++) {
            const a1 = (Math.PI * 2 * i) / N;
            const a2 = (Math.PI * 2 * (i + 1)) / N;
            out.push([
              c.center.x + c.radius * Math.cos(a1),
              c.center.y + c.radius * Math.sin(a1),
              c.center.x + c.radius * Math.cos(a2),
              c.center.y + c.radius * Math.sin(a2),
            ]);
          }
          break;
        }
        case "ELLIPSE": {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const el = e as any;
          const cx = el.center?.x ?? 0, cy = el.center?.y ?? 0;
          const rx = Math.sqrt((el.majorAxisEndPoint?.x ?? 1) ** 2 + (el.majorAxisEndPoint?.y ?? 0) ** 2);
          const ry = rx * (el.axisRatio ?? 1);
          const rot = Math.atan2(el.majorAxisEndPoint?.y ?? 0, el.majorAxisEndPoint?.x ?? 1);
          const N = 32;
          for (let i = 0; i < N; i++) {
            const t1 = (Math.PI * 2 * i) / N;
            const t2 = (Math.PI * 2 * (i + 1)) / N;
            const x1 = cx + rx * Math.cos(t1) * Math.cos(rot) - ry * Math.sin(t1) * Math.sin(rot);
            const y1 = cy + rx * Math.cos(t1) * Math.sin(rot) + ry * Math.sin(t1) * Math.cos(rot);
            const x2 = cx + rx * Math.cos(t2) * Math.cos(rot) - ry * Math.sin(t2) * Math.sin(rot);
            const y2 = cy + rx * Math.cos(t2) * Math.sin(rot) + ry * Math.sin(t2) * Math.cos(rot);
            out.push([x1, y1, x2, y2]);
          }
          break;
        }
        case "SPLINE": {
          const s = e as import("dxf-parser").DxfSpline;
          const pts = s.controlPoints || [];
          for (let i = 0; i < pts.length - 1; i++)
            out.push([pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y]);
          break;
        }
        default:
          break;
      }
    } catch {
      // skip bad entity
    }
  }

  return out;
}

function buildPositions(dxfText: string): Float32Array | null {
  let dxf: ReturnType<DxfParser["parseSync"]>;
  try {
    const parser = new DxfParser();
    dxf = parser.parseSync(dxfText);
  } catch (err) {
    console.error("[DxfFloorPlan] Parse failed:", err);
    return null;
  }

  // Collect from top-level entities + all blocks (Model_Space first, then all named blocks)
  const segs: Seg[] = [];
  segs.push(...entitiesToSegs(dxf.entities ?? []));

  const SYSTEM_BLOCKS = new Set(["*Model_Space", "*MODEL_SPACE", "*Paper_Space", "*PAPER_SPACE"]);

  if (dxf.blocks) {
    for (const [name, block] of Object.entries(dxf.blocks)) {
      if (block?.entities?.length) {
        segs.push(...entitiesToSegs(block.entities));
        if (!SYSTEM_BLOCKS.has(name)) {
          console.log(`[DxfFloorPlan] Block "${name}": ${block.entities.length} entities`);
        }
      }
    }
  }

  if (segs.length === 0) {
    console.warn("[DxfFloorPlan] No renderable geometry found — file may use an unresolved XREF");
    return null;
  }

  // Bounding box
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  for (const [x1, y1, x2, y2] of segs) {
    if (x1 < minX) minX = x1; if (x1 > maxX) maxX = x1;
    if (x2 < minX) minX = x2; if (x2 > maxX) maxX = x2;
    if (y1 < minY) minY = y1; if (y1 > maxY) maxY = y1;
    if (y2 < minY) minY = y2; if (y2 > maxY) maxY = y2;
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const scale = 22 / (Math.max(maxX - minX, maxY - minY) || 1);

  const arr = new Float32Array(segs.length * 6);
  let i = 0;
  for (const [x1, y1, x2, y2] of segs) {
    arr[i++] = (x1 - cx) * scale;
    arr[i++] = 0.03;
    arr[i++] = -(y1 - cy) * scale; // DXF Y → Three.js -Z
    arr[i++] = (x2 - cx) * scale;
    arr[i++] = 0.03;
    arr[i++] = -(y2 - cy) * scale;
  }

  console.log(`[DxfFloorPlan] ${segs.length} segments built`);
  return arr;
}

// ── async fetch with correct ANSI-1252 decoding ───────────────────────────

async function fetchDxf(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);

  // DXF files from AutoCAD are typically Windows-1252 (ANSI).
  // fetch().text() defaults to UTF-8, which corrupts extended chars.
  // Read as ArrayBuffer and decode with the correct charset.
  const buffer = await res.arrayBuffer();
  try {
    const dec = new TextDecoder("windows-1252");
    return dec.decode(buffer);
  } catch {
    // Fallback: try UTF-8 (works if the file is already UTF-8)
    return new TextDecoder("utf-8").decode(buffer);
  }
}

// ── React Three Fiber component ───────────────────────────────────────────

interface DxfFloorPlanProps {
  /** Built-in sector — file is fetched from /public/dwg/ */
  sector?: Sector;
  /** Custom sector — DXF text already in memory (from file upload) */
  dxfContent?: string;
  onStatus?: (s: DxfStatus) => void;
}

export function DxfFloorPlan({ sector, dxfContent, onStatus }: DxfFloorPlanProps) {
  const geomRef = useRef<THREE.BufferGeometry>(null);
  const [ready, setReady] = useState(false);

  // Keep onStatus stable so it never triggers the effect
  const onStatusRef = useRef(onStatus);
  useEffect(() => { onStatusRef.current = onStatus; }, [onStatus]);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    onStatusRef.current?.("loading");

    const applyPositions = (text: string) => {
      const positions = buildPositions(text);
      if (!positions) throw new Error("No geometry extracted");
      if (geomRef.current) {
        geomRef.current.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );
        geomRef.current.computeBoundingBox();
      }
      setReady(true);
      onStatusRef.current?.("ok");
    };

    if (dxfContent) {
      // ── Custom sector: content already in memory ──
      try {
        applyPositions(dxfContent);
      } catch (err) {
        console.error("[DxfFloorPlan] Content error:", err);
        onStatusRef.current?.("error");
      }
    } else if (sector) {
      // ── Built-in sector: fetch from /public/dwg/ ──
      fetchDxf(DXF_URLS[sector])
        .then((text) => {
          if (cancelled) return;
          applyPositions(text);
        })
        .catch((err) => {
          if (cancelled) return;
          console.error("[DxfFloorPlan] Fetch error:", err.message);
          onStatusRef.current?.("error");
        });
    }

    return () => { cancelled = true; };
  }, [sector, dxfContent]); // re-run only when source changes

  return (
    <lineSegments visible={ready}>
      <bufferGeometry ref={geomRef} />
      <lineBasicMaterial color="#00ddee" opacity={0.55} transparent />
    </lineSegments>
  );
}

export default DxfFloorPlan;
