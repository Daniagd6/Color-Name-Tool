import { useState, useRef } from "react";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { toPng } from "html-to-image";
import { cn } from "@/lib/utils";

const TIER1_COLORS = [
  { id: "lightgreen",  label: "Light Green",  color: "#9fff99" },
  { id: "lightorange", label: "Light Orange", color: "#FF9966" },
  { id: "lightpink",   label: "Light Pink",   color: "#ffb3ff" },
  { id: "lightblue",   label: "Light Blue",   color: "#99ccff" },
];

const TIER2_COLORS = [
  { id: "blue",   label: "Blue",   color: "#0055ff" },
  { id: "green",  label: "Green",  color: "#1f8a1f", displayCode: "#33cc33" },
  { id: "yellow", label: "Yellow", color: "#ffff4f" },
  { id: "red",    label: "Red",    color: "#ff4040" },
  { id: "gray",   label: "Gray",   color: "#a3a3a3" },
  { id: "brown",  label: "Brown",  color: "#8f8040" },
  { id: "purple", label: "Purple", color: "#AD33ff" },
  { id: "pink",   label: "Pink",   color: "#a3006d", displayCode: "#E60099" },
];

function ColorBox({
  color,
  label,
  selected,
  onClick,
  testId,
}: {
  color: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      onClick={onClick}
      data-testid={testId}
      className={cn(
        "relative h-16 rounded-md border-2 overflow-hidden transition-all flex items-end justify-start p-2",
        selected
          ? "border-white scale-105 shadow-lg"
          : "border-transparent hover:border-white/40"
      )}
      style={{ backgroundColor: color }}
    >
      <span className="text-xs font-bold drop-shadow-md" style={{ color }}
        // white text shadow so label is readable on any bg
      >
        <span className="relative" style={{ WebkitTextStroke: "3px rgba(0,0,0,0.5)", paintOrder: "stroke fill" }}>
          {label}
        </span>
      </span>
    </button>
  );
}

