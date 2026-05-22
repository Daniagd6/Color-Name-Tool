import { useState, useRef, useCallback, useEffect } from "react";
import { Download, Sun, Moon, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

// declare global interface for html2canvas
declare global {
  interface Window {
    html2canvas: any;
  }
}

type NameStyle = {
  id: string;
  name: string;
  type: "solid" | "gradient" | "neon" | "letter-based";
  className?: string;
};

const STYLES: NameStyle[] = [
  { id: "solid", name: "Solid Color", type: "solid" },
  { id: "gradient", name: "Soft Gradient", type: "gradient", className: "bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-pink-500" },
  { id: "rainbow", name: "Rainbow Text", type: "letter-based" },
  { id: "neon", name: "Neon Glow", type: "neon", className: "text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.8)]" },
  { id: "metallic", name: "Gold Shimmer", type: "gradient", className: "bg-clip-text text-transparent bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-800" },
  { id: "fire", name: "Fire Blaze", type: "gradient", className: "bg-clip-text text-transparent bg-gradient-to-t from-red-600 via-orange-500 to-yellow-400" },
  { id: "ocean", name: "Deep Ocean", type: "gradient", className: "bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-teal-400 to-cyan-300" },
  { id: "sunset", name: "Sunset Horizon", type: "gradient", className: "bg-clip-text text-transparent bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400" },
  { id: "random", name: "Random Chaos", type: "letter-based" },
];

const FONTS = [
  { id: "sans", name: "Outfit (Modern)", value: "var(--font-sans)" },
  { id: "serif", name: "Playfair (Elegant)", value: "var(--font-serif)" },
  { id: "mono", name: "Space Mono (Code)", value: "var(--font-mono)" },
  { id: "display", name: "Syne (Bold)", value: "var(--font-display)" },
];

const RAINBOW_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];

function getRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

