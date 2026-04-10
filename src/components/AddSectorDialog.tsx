import { useState, useRef, useCallback } from "react";
import { X, FolderOpen, ArrowRight, Loader2, AlertCircle } from "lucide-react";

interface AddSectorDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string, dxfContent: string) => void;
}

/** Decode ArrayBuffer as Windows-1252 (AutoCAD default) with UTF-8 fallback */
function decodeBuffer(buf: ArrayBuffer): string {
  try {
    return new TextDecoder("windows-1252").decode(buf);
  } catch {
    return new TextDecoder("utf-8").decode(buf);
  }
}

type LoadState = "idle" | "loading" | "error";

// Fixed DXF file that is always loaded for every new sector
const FIXED_DXF_URL = "/dwg/phase-5.dxf";

export function AddSectorDialog({ open, onClose, onAdd }: AddSectorDialogProps) {
  // ── All hooks BEFORE any conditional return ──
  const [sectorName, setSectorName]   = useState("");
  const [loadState, setLoadState]     = useState<LoadState>("idle");
  const [errorMsg, setErrorMsg]       = useState("");
  const inputRef                      = useRef<HTMLInputElement>(null);

  const resetAndClose = useCallback(() => {
    setSectorName("");
    setLoadState("idle");
    setErrorMsg("");
    onClose();
  }, [onClose]);

  const handleLoad = useCallback(async () => {
    if (!sectorName.trim()) return;
    setLoadState("loading");
    setErrorMsg("");

    try {
      const res = await fetch(FIXED_DXF_URL);
      if (!res.ok) throw new Error(`Could not load ${FIXED_DXF_URL} (HTTP ${res.status})`);
      const buf  = await res.arrayBuffer();
      const text = decodeBuffer(buf);
      onAdd(sectorName.trim(), text);
      // reset for next use
      setSectorName("");
      setLoadState("idle");
    } catch (err) {
      setLoadState("error");
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
    }
  }, [sectorName, onAdd]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLoad();
  }, [handleLoad]);

  // ── Conditional render (all hooks already called above) ──
  if (!open) return null;

  const btnPrimary =
    `w-full py-2.5 rounded-lg font-display text-sm tracking-wider transition-all border
     bg-primary/20 border-primary/60 text-primary hover:bg-primary/30
     hover:shadow-[0_0_16px_rgba(0,204,204,0.25)]
     disabled:opacity-30 disabled:cursor-not-allowed
     flex items-center justify-center gap-2`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm">
      <div
        className="glass-panel neon-border rounded-2xl p-8 w-full max-w-md mx-4 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <FolderOpen className="w-5 h-5 text-primary" />
            <h2 className="font-display text-lg tracking-wider neon-text">ADD SECTOR</h2>
          </div>
          <button
            onClick={resetAndClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground">
            Enter a name for the new sector. The map will be loaded from{" "}
            <span className="text-primary font-mono text-xs">phase-5.dxf</span>.
          </p>

          <input
            ref={inputRef}
            autoFocus
            type="text"
            value={sectorName}
            onChange={(e) => setSectorName(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Sector B, Phase 5, Zone D…"
            disabled={loadState === "loading"}
            className="w-full bg-background/50 border border-border rounded-lg px-4 py-3
              text-sm text-foreground placeholder:text-muted-foreground/40
              focus:outline-none focus:border-primary/60 transition-colors
              disabled:opacity-50"
          />

          {/* Error message */}
          {loadState === "error" && (
            <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/10
              border border-red-500/30 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={resetAndClose}
              disabled={loadState === "loading"}
              className="flex-1 py-2.5 rounded-lg text-sm border border-border
                text-muted-foreground hover:border-primary/40 hover:text-foreground
                transition-all disabled:opacity-40"
            >
              CANCEL
            </button>

            <button
              onClick={handleLoad}
              disabled={!sectorName.trim() || loadState === "loading"}
              className={`flex-[2] ${btnPrimary}`}
            >
              {loadState === "loading" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  LOADING MAP…
                </>
              ) : (
                <>
                  <ArrowRight className="w-4 h-4" />
                  LOAD SECTOR
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
