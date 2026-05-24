import { useState, useRef, useEffect } from "react";
import { ThumbsUp, ThumbsDown, Bug, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { toPng } from "html-to-image";
import { cn } from "@/lib/utils";

const TIER1_COLORS = [
  { id: "lightgreen",  label: "Light Green",  color: "#99ff99" },
  { id: "lightorange", label: "Light Orange", color: "#FF9966" },
  { id: "lightpink",   label: "Light Pink",   color: "#ffb3ff" },
  { id: "lightblue",   label: "Light Blue",   color: "#99ccff" },
];

const TIER2_COLORS = [
  { id: "blue",   label: "Blue",   color: "#0055ff" },
  { id: "green",  label: "Green",  color: "#1f8a1f", displayCode: "#33cc33" },
  { id: "yellow", label: "Yellow", color: "#ffff4f" },
  { id: "red",    label: "Red",    color: "#ff4d4d" },
  { id: "gray",   label: "Gray",   color: "#a3a375" },
  { id: "brown",  label: "Brown",  color: "#bf8040" },
  { id: "purple", label: "Purple", color: "#AD33ff" },
  { id: "pink",   label: "Pink",   color: "#a3006d", displayCode: "#E60099" },
];

const ALL_CURRENCIES = [
  { code: "EUR", flag: "🇪🇺", label: "Euro" },
  { code: "USD", flag: "🇺🇸", label: "US Dollar" },
  { code: "GBP", flag: "🇬🇧", label: "British Pound" },
  { code: "CHF", flag: "🇨🇭", label: "Swiss Franc" },
  { code: "JPY", flag: "🇯🇵", label: "Japanese Yen" },
  { code: "CNY", flag: "🇨🇳", label: "Chinese Yuan" },
  { code: "CAD", flag: "🇨🇦", label: "Canadian Dollar" },
  { code: "AUD", flag: "🇦🇺", label: "Australian Dollar" },
  { code: "NZD", flag: "🇳🇿", label: "New Zealand Dollar" },
  { code: "SGD", flag: "🇸🇬", label: "Singapore Dollar" },
  { code: "HKD", flag: "🇭🇰", label: "Hong Kong Dollar" },
  { code: "KRW", flag: "🇰🇷", label: "South Korean Won" },
  { code: "INR", flag: "🇮🇳", label: "Indian Rupee" },
  { code: "PLN", flag: "🇵🇱", label: "Polish Złoty" },
  { code: "CZK", flag: "🇨🇿", label: "Czech Koruna" },
  { code: "RON", flag: "🇷🇴", label: "Romanian Leu" },
  { code: "HUF", flag: "🇭🇺", label: "Hungarian Forint" },
  { code: "UAH", flag: "🇺🇦", label: "Ukrainian Hryvnia" },
  { code: "RUB", flag: "🇷🇺", label: "Russian Ruble" },
  { code: "TRY", flag: "🇹🇷", label: "Turkish Lira" },
  { code: "SEK", flag: "🇸🇪", label: "Swedish Krona" },
  { code: "NOK", flag: "🇳🇴", label: "Norwegian Krone" },
  { code: "DKK", flag: "🇩🇰", label: "Danish Krone" },
  { code: "ISK", flag: "🇮🇸", label: "Icelandic Króna" },
  { code: "HRK", flag: "🇭🇷", label: "Croatian Kuna" },
  { code: "BGN", flag: "🇧🇬", label: "Bulgarian Lev" },
  { code: "SKK", flag: "🇸🇰", label: "Slovak Koruna" },
  { code: "BRL", flag: "🇧🇷", label: "Brazilian Real" },
  { code: "MXN", flag: "🇲🇽", label: "Mexican Peso" },
  { code: "ARS", flag: "🇦🇷", label: "Argentine Peso" },
  { code: "CLP", flag: "🇨🇱", label: "Chilean Peso" },
  { code: "COP", flag: "🇨🇴", label: "Colombian Peso" },
  { code: "PEN", flag: "🇵🇪", label: "Peruvian Sol" },
  { code: "ZAR", flag: "🇿🇦", label: "South African Rand" },
  { code: "EGP", flag: "🇪🇬", label: "Egyptian Pound" },
  { code: "NGN", flag: "🇳🇬", label: "Nigerian Naira" },
  { code: "GHS", flag: "🇬🇭", label: "Ghanaian Cedi" },
  { code: "KES", flag: "🇰🇪", label: "Kenyan Shilling" },
  { code: "SAR", flag: "🇸🇦", label: "Saudi Riyal" },
  { code: "AED", flag: "🇦🇪", label: "UAE Dirham" },
  { code: "QAR", flag: "🇶🇦", label: "Qatari Riyal" },
  { code: "ILS", flag: "🇮🇱", label: "Israeli Shekel" },
  { code: "PKR", flag: "🇵🇰", label: "Pakistani Rupee" },
  { code: "BDT", flag: "🇧🇩", label: "Bangladeshi Taka" },
  { code: "IDR", flag: "🇮🇩", label: "Indonesian Rupiah" },
  { code: "MYR", flag: "🇲🇾", label: "Malaysian Ringgit" },
  { code: "THB", flag: "🇹🇭", label: "Thai Baht" },
  { code: "VND", flag: "🇻🇳", label: "Vietnamese Dong" },
  { code: "PHP", flag: "🇵🇭", label: "Philippine Peso" },
  { code: "TWD", flag: "🇹🇼", label: "Taiwan Dollar" },
];

const DEFAULT_VISIBLE = new Set(["USD","GBP","PLN","CZK","RON","HUF","UAH","RUB","TRY","BRL","CAD","AUD","CHF","JPY","SEK","NOK","DKK","ZAR","SAR","AED"]);
const ZERO_DECIMALS = new Set(["HUF","RUB","KRW","IDR","VND","ISK","CLP","NGN"]);

function CurrencyChecker() {
  const [rates, setRates] = useState<Record<string, number> | null>(null);
  const [amount, setAmount] = useState("10");
  const [base, setBase] = useState("EUR");
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState<Set<string>>(new Set(DEFAULT_VISIBLE));
  const [managing, setManaging] = useState(false);

  const fetchRates = async (b = base) => {
    try {
      setError(false);
      const res = await fetch(`https://open.er-api.com/v6/latest/${b}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRates(data.rates as Record<string, number>);
      setUpdatedAt(new Date());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchRates(base);
    const id = setInterval(() => fetchRates(base), 60_000);
    return () => clearInterval(id);
  }, [base]);

  const toggleVisible = (code: string) => {
    setVisible(prev => {
      const next = new Set(prev);
      next.has(code) ? next.delete(code) : next.add(code);
      return next;
    });
  };

  const parsed = parseFloat(amount) || 0;
  const searchLower = search.toLowerCase();

  const filtered = ALL_CURRENCIES.filter(c =>
    c.code !== base &&
    (c.code.toLowerCase().includes(searchLower) || c.label.toLowerCase().includes(searchLower))
  );

  const displayed = managing ? filtered : filtered.filter(c => visible.has(c.code));

  return (
    <div className="p-5 border-t border-border space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">💱 Live Currency</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setManaging(m => !m)}
            className={cn("text-xs px-2 py-0.5 rounded border transition-colors",
              managing ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {managing ? "Done" : "Manage"}
          </button>
          <button onClick={() => fetchRates(base)} title="Refresh" className="text-muted-foreground hover:text-foreground transition-colors text-xs">
            ↻
          </button>
        </div>
      </div>

      {/* Amount + base */}
      <div className="flex gap-2">
        <input
          type="number"
          min="0"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className="w-24 bg-background border border-border rounded-md px-2 py-1.5 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <select
          value={base}
          onChange={e => { setBase(e.target.value); setLoading(true); }}
          className="flex-1 bg-background border border-border rounded-md px-2 py-1.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
        >
          {ALL_CURRENCIES.map(c => (
            <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.label}</option>
          ))}
        </select>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search currency…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full bg-background border border-border rounded-md px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />

      {/* Status */}
      {loading && <div className="text-xs text-muted-foreground animate-pulse">Loading rates…</div>}
      {error && <div className="text-xs text-red-400">Failed to load rates. Check connection.</div>}

      {/* Results */}
      {!loading && !error && rates && (
        <div className="space-y-0.5 max-h-64 overflow-y-auto pr-1">
          {displayed.length === 0 && (
            <p className="text-xs text-muted-foreground py-2">No currencies match.</p>
          )}
          {displayed.map(({ code, flag, label }) => {
            const rate = rates[code];
            if (!rate) return null;
            const converted = (parsed * rate).toFixed(ZERO_DECIMALS.has(code) ? 0 : 2);
            const isOn = visible.has(code);
            return (
              <div
                key={code}
                className={cn(
                  "flex items-center justify-between py-1.5 px-1 rounded transition-colors border-b border-border/30 last:border-0",
                  managing && "hover:bg-border/20 cursor-pointer"
                )}
                onClick={managing ? () => toggleVisible(code) : undefined}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {managing && (
                    <div className={cn("w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0",
                      isOn ? "bg-primary border-primary" : "border-border"
                    )}>
                      {isOn && <span className="text-[9px] text-primary-foreground font-bold leading-none">✓</span>}
                    </div>
                  )}
                  <span className="text-xs text-muted-foreground">{flag}</span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-foreground leading-tight">{code}</span>
                    {managing && <span className="text-[10px] text-muted-foreground/70 truncate leading-tight">{label}</span>}
                  </div>
                </div>
                {!managing && (
                  <span className="text-xs font-mono font-semibold text-foreground tabular-nums">{converted}</span>
                )}
                {managing && (
                  <span className="text-xs font-mono text-muted-foreground tabular-nums">{converted}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {updatedAt && !managing && (
        <p className="text-[10px] text-muted-foreground/60 text-right">
          Updated {updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          {" · "}{visible.size} shown
        </p>
      )}
      {managing && (
        <p className="text-[10px] text-muted-foreground/60 text-right">
          {visible.size} selected — click rows to toggle
        </p>
      )}
    </div>
  );
}

function MonthSelector({ months, setMonths, options = [1, 2, 3] }: { months: number; setMonths: (m: number) => void; options?: number[] }) {
  const colsClass = options.length === 2 ? "grid-cols-2" : "grid-cols-3";
  return (
    <div className={`grid ${colsClass} gap-1`}>
      {options.map(m => (
        <button
          key={m}
          onClick={() => setMonths(m)}
          className={cn(
            "py-2 text-xs font-semibold rounded-md border transition-colors text-center",
            months === m
              ? "bg-primary border-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          {m} {m === 1 ? "month" : "months"}
        </button>
      ))}
    </div>
  );
}

function PricingMarquee({ text }: { text: string }) {
  const repeated = `${text}  ·  ${text}  ·  `;
  return (
    <div className="marquee-track rounded-md border border-border bg-primary/5 py-1.5">
      <span className="marquee-content text-[11px] font-semibold text-primary/80 tracking-wide">
        <span className="px-4">{repeated}</span>
        <span className="px-4" aria-hidden>{repeated}</span>
      </span>
    </div>
  );
}

function BugReportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const body = name.trim()
        ? `**From:** ${name.trim()}\n\n${message.trim()}`
        : message.trim();
      const r = await fetch("/api/bug-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: body }),
      });
      if (r.ok) {
        setSent(true);
        setName("");
        setMessage("");
        setTimeout(() => {
          setSent(false);
          onClose();
        }, 1800);
      }
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-2xl p-6 flex flex-col gap-4 mx-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🐛</span>
            <h2 className="text-base font-bold tracking-wide uppercase text-foreground">Report a Bug</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Found something broken? Describe what happened and it'll be sent straight to the developer.
        </p>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-primary">
            Name <span className="font-normal" style={{ color: "#a08060" }}>(optional)</span>
          </label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your name or username"
            disabled={sending || sent}
            className="w-full rounded-md border border-border bg-input text-foreground text-sm px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-primary">
            Bug Message <span className="text-orange-400">*</span>
          </label>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Describe the bug — what you did, what you expected, what happened..."
            rows={5}
            disabled={sending || sent}
            className="w-full rounded-md border border-border bg-input text-foreground text-sm px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onClose}
            disabled={sending || sent}
            className="px-4 py-2 rounded-md text-sm font-semibold text-muted-foreground hover:text-foreground border border-border transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={sending || sent || !message.trim()}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-semibold transition-all",
              sent
                ? "bg-green-600 text-white"
                : "bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40"
            )}
          >
            {sent ? "✓ Sent!" : sending ? "Sending…" : "Send Report"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FeedbackBlock() {
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [voted, setVoted] = useState<"like" | "dislike" | null>(() => (localStorage.getItem("fb_voted") as "like" | "dislike" | null));

  useEffect(() => {
    fetch("/api/votes")
      .then(r => r.json())
      .then(d => { setLikes(d.likes); setDislikes(d.dislikes); })
      .catch(() => {});
  }, []);

  const vote = async (type: "like" | "dislike") => {
    if (voted === type) {
      const r = await fetch(`/api/votes/${type}`, { method: "DELETE" });
      const d = await r.json();
      setLikes(d.likes); setDislikes(d.dislikes);
      setVoted(null);
      localStorage.removeItem("fb_voted");
      return;
    }
    if (voted) {
      await fetch(`/api/votes/${voted}`, { method: "DELETE" });
    }
    const r = await fetch(`/api/votes/${type}`, { method: "POST" });
    const d = await r.json();
    setLikes(d.likes); setDislikes(d.dislikes);
    setVoted(type);
    localStorage.setItem("fb_voted", type);
  };

  return (
    <div className="flex items-center gap-3 border border-border rounded-md px-4 py-2 bg-card">
      <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground whitespace-nowrap">
        Did you enjoy this app?
      </span>
      <div className="flex items-center gap-2">
        <button
          onClick={() => vote("like")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold text-sm transition-all border",
            voted === "like"
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:border-primary hover:text-primary"
          )}
        >
          <ThumbsUp className="w-3.5 h-3.5" />
          Like
          <span className={cn(
            "text-xs font-mono px-1 py-0.5 rounded",
            voted === "like" ? "bg-black/20" : "bg-border/60"
          )}>{likes}</span>
        </button>
        <button
          onClick={() => vote("dislike")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold text-sm transition-all border",
            voted === "dislike"
              ? "bg-muted text-foreground border-muted-foreground"
              : "border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground"
          )}
        >
          <ThumbsDown className="w-3.5 h-3.5" />
          Dislike
          <span className={cn(
            "text-xs font-mono px-1 py-0.5 rounded",
            voted === "dislike" ? "bg-black/20" : "bg-border/60"
          )}>{dislikes}</span>
        </button>
      </div>
      {voted === "like" && (
        <span className="text-xs text-primary whitespace-nowrap animate-in fade-in duration-300">🎉 Thanks for the love!</span>
      )}
      {voted === "dislike" && (
        <span className="text-xs text-muted-foreground whitespace-nowrap animate-in fade-in duration-300">😔 We'll improve!</span>
      )}
    </div>
  );
}

function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function ColorWheel({ color, onChange }: { color: string; onChange: (c: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lightness, setLightness] = useState(55);
  const SIZE = 200;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const center = SIZE / 2;
    const radius = center - 2;
    ctx.clearRect(0, 0, SIZE, SIZE);
    for (let angle = 0; angle < 360; angle += 1) {
      const start = (angle - 0.5) * (Math.PI / 180);
      const end = (angle + 0.5) * (Math.PI / 180);
      const grad = ctx.createRadialGradient(center, center, 0, center, center, radius);
      grad.addColorStop(0, `hsl(${angle}, 0%, ${lightness}%)`);
      grad.addColorStop(1, `hsl(${angle}, 100%, ${lightness}%)`);
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }, [lightness]);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = SIZE / 2;
    const x = (e.clientX - rect.left) * (SIZE / rect.width) - cx;
    const y = (e.clientY - rect.top) * (SIZE / rect.height) - cx;
    const dist = Math.sqrt(x * x + y * y);
    if (dist > cx) return;
    const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    const sat = Math.min((dist / (cx - 2)) * 100, 100);
    onChange(hslToHex(hue, sat, lightness));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          onClick={pick}
          className="rounded-full cursor-crosshair border-2 border-border"
          style={{ width: SIZE, height: SIZE }}
        />
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div
            className="w-10 h-10 rounded-full border-4 border-white shadow-lg"
            style={{ backgroundColor: color }}
          />
        </div>
      </div>
      <div className="w-full flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Dark</span>
        <input
          type="range" min={15} max={85} value={lightness}
          onChange={e => setLightness(Number(e.target.value))}
          className="flex-1 accent-yellow-500 cursor-pointer"
        />
        <span className="text-xs text-muted-foreground">Light</span>
      </div>
    </div>
  );
}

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
  const [bugOpen, setBugOpen] = useState(false);
  const [tier, setTier] = useState<1 | 2 | 3>(1);
  const [selectedColorId, setSelectedColorId] = useState("lightgreen");
  const [pricing, setPricing] = useState<"regular" | "discount" | "1plus1">("regular");
  const [months, setMonths] = useState(1);
  const [tier3Color, setTier3Color] = useState("#ff0000");
  const fmt = (n: number) => { const r = Math.round(n * 100) / 100; return r % 1 === 0 ? String(r) : r.toFixed(2); };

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
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border border-primary/60 rounded-md px-5 py-2 text-primary font-bold text-sm tracking-widest select-none" style={{ letterSpacing: "0.12em" }}>
            ✦ Created by Dania ✦
          </div>
          <button
            onClick={() => setBugOpen(true)}
            className="flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground hover:border-primary/60 transition-all bg-card"
          >
            🐛 Report Bug
          </button>
          <FeedbackBlock />
        </div>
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
                  onClick={() => { setTier(t); setMonths(1); }}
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
                {/* Price display — Tier 1 has a special 6-month bundle price */}
                {(() => {
                  const t1Eur = months === 6 ? 27 : 6 * months;
                  const t1Usd = months === 6 ? 31.50 : 7 * months;
                  return (
                    <div className="mt-2 flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-md border border-border bg-primary/5">
                      {pricing === "regular" && (
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-primary">{fmt(t1Eur)}€</span>
                          <span className="text-muted-foreground text-xs">/</span>
                          <span className="text-base font-bold text-primary">{fmt(t1Usd)}$</span>
                        </div>
                      )}
                      {pricing === "discount" && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs line-through text-muted-foreground">{fmt(t1Eur)}€ / {fmt(t1Usd)}$</span>
                          <span className="text-base font-bold text-primary">{fmt(t1Eur * 0.8)}€</span>
                          <span className="text-muted-foreground text-xs">/</span>
                          <span className="text-base font-bold text-primary">{fmt(t1Usd * 0.8)}$</span>
                          <span className="text-xs font-semibold text-green-400 ml-1">-20%</span>
                        </div>
                      )}
                      {pricing === "1plus1" && (
                        <div className="flex flex-col items-center gap-0.5">
                          <div className="flex items-center gap-1">
                            <span className="text-base font-bold text-primary">{fmt(t1Eur * 1.5)}€</span>
                            <span className="text-muted-foreground text-xs">/</span>
                            <span className="text-base font-bold text-primary">{fmt(t1Usd * 1.5)}$</span>
                          </div>
                          <span className="text-xs text-muted-foreground">1st full + 2nd at <span className="text-green-400 font-semibold">50% off</span></span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Month selector */}
                <MonthSelector months={months} setMonths={setMonths} options={[1, 6]} />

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
                <PricingMarquee text="✦ The Discount is exclusively available on special occasions — Saint Patrick's Day, Easter, Christmas & more ✦" />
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

                {/* Price display — Tier 2 has a special 6-month bundle price */}
                {(() => {
                  const t2Eur = months === 6 ? 55 : 11 * months;
                  const t2Usd = months === 6 ? 65 : 13 * months;
                  return (
                    <div className="mt-2 flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-md border border-border bg-primary/5">
                      {pricing === "regular" && (
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-primary">{fmt(t2Eur)}€</span>
                          <span className="text-muted-foreground text-xs">/</span>
                          <span className="text-base font-bold text-primary">{fmt(t2Usd)}$</span>
                        </div>
                      )}
                      {pricing === "discount" && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs line-through text-muted-foreground">{fmt(t2Eur)}€ / {fmt(t2Usd)}$</span>
                          <span className="text-base font-bold text-primary">{fmt(t2Eur * 0.8)}€</span>
                          <span className="text-muted-foreground text-xs">/</span>
                          <span className="text-base font-bold text-primary">{fmt(t2Usd * 0.8)}$</span>
                          <span className="text-xs font-semibold text-green-400 ml-1">-20%</span>
                        </div>
                      )}
                      {pricing === "1plus1" && (
                        <div className="flex flex-col items-center gap-0.5">
                          <div className="flex items-center gap-1">
                            <span className="text-base font-bold text-primary">{fmt(t2Eur * 1.5)}€</span>
                            <span className="text-muted-foreground text-xs">/</span>
                            <span className="text-base font-bold text-primary">{fmt(t2Usd * 1.5)}$</span>
                          </div>
                          <span className="text-xs text-muted-foreground">1st full + 2nd at <span className="text-green-400 font-semibold">50% off</span></span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Month selector */}
                <MonthSelector months={months} setMonths={setMonths} options={[1, 6]} />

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
                <PricingMarquee text="✦ The Discount is exclusively available on special occasions — Saint Patrick's Day, Easter, Christmas & more ✦" />
              </>
            )}
            {tier === 3 && (
              <>
                {/* Circular color wheel */}
                <ColorWheel color={tier3Color} onChange={setTier3Color} />
                <div className="flex items-center gap-2 px-1">
                  <div className="w-6 h-6 rounded border border-border shrink-0" style={{ backgroundColor: tier3Color }} />
                  <input
                    value={tier3Color}
                    onChange={e => {
                      const v = e.target.value.startsWith("#") ? e.target.value : "#" + e.target.value;
                      if (/^#[0-9a-fA-F]{0,6}$/.test(v)) {
                        setTier3Color(v);
                      }
                    }}
                    onBlur={e => {
                      if (!/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                        setTier3Color("#ff0000");
                      }
                    }}
                    maxLength={7}
                    placeholder="#rrggbb"
                    className="flex-1 bg-input text-foreground font-mono text-sm font-bold uppercase px-2 py-1.5 rounded-md border border-border focus:outline-none focus:ring-1 focus:ring-ring"
                    style={{ color: /^#[0-9a-fA-F]{6}$/.test(tier3Color) ? tier3Color : undefined }}
                  />
                </div>

                {/* Price display — Tier 3 has a special 3-month bundle price */}
                {(() => {
                  const t3Eur = months === 3 ? 110 : 44 * months;
                  const t3Usd = months === 3 ? 127.50 : 51 * months;
                  return (
                    <div className="flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-md border border-border bg-primary/5">
                      {pricing === "regular" && (
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-primary">{fmt(t3Eur)}€</span>
                          <span className="text-muted-foreground text-xs">/</span>
                          <span className="text-base font-bold text-primary">{fmt(t3Usd)}$</span>
                        </div>
                      )}
                      {pricing === "discount" && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs line-through text-muted-foreground">{fmt(t3Eur)}€ / {fmt(t3Usd)}$</span>
                          <span className="text-base font-bold text-primary">{fmt(t3Eur * 0.8)}€</span>
                          <span className="text-muted-foreground text-xs">/</span>
                          <span className="text-base font-bold text-primary">{fmt(t3Usd * 0.8)}$</span>
                          <span className="text-xs font-semibold text-green-400 ml-1">-20%</span>
                        </div>
                      )}
                      {pricing === "1plus1" && (
                        <div className="flex flex-col items-center gap-0.5">
                          <div className="flex items-center gap-1">
                            <span className="text-base font-bold text-primary">{fmt(t3Eur * 1.5)}€</span>
                            <span className="text-muted-foreground text-xs">/</span>
                            <span className="text-base font-bold text-primary">{fmt(t3Usd * 1.5)}$</span>
                          </div>
                          <span className="text-xs text-muted-foreground">1st full + 2nd at <span className="text-green-400 font-semibold">50% off</span></span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Month selector */}
                <MonthSelector months={months} setMonths={setMonths} options={[1, 2, 3]} />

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
                <PricingMarquee text="✦ The Discount is exclusively available on special occasions — Saint Patrick's Day, Easter, Christmas & more ✦" />
              </>
            )}
          </div>

          <CurrencyChecker />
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

      <BugReportModal open={bugOpen} onClose={() => setBugOpen(false)} />
    </div>
  );
}
