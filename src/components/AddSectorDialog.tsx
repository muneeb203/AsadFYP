import { useState, useRef, useCallback } from "react";
import { X, Upload, FileCheck, AlertCircle, ArrowRight, FolderOpen } from "lucide-react";

interface AddSectorDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (name: string, dxfContent: string) => void;
}

type FileState = "idle" | "reading" | "ready" | "error";

function decodeBuffer(buf: ArrayBuffer): string {
  try {
    return new TextDecoder("windows-1252").decode(buf);
  } catch {
    return new TextDecoder("utf-8").decode(buf);
  }
}

export function AddSectorDialog({ open, onClose, onAdd }: AddSectorDialogProps) {
  // ── All hooks must come BEFORE any conditional return ──
  const [step, setStep]               = useState<1 | 2>(1);
  const [sectorName, setSectorName]   = useState("");
  const [file, setFile]               = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileState, setFileState]     = useState<FileState>("idle");
  const [isDragging, setIsDragging]   = useState(false);
  const fileInputRef                  = useRef<HTMLInputElement>(null);

  const resetAndClose = useCallback(() => {
    setStep(1);
    setSectorName("");
    setFile(null);
    setFileContent(null);
    setFileState("idle");
    setIsDragging(false);
    onClose();
  }, [onClose]);

  const readFile = useCallback((f: File) => {
    if (!f.name.toLowerCase().endsWith(".dxf")) return;
    setFile(f);
    setFileContent(null);
    setFileState("reading");

    const reader = new FileReader();
    reader.onload = (e) => {
      const buf = e.target?.result as ArrayBuffer;
      try {
        setFileContent(decodeBuffer(buf));
        setFileState("ready");
      } catch {
        setFileState("error");
      }
    };
    reader.onerror = () => setFileState("error");
    reader.readAsArrayBuffer(f);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) readFile(f);
  }, [readFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) readFile(f);
  }, [readFile]);

  const handleAdd = useCallback(() => {
    if (sectorName.trim() && fileContent) {
      onAdd(sectorName.trim(), fileContent);
      resetAndClose();
    }
  }, [sectorName, fileContent, onAdd, resetAndClose]);

  // ── Conditional render (NOT early return, which would break hook order) ──
  if (!open) return null;

  const btnBase = "w-full py-2.5 rounded-lg font-display text-sm tracking-wider transition-all border";
  const btnPrimary = `${btnBase} bg-primary/20 border-primary/60 text-primary hover:bg-primary/30
    hover:shadow-[0_0_16px_rgba(0,204,204,0.25)] disabled:opacity-30 disabled:cursor-not-allowed`;
  const btnSecondary = `${btnBase} border-border text-muted-foreground hover:border-primary/40 hover:text-foreground`;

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

        {/* ── Step indicator ── */}
        <div className="flex items-center gap-2 mb-6">
          {([1, 2] as const).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                  transition-all duration-300 ${
                  step >= s
                    ? "bg-primary text-background shadow-[0_0_10px_rgba(0,204,204,0.5)]"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {s}
              </div>
              {s < 2 && (
                <div className={`h-px w-10 transition-all duration-500 ${step > s ? "bg-primary" : "bg-muted"}`} />
              )}
            </div>
          ))}
          <span className="ml-2 text-xs text-muted-foreground">
            {step === 1 ? "Name your sector" : "Upload DXF map"}
          </span>
        </div>

        {/* ══════════════════════
            STEP 1 — Sector name
           ══════════════════════ */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Enter a name for the new sector:
            </p>

            <input
              autoFocus
              type="text"
              value={sectorName}
              onChange={(e) => setSectorName(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && sectorName.trim()) setStep(2); }}
              placeholder="e.g. Sector B, Phase 4, Zone D…"
              className="w-full bg-background/50 border border-border rounded-lg px-4 py-2.5
                text-sm text-foreground placeholder:text-muted-foreground/40
                focus:outline-none focus:border-primary/60 transition-colors"
            />

            <button
              onClick={() => setStep(2)}
              disabled={!sectorName.trim()}
              className={btnPrimary}
            >
              <span className="flex items-center justify-center gap-2">
                NEXT <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        )}

        {/* ══════════════════════
            STEP 2 — DXF upload
           ══════════════════════ */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload the DXF file for{" "}
              <span className="text-primary font-semibold">{sectorName}</span>:
            </p>

            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                transition-all duration-200 ${
                isDragging
                  ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(0,204,204,0.15)]"
                  : fileState === "ready"
                  ? "border-emerald-500/60 bg-emerald-500/5"
                  : fileState === "error"
                  ? "border-red-500/60 bg-red-500/5"
                  : "border-border hover:border-primary/50 hover:bg-primary/5"
              }`}
            >
              {fileState === "ready" && file ? (
                <div className="space-y-2">
                  <FileCheck className="w-10 h-10 text-emerald-400 mx-auto" />
                  <div className="text-sm font-medium text-emerald-400">{file.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(0)} KB — ready to load
                  </div>
                  <div className="text-[10px] text-muted-foreground/60 mt-1">
                    Click to choose a different file
                  </div>
                </div>
              ) : fileState === "error" ? (
                <div className="space-y-2">
                  <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
                  <div className="text-sm text-red-400">Failed to read file</div>
                  <div className="text-xs text-muted-foreground">Click to try another file</div>
                </div>
              ) : fileState === "reading" ? (
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
                  <div className="text-sm text-muted-foreground">Reading file…</div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="w-10 h-10 text-muted-foreground/60 mx-auto" />
                  <div className="text-sm text-muted-foreground">
                    Drag & drop your <span className="text-primary">.dxf</span> file here
                  </div>
                  <div className="text-xs text-muted-foreground/60">or click to browse</div>
                </div>
              )}
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".dxf,.DXF"
              className="hidden"
              onChange={handleFileInput}
            />

            {/* Buttons */}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className={`flex-1 ${btnSecondary}`}>
                ← BACK
              </button>
              <button
                onClick={handleAdd}
                disabled={fileState !== "ready"}
                className={`flex-[2] ${btnPrimary}`}
              >
                <span className="flex items-center justify-center gap-2">
                  <Upload className="w-4 h-4" />
                  LOAD SECTOR
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