export default function Home() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [name, setName] = useState("Awesome");
  const [activeStyleId, setActiveStyleId] = useState<string>("gradient");
  const [fontSize, setFontSize] = useState([120]);
  const [fontFamily, setFontFamily] = useState(FONTS[0].value);
  const [solidColor, setSolidColor] = useState("#8b5cf6");
  const [randomColors, setRandomColors] = useState<string[]>([]);
  
  const displayRef = useRef<HTMLDivElement>(null);
  
  const activeStyle = STYLES.find(s => s.id === activeStyleId) || STYLES[0];

  const randomizeColors = useCallback(() => {
    setRandomColors(Array.from({ length: 50 }, () => getRandomColor()));
  }, []);

  useEffect(() => {
    if (activeStyleId === "random" && randomColors.length === 0) {
      randomizeColors();
    }
  }, [activeStyleId, randomColors.length, randomizeColors]);

  const handleDownload = async () => {
    if (!displayRef.current) return;
    
    try {
      // Dynamically load html2canvas to avoid pnpm workspace issues
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      
      const canvas = await window.html2canvas(displayRef.current, {
        backgroundColor: activeStyle.type === "neon" ? "#09090b" : null,
        scale: 2
      });
      
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `colored-name-${name.toLowerCase() || "download"}.png`;
      link.href = dataUrl;
      link.click();
      toast({ title: "Downloaded successfully!", description: "Your colorful name is saved." });
    } catch (err) {
      toast({ title: "Failed to download", description: "Something went wrong saving the image.", variant: "destructive" });
    }
  };

  const renderText = (text: string, style: NameStyle) => {
    if (!text) return "\u00A0"; // non-breaking space to maintain height

    if (style.type === "letter-based") {
      return text.split("").map((char, i) => {
        let color = "";
        if (style.id === "rainbow") color = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
        if (style.id === "random") color = randomColors[i % randomColors.length] || getRandomColor();
        
        return (
          <span key={i} style={{ color }} className="inline-block transition-colors duration-300">
            {char === " " ? "\u00A0" : char}
          </span>
        );
      });
    }

    if (style.type === "solid") {
      return <span style={{ color: solidColor }} className="transition-colors duration-200">{text}</span>;
    }

    return (
      <span className={cn(style.className, "transition-all duration-500")}>
        {text}
      </span>
    );
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col md:flex-row overflow-hidden selection:bg-primary/20">
      
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 lg:w-[400px] border-b md:border-r border-border bg-card p-6 flex flex-col h-auto md:h-screen md:sticky top-0 z-10 overflow-y-auto shrink-0 shadow-xl shadow-black/5">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="w-6 h-6" />
            <h1 className="text-xl font-bold font-display tracking-tight">Colored Name</h1>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            data-testid="button-theme-toggle"
            className="rounded-full"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        </div>

        <div className="space-y-8 flex-1">
          {/* Name Input */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Your Text</label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Type something..."
              className="text-lg py-6 font-medium rounded-xl border-primary/20 focus-visible:ring-primary/30"
              data-testid="input-name"
              maxLength={30}
            />
          </div>

          {/* Font Picker */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Typography</label>
            <Select value={fontFamily} onValueChange={setFontFamily}>
              <SelectTrigger className="py-6 rounded-xl" data-testid="select-font">
                <SelectValue placeholder="Select a font" />
              </SelectTrigger>
              <SelectContent>
                {FONTS.map(font => (
                  <SelectItem key={font.id} value={font.value} style={{ fontFamily: font.value }} className="text-base">
                    {font.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Size Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Size</label>
              <span className="text-sm text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded-md">{fontSize[0]}px</span>
            </div>
            <Slider 
              value={fontSize} 
              onValueChange={setFontSize} 
              min={32} 
              max={200} 
              step={4}
              className="py-4"
              data-testid="slider-size"
            />
          </div>

          {/* Style Picker */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Visual Style</label>
              {activeStyleId === "random" && (
                <Button variant="outline" size="sm" onClick={randomizeColors} className="h-8 px-3 rounded-full text-xs">
                  <Wand2 className="w-3 h-3 mr-1.5" /> Shuffle
                </Button>
              )}
            </div>
            
            {activeStyleId === "solid" && (
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl mb-3 border border-border/50">
                <input 
                  type="color" 
                  value={solidColor} 
                  onChange={(e) => setSolidColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
                  data-testid="input-color-picker"
                />
                <span className="text-sm font-mono text-muted-foreground uppercase">{solidColor}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3" data-testid="grid-styles">
              {STYLES.map(style => (
                <button
                  key={style.id}
                  onClick={() => setActiveStyleId(style.id)}
                  data-testid={`button-style-${style.id}`}
                  className={cn(
                    "p-4 rounded-xl text-left border-2 transition-all duration-200 active:scale-[0.98]",
                    activeStyleId === style.id 
                      ? "border-primary bg-primary/5 shadow-sm shadow-primary/10" 
                      : "border-transparent bg-muted hover:bg-muted/80 hover:border-border"
                  )}
                >
                  <div className="text-base font-bold mb-1 truncate" style={{ fontFamily }}>
                    {renderText(style.name, style)}
                  </div>
                  <div className="text-xs text-muted-foreground font-medium">{style.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Display Area */}
      <div className="flex-1 flex flex-col relative bg-pattern">
        <div className="absolute top-6 right-6 z-20">
          <Button 
            onClick={handleDownload} 
            size="lg"
            className="rounded-full shadow-lg hover:shadow-xl transition-all shadow-primary/20 px-6 font-semibold"
            data-testid="button-download"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Image
          </Button>
        </div>

        <div className="flex-1 flex items-center justify-center p-8 md:p-16 overflow-hidden min-h-[500px]">
          {/* The downloadable container */}
          <div 
            ref={displayRef}
            className={cn(
              "relative px-12 py-16 flex items-center justify-center text-center max-w-full rounded-[2rem] transition-colors duration-500",
              activeStyle.type === "neon" ? "bg-zinc-950" : "bg-transparent"
            )}
            data-testid="container-name-display"
          >
            <h2 
              className={cn(
                "leading-tight tracking-tight break-words hyphens-auto",
                activeStyle.type === "neon" && "text-shadow-neon"
              )}
              style={{ 
                fontFamily, 
                fontSize: `${fontSize[0]}px`,
                fontWeight: activeStyle.type === "neon" ? 400 : 800
              }}
            >
              {renderText(name || "Type something...", activeStyle)}
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
}