declare module "dxf-parser" {
  interface DxfVertex {
    x: number;
    y: number;
    z?: number;
  }

  interface DxfEntityBase {
    type: string;
    layer?: string;
    colorIndex?: number;
  }

  interface DxfLine extends DxfEntityBase {
    type: "LINE";
    start: DxfVertex;
    end: DxfVertex;
  }

  interface DxfLwPolyline extends DxfEntityBase {
    type: "LWPOLYLINE";
    vertices: DxfVertex[];
    shape?: boolean; // closed
  }

  interface DxfPolyline extends DxfEntityBase {
    type: "POLYLINE";
    vertices: DxfVertex[];
    shape?: boolean;
  }

  interface DxfArc extends DxfEntityBase {
    type: "ARC";
    center: DxfVertex;
    radius: number;
    startAngle: number;
    endAngle: number;
  }

  interface DxfCircle extends DxfEntityBase {
    type: "CIRCLE";
    center: DxfVertex;
    radius: number;
  }

  interface DxfSpline extends DxfEntityBase {
    type: "SPLINE";
    controlPoints: DxfVertex[];
  }

  interface DxfInsert extends DxfEntityBase {
    type: "INSERT";
    name: string;
    position: DxfVertex;
    xScale?: number;
    yScale?: number;
    rotation?: number;
  }

  type DxfEntity =
    | DxfLine
    | DxfLwPolyline
    | DxfPolyline
    | DxfArc
    | DxfCircle
    | DxfSpline
    | DxfInsert
    | DxfEntityBase;

  interface DxfBlock {
    name: string;
    position: DxfVertex;
    entities: DxfEntity[];
  }

  interface DxfData {
    header: Record<string, unknown>;
    entities: DxfEntity[];
    blocks: Record<string, DxfBlock>;
    tables?: Record<string, unknown>;
  }

  class DxfParser {
    parseSync(source: string): DxfData;
    parse(
      source: string,
      done: (err: Error | null, dxf: DxfData) => void
    ): void;
  }

  export default DxfParser;
}
