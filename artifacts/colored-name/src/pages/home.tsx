import { useState, useRef } from "react";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { toPng } from "html-to-image";
import { cn } from "@/lib/utils";

const TIER1_COLORS = [
  { id: "lightgreen", label: "Light Green", gradient: "from-green-100 via-[#9fff99] to-green-400" },
  { id: "crimson", label: "Crimson", gradient: "from-red-300 via-red-600 to-red-900" },
  { id: "emerald", label: "Emerald", gradient: "from-green-200 via-emerald-500 to-green-800" },
  { id: "sapphire",label: "Sapphire",gradient: "from-blue-300 via-blue-600 to-blue-900" },
];

const TIER2_COLORS = [
  { id: "rose",    label: "Rose",    gradient: "from-rose-200 via-rose-500 to-rose-800" },
  { id: "violet",  label: "Violet",  gradient: "from-violet-300 via-violet-600 to-violet-900" },
  { id: "amber",   label: "Amber",   gradient: "from-amber-200 via-amber-500 to-amber-800" },
  { id: "cyan",    label: "Cyan",    gradient: "from-cyan-200 via-cyan-500 to-cyan-800" },
  { id: "lime",    label: "Lime",    gradient: "from-lime-200 via-lime-500 to-lime-800" },
  { id: "fuchsia", label: "Fuchsia", gradient: "from-fuchsia-300 via-fuchsia-600 to-fuchsia-900" },
  { id: "orange",  label: "Orange",  gradient: "from-orange-200 via-orange-500 to-orange-800" },
  { id: "teal",    label: "Teal",    gradient: "from-teal-200 via-teal-500 to-teal-800" },
];

export default function Home() {
  const { toast } = useToast();
  const displayRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("Your Name");
  const [tier, setTier] = useState<1 | 2 | 3>(1);
  const [selectedColorId, setSelectedColorId] = useState("lightgreen");

  const displayText = text || "Your Name";
  const allColors = [...TIER1_COLORS, ...TIER2_COLORS];
  const activeColor = allColors.find(c => c.id === selectedColorId) ?? TIER1_COLORS[0];

  const handleDownload = async () => {
    if (!displayRef.current) return;
    try {
      const url = await toPng(displayRef.current, { pixelRatio: 2 });
      const a = document.createElement("a");
      a.href = url;
      a.download = `${text || "name"}.png`;
      a.click();
      toast({ title: "Downloaded!" });
    } catch {
      toast({ title: "Download failed", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "hsl(0 0% 7%)" }}>

      {/* Header */}
      <header className="border-b border-border px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="shiny-logo w-8 h-8 rounded-md flex items-center justify-center shrink-0 relative overflow-hidden">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="relative z-10">
              <path d="M9 2 L12.5 7.5 L17 8.5 L13.5 12.5 L14.5 17 L9 14.5 L3.5 17 L4.5 12.5 L1 8.5 L5.5 7.5 Z" fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5"/>
            </svg>
          </div>
          <span className="font-semibold text-foreground tracking-tight">
            Meredian <span className="text-primary">3dx</span> Color Name Preview
          </span>
        </div>
        <button
          onClick={handleDownload}
          data-testid="button-download"
          className="flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-sm px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
        >
          <Download className="w-4 h-4" />
          Download PNG
        </button>
      </header>

      {/* Main */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <aside className="w-72 border-r border-border flex flex-col overflow-y-auto shrink-0">

          {/* Text input */}
          <div className="p-6 border-b border-border space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Text</label>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Type your name…"
              maxLength={30}
              data-testid="input-text"
              className="w-full bg-input text-foreground placeholder-muted-foreground text-sm px-3 py-2 rounded-md border border-border focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Tiers */}
          <div className="p-6 space-y-4">
            <div className="flex gap-1">
              {([1, 2, 3] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTier(t)}
                  data-testid={`button-tier-${t}`}
                  className={cn(
                    "flex-1 py-1.5 text-xs font-semibold rounded-md border transition-colors",
                    tier === t
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                  )}
                >
                  Tier {t}
                </button>
              ))}
            </div>

            {/* Tier 1 color boxes */}
            {tier === 1 && (
              <div className="grid grid-cols-2 gap-2">
                {TIER1_COLORS.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedColorId(c.id)}
                    data-testid={`button-color-${c.id}`}
                    className={cn(
                      "relative h-16 rounded-md border-2 overflow-hidden transition-all",
                      selectedColorId === c.id
                        ? "border-primary scale-105 shadow-lg shadow-primary/30"
                        : "border-border hover:border-border/60"
                    )}
                  >
                    <div className={cn("absolute inset-0 bg-gradient-to-br", c.gradient)} />
                    <span className="absolute inset-0 flex items-end justify-start p-2">
                      <span className="text-xs font-bold text-white drop-shadow-md">{c.label}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Tier 2 color boxes */}
            {tier === 2 && (
              <div className="grid grid-cols-2 gap-2">
                {TIER2_COLORS.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedColorId(c.id)}
                    data-testid={`button-color-${c.id}`}
                    className={cn(
                      "relative h-16 rounded-md border-2 overflow-hidden transition-all",
                      selectedColorId === c.id
                        ? "border-primary scale-105 shadow-lg shadow-primary/30"
                        : "border-border hover:border-border/60"
                    )}
                  >
                    <div className={cn("absolute inset-0 bg-gradient-to-br", c.gradient)} />
                    <span className="absolute inset-0 flex items-end justify-start p-2">
                      <span className="text-xs font-bold text-white drop-shadow-md">{c.label}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Canvas */}
        <main
          className="flex-1 flex items-center justify-center"
          style={{ backgroundColor: "hsl(0 0% 5%)" }}
        >
          <div
            ref={displayRef}
            data-testid="display-name"
            className="px-16 py-12 rounded-lg flex items-center justify-center"
          >
            <h1
              className={cn(
                "leading-tight font-black break-all text-center bg-gradient-to-r bg-clip-text text-transparent",
                activeColor.gradient
              )}
              style={{ fontSize: 96, fontFamily: "Inter, sans-serif" }}
            >
              {displayText}
            </h1>
          </div>
        </main>
      </div>
    </div>
  );
}
