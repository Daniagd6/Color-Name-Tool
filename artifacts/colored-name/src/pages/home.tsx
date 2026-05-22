import { useState, useRef, useCallback, useEffect } from "react";
import { Download, Shuffle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { toPng } from "html-to-image";

type ColorStyle = {
  id: string;
  label: string;
  preview: string;
  apply: (text: string, fontSize: number, fontFamily: string) => React.ReactNode;
};

const RAINBOW = ["#ef4444","#f97316","#eab308","#22c55e","#3b82f6","#a855f7","#ec4899"];
const FONTS = [
  { id: "inter",    label: "Inter",           value: "Inter, sans-serif" },
  { id: "playfair", label: "Playfair Display", value: "'Playfair Display', serif" },
  { id: "mono",     label: "Space Mono",       value: "'Space Mono', monospace" },
  { id: "syne",     label: "Syne",             value: "Syne, sans-serif" },
];

function randomHex() {
  return "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
}

function LetterSpan({ chars, getColor }: { chars: string; getColor: (i: number) => string }) {
  return (
    <>
      {chars.split("").map((ch, i) => (
        <span key={i} style={{ color: getColor(i) }} className="inline-block">
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </>
  );
}

export default function Home() {
  const { toast } = useToast();
  const displayRef = useRef<HTMLDivElement>(null);

  const [text, setText] = useState("Your Name");
  const [styleId, setStyleId] = useState("gold");
  const [fontSize, setFontSize] = useState(96);
  const [fontId, setFontId] = useState("inter");
  const [solidColor, setSolidColor] = useState("#d4af37");
  const [randomColors, setRandomColors] = useState<string[]>([]);

  const font = FONTS.find(f => f.id === fontId)!;

  const shuffle = useCallback(() => {
    setRandomColors(Array.from({ length: 60 }, randomHex));
  }, []);

  useEffect(() => {
    if (styleId === "random") shuffle();
  }, [styleId, shuffle]);

  const STYLES: ColorStyle[] = [
    {
      id: "gold",
      label: "Gold",
      preview: "bg-gradient-to-r from-yellow-300 via-yellow-500 to-yellow-700 bg-clip-text text-transparent",
      apply: (t) => (
        <span className="bg-gradient-to-r from-yellow-200 via-yellow-500 to-yellow-800 bg-clip-text text-transparent">{t}</span>
      ),
    },
    {
      id: "solid",
      label: "Solid",
      preview: "",
      apply: (t) => <span style={{ color: solidColor }}>{t}</span>,
    },
    {
      id: "gradient",
      label: "Gradient",
      preview: "bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent",
      apply: (t) => (
        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">{t}</span>
      ),
    },
    {
      id: "rainbow",
      label: "Rainbow",
      preview: "",
      apply: (t) => <LetterSpan chars={t} getColor={(i) => RAINBOW[i % RAINBOW.length]} />,
    },
    {
      id: "neon",
      label: "Neon",
      preview: "text-green-400",
      apply: (t) => (
        <span className="text-green-400 text-shadow-neon">{t}</span>
      ),
    },
    {
      id: "fire",
      label: "Fire",
      preview: "bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 bg-clip-text text-transparent",
      apply: (t) => (
        <span className="bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 bg-clip-text text-transparent">{t}</span>
      ),
    },
    {
      id: "ocean",
      label: "Ocean",
      preview: "bg-gradient-to-r from-blue-600 via-teal-400 to-cyan-300 bg-clip-text text-transparent",
      apply: (t) => (
        <span className="bg-gradient-to-r from-blue-600 via-teal-400 to-cyan-300 bg-clip-text text-transparent">{t}</span>
      ),
    },
    {
      id: "sunset",
      label: "Sunset",
      preview: "bg-gradient-to-r from-indigo-500 via-pink-500 to-orange-400 bg-clip-text text-transparent",
      apply: (t) => (
        <span className="bg-gradient-to-r from-indigo-500 via-pink-500 to-orange-400 bg-clip-text text-transparent">{t}</span>
      ),
    },
    {
      id: "random",
      label: "Random",
      preview: "",
      apply: (t) => (
        <LetterSpan
          chars={t}
          getColor={(i) => randomColors[i % Math.max(randomColors.length, 1)] || randomHex()}
        />
      ),
    },
  ];

  const activeStyle = STYLES.find(s => s.id === styleId)!;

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

  const displayText = text || "Your Name";

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "hsl(0 0% 7%)" }}>

      {/* Header */}
      <header className="border-b border-border px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
            style={{
              background: "linear-gradient(135deg, #ffe066 0%, #d4af37 35%, #fff7a1 55%, #b8860b 75%, #ffd700 100%)",
              boxShadow: "0 0 10px 2px rgba(212,175,55,0.5), inset 0 1px 1px rgba(255,255,255,0.6)"
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 11 L8 3 L13 11" stroke="#3d2800" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M5 8.5 H11" stroke="#3d2800" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="8" cy="13" r="1.2" fill="#3d2800"/>
            </svg>
          </div>
          <span className="font-semibold text-foreground tracking-tight">Colored Name</span>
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

          {/* Font */}
          <div className="p-6 border-b border-border space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Font</label>
            <div className="grid grid-cols-2 gap-2">
              {FONTS.map(f => (
                <button
                  key={f.id}
                  onClick={() => setFontId(f.id)}
                  data-testid={`button-font-${f.id}`}
                  style={{ fontFamily: f.value }}
                  className={cn(
                    "px-3 py-2 text-xs rounded-md border transition-colors text-left truncate",
                    fontId === f.id
                      ? "border-primary text-primary bg-primary/10"
                      : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="p-6 border-b border-border space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Size</label>
              <span className="text-xs font-mono text-primary">{fontSize}px</span>
            </div>
            <input
              type="range"
              min={32} max={200} step={4}
              value={fontSize}
              onChange={e => setFontSize(Number(e.target.value))}
              data-testid="slider-size"
              className="w-full accent-yellow-500 cursor-pointer"
            />
          </div>

          {/* Style */}
          <div className="p-6 space-y-3 flex-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Style</label>
              {styleId === "random" && (
                <button
                  onClick={shuffle}
                  data-testid="button-shuffle"
                  className="flex items-center gap-1 text-xs text-primary hover:opacity-80 transition-opacity"
                >
                  <Shuffle className="w-3 h-3" /> Shuffle
                </button>
              )}
            </div>

            {styleId === "solid" && (
              <div className="flex items-center gap-3 mb-2">
                <input
                  type="color"
                  value={solidColor}
                  onChange={e => setSolidColor(e.target.value)}
                  data-testid="input-color"
                  className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                />
                <span className="text-xs font-mono text-muted-foreground uppercase">{solidColor}</span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2" data-testid="grid-styles">
              {STYLES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setStyleId(s.id)}
                  data-testid={`button-style-${s.id}`}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-md border text-xs font-semibold transition-colors",
                    styleId === s.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground"
                  )}
                >
                  {/* Mini preview */}
                  <span
                    className={cn("text-base font-black leading-none", s.preview)}
                    style={s.id === "solid" ? { color: solidColor } : undefined}
                  >
                    {s.id === "rainbow"
                      ? <span>
                          {["A","b","c"].map((ch, i) => (
                            <span key={i} style={{ color: RAINBOW[i] }}>{ch}</span>
                          ))}
                        </span>
                      : s.id === "random"
                      ? <span>
                          {["X","y","z"].map((ch, i) => (
                            <span key={i} style={{ color: randomColors[i] || "#fff" }}>{ch}</span>
                          ))}
                        </span>
                      : "Aa"}
                  </span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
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
            className={cn(
              "px-16 py-12 rounded-lg flex items-center justify-center",
              styleId === "neon" ? "bg-black" : "bg-transparent"
            )}
          >
            <h1
              className="leading-tight font-black break-all text-center"
              style={{ fontSize, fontFamily: font.value }}
            >
              {activeStyle.apply(displayText, fontSize, font.value)}
            </h1>
          </div>
        </main>
      </div>
    </div>
  );
}