export default function Home() {
  const { toast } = useToast();
  const displayRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("Your Name");
  const [tier, setTier] = useState<1 | 2 | 3>(1);
  const [selectedColorId, setSelectedColorId] = useState("lightgreen");
  const [pricing, setPricing] = useState<"regular" | "discount" | "1plus1">("regular");
  const [tier3Color, setTier3Color] = useState("#ff0000");

  const displayText = text || "Your Name";
  const allColors = [...TIER1_COLORS, ...TIER2_COLORS];
  const activeColor = allColors.find(c => c.id === selectedColorId) ?? TIER1_COLORS[0];
  const shownHex = tier === 3 ? tier3Color : (("displayCode" in activeColor && activeColor.displayCode) ? activeColor.displayCode : activeColor.color);
  const activeDisplayColor = tier === 3 ? tier3Color : activeColor.color;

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

            {tier === 1 && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {TIER1_COLORS.map(c => (
                    <ColorBox
                      key={c.id}
                      color={c.color}
                      label={c.label}
                      selected={selectedColorId === c.id}
                      onClick={() => setSelectedColorId(c.id)}
                      testId={`button-color-${c.id}`}
                    />
                  ))}
                </div>
                {/* Price display */}
                <div className="mt-2 flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-md border border-border bg-primary/5">
                  {pricing === "regular" && (
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-primary">6€</span>
                      <span className="text-muted-foreground text-xs">/</span>
                      <span className="text-base font-bold text-primary">7$</span>
                    </div>
                  )}
                  {pricing === "discount" && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs line-through text-muted-foreground">6€ / 7$</span>
                      <span className="text-base font-bold text-primary">4.80€</span>
                      <span className="text-muted-foreground text-xs">/</span>
                      <span className="text-base font-bold text-primary">5.60$</span>
                      <span className="text-xs font-semibold text-green-400 ml-1">-20%</span>
                    </div>
                  )}
                  {pricing === "1plus1" && (
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1">
                        <span className="text-base font-bold text-primary">9€</span>
                        <span className="text-muted-foreground text-xs">/</span>
                        <span className="text-base font-bold text-primary">10.50$</span>
                      </div>
                      <span className="text-xs text-muted-foreground">1st full + 2nd at <span className="text-green-400 font-semibold">50% off</span></span>
                    </div>
                  )}
                </div>

                {/* Pricing options */}
                <div className="grid grid-cols-3 gap-1">
                  {(["regular", "discount", "1plus1"] as const).map((opt) => {
                    const labels = { regular: "Regular", discount: "Discount", "1plus1": "Special offer" };
                    const activeClass = {
                      regular: "bg-primary border-primary text-primary-foreground",
                      discount: "bg-green-600 border-green-600 text-white",
                      "1plus1": "bg-blue-600 border-blue-600 text-white",
                    };
                    return (
                      <button
                        key={opt}
                        onClick={() => setPricing(opt)}
                        className={cn(
                          "py-2 text-xs font-semibold rounded-md border transition-colors",
                          pricing === opt
                            ? activeClass[opt]
                            : "border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {labels[opt]}
                      </button>
                    );
                  })}
                </div>

                {/* Special offer description */}
                {pricing === "1plus1" && (
                  <div className="rounded-md border border-blue-600/40 bg-blue-600/10 px-3 py-2.5 text-xs text-blue-200 leading-relaxed">
                    🎁 Buy 2 colors — keep both for yourself <span className="text-white font-semibold">(+2 months in-game time)</span> or share with a friend <span className="text-white font-semibold">(1 month each)</span>!
                  </div>
                )}
              </>
            )}

            {tier === 2 && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {TIER2_COLORS.map(c => (
                    <ColorBox
                      key={c.id}
                      color={c.color}
                      label={c.label}
                      selected={selectedColorId === c.id}
                      onClick={() => setSelectedColorId(c.id)}
                      testId={`button-color-${c.id}`}
                    />
                  ))}
                </div>

                {/* Price display */}
                <div className="mt-2 flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-md border border-border bg-primary/5">
                  {pricing === "regular" && (
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-primary">11€</span>
                      <span className="text-muted-foreground text-xs">/</span>
                      <span className="text-base font-bold text-primary">13$</span>
                    </div>
                  )}
                  {pricing === "discount" && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs line-through text-muted-foreground">11€ / 13$</span>
                      <span className="text-base font-bold text-primary">8.80€</span>
                      <span className="text-muted-foreground text-xs">/</span>
                      <span className="text-base font-bold text-primary">10.40$</span>
                      <span className="text-xs font-semibold text-green-400 ml-1">-20%</span>
                    </div>
                  )}
                  {pricing === "1plus1" && (
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1">
                        <span className="text-base font-bold text-primary">16.50€</span>
                        <span className="text-muted-foreground text-xs">/</span>
                        <span className="text-base font-bold text-primary">19.50$</span>
                      </div>
                      <span className="text-xs text-muted-foreground">1st full + 2nd at <span className="text-green-400 font-semibold">50% off</span></span>
                    </div>
                  )}
                </div>

                {/* Pricing options */}
                <div className="grid grid-cols-3 gap-1">
                  {(["regular", "discount", "1plus1"] as const).map((opt) => {
                    const labels = { regular: "Regular", discount: "Discount", "1plus1": "Special offer" };
                    const activeClass = {
                      regular: "bg-primary border-primary text-primary-foreground",
                      discount: "bg-green-600 border-green-600 text-white",
                      "1plus1": "bg-blue-600 border-blue-600 text-white",
                    };
                    return (
                      <button
                        key={opt}
                        onClick={() => setPricing(opt)}
                        className={cn(
                          "py-2 text-xs font-semibold rounded-md border transition-colors",
                          pricing === opt
                            ? activeClass[opt]
                            : "border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {labels[opt]}
                      </button>
                    );
                  })}
                </div>

                {pricing === "1plus1" && (
                  <div className="rounded-md border border-blue-600/40 bg-blue-600/10 px-3 py-2.5 text-xs text-blue-200 leading-relaxed">
                    🎁 Buy 2 colors — keep both for yourself <span className="text-white font-semibold">(+2 months in-game time)</span> or share with a friend <span className="text-white font-semibold">(1 month each)</span>!
                  </div>
                )}
              </>
            )}
            {tier === 3 && (
              <>
                {/* Color palette picker */}
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">Pick any color from the palette</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={tier3Color}
                      onChange={e => setTier3Color(e.target.value)}
                      className="w-16 h-16 rounded-lg cursor-pointer border-0 p-0.5 bg-transparent"
                      style={{ accentColor: tier3Color }}
                    />
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-mono uppercase font-bold" style={{ color: tier3Color }}>{tier3Color}</span>
                      <span className="text-xs text-muted-foreground">Click to open palette</span>
                    </div>
                  </div>
                  {/* Quick color presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {["#ff0000","#ff6600","#ffff00","#00cc00","#00ccff","#0055ff","#8800ff","#ff00aa","#ffffff","#888888","#000000","#ff69b4"].map(c => (
                      <button
                        key={c}
                        onClick={() => setTier3Color(c)}
                        title={c}
                        className="w-6 h-6 rounded-full border-2 transition-all hover:scale-110"
                        style={{
                          backgroundColor: c,
                          borderColor: tier3Color === c ? "white" : "transparent",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Price display */}
                <div className="flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-md border border-border bg-primary/5">
                  {pricing === "regular" && (
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-primary">44€</span>
                      <span className="text-muted-foreground text-xs">/</span>
                      <span className="text-base font-bold text-primary">51$</span>
                    </div>
                  )}
                  {pricing === "discount" && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs line-through text-muted-foreground">44€ / 51$</span>
                      <span className="text-base font-bold text-primary">35.20€</span>
                      <span className="text-muted-foreground text-xs">/</span>
                      <span className="text-base font-bold text-primary">40.80$</span>
                      <span className="text-xs font-semibold text-green-400 ml-1">-20%</span>
                    </div>
                  )}
                  {pricing === "1plus1" && (
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1">
                        <span className="text-base font-bold text-primary">66€</span>
                        <span className="text-muted-foreground text-xs">/</span>
                        <span className="text-base font-bold text-primary">76.50$</span>
                      </div>
                      <span className="text-xs text-muted-foreground">1st full + 2nd at <span className="text-green-400 font-semibold">50% off</span></span>
                    </div>
                  )}
                </div>

                {/* Pricing options */}
                <div className="grid grid-cols-3 gap-1">
                  {(["regular", "discount", "1plus1"] as const).map((opt) => {
                    const labels = { regular: "Regular", discount: "Discount", "1plus1": "Special offer" };
                    const activeClass = {
                      regular: "bg-primary border-primary text-primary-foreground",
                      discount: "bg-green-600 border-green-600 text-white",
                      "1plus1": "bg-blue-600 border-blue-600 text-white",
                    };
                    return (
                      <button
                        key={opt}
                        onClick={() => setPricing(opt)}
                        className={cn(
                          "py-2 text-xs font-semibold rounded-md border transition-colors",
                          pricing === opt
                            ? activeClass[opt]
                            : "border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {labels[opt]}
                      </button>
                    );
                  })}
                </div>

                {pricing === "1plus1" && (
                  <div className="rounded-md border border-blue-600/40 bg-blue-600/10 px-3 py-2.5 text-xs text-blue-200 leading-relaxed">
                    🎁 Buy 2 colors — keep both for yourself <span className="text-white font-semibold">(+2 months in-game time)</span> or share with a friend <span className="text-white font-semibold">(1 month each)</span>!
                  </div>
                )}
              </>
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
            className="px-16 py-12 rounded-lg flex flex-col items-center justify-center"
          >
            <h1
              className="leading-tight font-black break-all text-center"
              style={{ fontSize: 96, fontFamily: "Inter, sans-serif", color: activeDisplayColor }}
            >
              {displayText}
            </h1>
            <p
              className="mt-3 text-xl font-mono tracking-widest text-center uppercase"
              style={{ color: activeDisplayColor, opacity: 0.7 }}
            >
              {shownHex}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
