import { useState, useRef, useEffect } from "react";
import { ChevronDown, Map, Plus, CheckCircle2 } from "lucide-react";

export interface SectorOption {
  id: string;          // "A" | "C" | "K" | custom uuid
  name: string;        // display label, e.g. "Sector A"
  isBuiltin: boolean;
}

interface SectorDropdownProps {
  options: SectorOption[];
  selected: string | null;
  onSelect: (id: string) => void;
  onAddSector: () => void;
}

export function SectorDropdown({
  options,
  selected,
  onSelect,
  onAddSector,
}: SectorDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selectedOption = options.find((o) => o.id === selected);

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-display
          tracking-wider border transition-all select-none min-w-[160px] justify-between ${
          selected
            ? "bg-primary/20 border-primary/60 text-primary shadow-[0_0_10px_rgba(0,204,204,0.15)]"
            : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
        }`}
      >
        <span className="flex items-center gap-2">
          <Map className="w-3.5 h-3.5 shrink-0" />
          {selectedOption ? selectedOption.name.toUpperCase() : "SELECT SECTOR"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className="absolute top-[calc(100%+6px)] left-0 z-50 min-w-[200px]
            glass-panel neon-border rounded-xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5)]
            animate-fade-in"
        >
          {/* Built-in + custom sectors */}
          {options.length === 0 && (
            <div className="px-4 py-3 text-xs text-muted-foreground">
              No sectors yet
            </div>
          )}

          {options.map((opt) => {
            const isActive = selected === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => { onSelect(opt.id); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-display
                  tracking-wider transition-all text-left ${
                  isActive
                    ? "bg-primary/20 text-primary"
                    : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"
                }`}
              >
                <CheckCircle2
                  className={`w-3 h-3 shrink-0 transition-opacity ${
                    isActive ? "opacity-100 text-primary" : "opacity-0"
                  }`}
                />
                <span className="flex-1">{opt.name.toUpperCase()}</span>
                {!opt.isBuiltin && (
                  <span className="text-[10px] text-muted-foreground/60 font-sans normal-case tracking-normal">
                    custom
                  </span>
                )}
              </button>
            );
          })}

          {/* Divider */}
          <div className="h-px bg-border/60 mx-3 my-1" />

          {/* Add Sector */}
          <button
            onClick={() => { onAddSector(); setOpen(false); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-display
              tracking-wider text-primary hover:bg-primary/10 transition-all"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            ADD SECTOR
          </button>
        </div>
      )}
    </div>
  );
}
