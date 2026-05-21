import { useState, useEffect, useRef, useCallback } from "react";

// ─── CONSTANTS & DATA ───────────────────────────────────────────────
const COLORS = {
  bg: "#06080d",
  card: "rgba(13,17,28,0.85)",
  cardBorder: "rgba(56,189,248,0.08)",
  accent: "#00e5ff",
  accentDim: "rgba(0,229,255,0.15)",
  green: "#00e676",
  red: "#ff1744",
  gold: "#ffd740",
  purple: "#b388ff",
  textPrimary: "#e8eaed",
  textSecondary: "#8892a4",
  glass: "rgba(15,20,35,0.72)",
  glassBorder: "rgba(255,255,255,0.06)",
};

const INSTRUMENTS = [
  { sym: "NAS100", name: "NASDAQ 100", base: 21450, vol: 85 },
  { sym: "US30", name: "Dow Jones", base: 42800, vol: 120 },
  { sym: "SPX500", name: "S&P 500", base: 5920, vol: 28 },
  { sym: "XAUUSD", name: "Gold", base: 2385, vol: 12 },
  { sym: "EURUSD", name: "EUR/USD", base: 1.0872, vol: 0.003 },
  { sym: "BTCUSD", name: "Bitcoin", base: 107500, vol: 1200 },
  { sym: "DXY", name: "Dollar Index", base: 104.35, vol: 0.4 },
  { sym: "VIX", name: "Volatility", base: 13.8, vol: 0.6 },
];

const ECON_EVENTS = [
  { time: "08:30", title: "Core CPI m/m", impact: "high", currency: "USD", forecast: "0.3%", previous: "0.4%", actual: null, countdown: 3420 },
  { time: "10:00", title: "FOMC Statement", impact: "high", currency: "USD", forecast: "-", previous: "-", actual: null, countdown: 8820 },
  { time: "08:30", title: "Non-Farm Payrolls", impact: "high", currency: "USD", forecast: "185K", previous: "177K", actual: null, countdown: 1200 },
  { time: "10:00", title: "ISM Manufacturing PMI", impact: "medium", currency: "USD", forecast: "49.8", previous: "49.2", actual: null, countdown: 14400 },
  { time: "14:00", title: "Fed Interest Rate Decision", impact: "high", currency: "USD", forecast: "5.50%", previous: "5.50%", actual: null, countdown: 28800 },
  { time: "08:30", title: "GDP q/q", impact: "high", currency: "USD", forecast: "2.4%", previous: "3.4%", actual: null, countdown: 43200 },
  { time: "08:30", title: "Unemployment Claims", impact: "medium", currency: "USD", forecast: "215K", previous: "219K", actual: "212K", countdown: 0 },
  { time: "04:00", title: "ECB Press Conference", impact: "high", currency: "EUR", forecast: "-", previous: "-", actual: null, countdown: 57600 },
  { time: "09:45", title: "Flash Services PMI", impact: "low", currency: "USD", forecast: "51.2", previous: "51.3", actual: null, countdown: 72000 },
  { time: "19:00", title: "FOMC Meeting Minutes", impact: "medium", currency: "USD", forecast: "-", previous: "-", actual: null, countdown: 86400 },
];

const AI_INSIGHTS = [
  { type: "bullish", title: "NAS100 Bullish Momentum", text: "Smart money accumulation detected above 21,400. Institutional order flow shows aggressive buying at the 4H demand zone. Expect continuation toward 21,600 if 21,480 holds as support.", confidence: 87 },
  { type: "warning", title: "XAUUSD Volatility Spike", text: "Gold entering high-volatility regime ahead of CPI release. ATR expanding on 1H timeframe. Reduce position sizing by 40% and widen stops. Liquidity pools visible at 2,395 and 2,370.", confidence: 92 },
  { type: "bearish", title: "DXY Reversal Signal", text: "Dollar Index showing bearish divergence on RSI across 4H and Daily. Liquidity sweep above 104.50 completed. Expecting mean reversion to 103.80 zone. EUR pairs may benefit.", confidence: 78 },
  { type: "neutral", title: "BTC Range Consolidation", text: "Bitcoin locked in 106K-109K range. No clear directional bias until breakout. Wait for 4H close above 109,200 or below 105,800 for entry. Smart money positioning neutral.", confidence: 65 },
  { type: "bullish", title: "SPX500 Trend Strength", text: "S&P showing strong trend continuation. ADX at 28 and rising. Pullbacks to 5,890 are buy opportunities. Institutional positioning remains net long. Target: 5,960.", confidence: 83 },
];

const SIGNALS = [
  { sym: "NAS100", direction: "BUY", entry: "21,420 - 21,440", tp1: "21,520", tp2: "21,600", tp3: "21,680", sl: "21,350", rr: "1:3.2", confidence: 88, status: "active", time: "2m ago" },
  { sym: "XAUUSD", direction: "SELL", entry: "2,392 - 2,395", tp1: "2,378", tp2: "2,365", tp3: "2,350", sl: "2,404", rr: "1:4.1", confidence: 82, status: "active", time: "8m ago" },
  { sym: "EURUSD", direction: "BUY", entry: "1.0865 - 1.0870", tp1: "1.0895", tp2: "1.0920", tp3: "1.0950", sl: "1.0840", rr: "1:2.8", confidence: 76, status: "pending", time: "15m ago" },
  { sym: "BTCUSD", direction: "BUY", entry: "107,200 - 107,500", tp1: "108,400", tp2: "109,200", tp3: "110,000", sl: "106,500", rr: "1:2.5", confidence: 71, status: "hit_tp1", time: "1h ago" },
];

const LEADERBOARD = [
  { rank: 1, name: "AlphaVortex", winRate: 94.2, pnl: "+$48,720", trades: 156, riskScore: 98, badge: "🏆", streak: 12 },
  { rank: 2, name: "DarkPool_X", winRate: 91.8, pnl: "+$41,350", trades: 203, riskScore: 95, badge: "🥈", streak: 8 },
  { rank: 3, name: "LiquidityHunter", winRate: 89.5, pnl: "+$37,900", trades: 178, riskScore: 92, badge: "🥉", streak: 15 },
  { rank: 4, name: "SmartMoney_Pro", winRate: 87.3, pnl: "+$33,200", trades: 145, riskScore: 90, badge: "⭐", streak: 6 },
  { rank: 5, name: "IchimokuKing", winRate: 85.1, pnl: "+$29,800", trades: 192, riskScore: 88, badge: "⭐", streak: 9 },
  { rank: 6, name: "OrderFlow_Elite", winRate: 83.7, pnl: "+$26,400", trades: 167, riskScore: 85, badge: "💎", streak: 4 },
  { rank: 7, name: "VWAPWarrior", winRate: 82.4, pnl: "+$23,100", trades: 211, riskScore: 83, badge: "💎", streak: 7 },
  { rank: 8, name: "FibMaster_99", winRate: 80.9, pnl: "+$19,750", trades: 134, riskScore: 81, badge: "🔥", streak: 5 },
];

// ─── HELPERS ─────────────────────────────────────────────────────────
function genPriceHistory(base, vol, len = 60) {
  let p = base;
  return Array.from({ length: len }, () => {
    p += (Math.random() - 0.48) * vol * 0.15;
    return p;
  });
}

function formatPrice(val, sym) {
  if (sym === "EURUSD") return val.toFixed(5);
  if (sym === "VIX" || sym === "DXY") return val.toFixed(2);
  if (val > 1000) return val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return val.toFixed(2);
}

function formatCountdown(s) {
  if (s <= 0) return "RELEASED";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

// ─── MINI SPARKLINE ──────────────────────────────────────────────────
function Sparkline({ data, color, w = 120, h = 36 }) {
  if (!data.length) return null;
  const mn = Math.min(...data), mx = Math.max(...data);
  const range = mx - mn || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - mn) / range) * h * 0.85 - 2}`).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={`url(#sg-${color.replace("#", "")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── GLOWING BUTTON ──────────────────────────────────────────────────
function GlowBtn({ children, onClick, variant = "primary", size = "md", style = {} }) {
  const base = {
    border: "none", cursor: "pointer", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
    borderRadius: 8, transition: "all 0.3s ease", position: "relative", overflow: "hidden",
    padding: size === "sm" ? "6px 14px" : size === "lg" ? "14px 32px" : "10px 22px",
    fontSize: size === "sm" ? 11 : size === "lg" ? 15 : 13,
    ...(variant === "primary" ? { background: `linear-gradient(135deg, ${COLORS.accent}, #007cf0)`, color: "#000", boxShadow: `0 0 20px ${COLORS.accentDim}` }
      : variant === "gold" ? { background: `linear-gradient(135deg, ${COLORS.gold}, #ff9100)`, color: "#000" }
        : variant === "danger" ? { background: `linear-gradient(135deg, ${COLORS.red}, #d50000)`, color: "#fff" }
          : { background: "rgba(255,255,255,0.06)", color: COLORS.textPrimary, border: `1px solid ${COLORS.glassBorder}` }),
    ...style,
  };
  return <button style={base} onClick={onClick} onMouseEnter={e => { e.target.style.transform = "translateY(-1px)"; e.target.style.filter = "brightness(1.2)"; }} onMouseLeave={e => { e.target.style.transform = ""; e.target.style.filter = ""; }}>{children}</button>;
}

// ─── GLASS CARD ──────────────────────────────────────────────────────
function GlassCard({ children, style = {}, glow = false, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: COLORS.glass, border: `1px solid ${COLORS.glassBorder}`,
      borderRadius: 16, padding: 20, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
      boxShadow: glow ? `0 0 40px ${COLORS.accentDim}, inset 0 1px 0 rgba(255,255,255,0.05)` : "0 4px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
      transition: "all 0.3s ease", cursor: onClick ? "pointer" : "default", ...style,
    }}>{children}</div>
  );
}

// ─── BADGE ───────────────────────────────────────────────────────────
function Badge({ text, color = COLORS.accent }) {
  return <span style={{ background: color + "22", color, padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace" }}>{text}</span>;
}

// ─── PROGRESS BAR ────────────────────────────────────────────────────
function ProgressBar({ value, color = COLORS.accent, h = 4 }) {
  return (
    <div style={{ width: "100%", height: h, background: "rgba(255,255,255,0.05)", borderRadius: h, overflow: "hidden" }}>
      <div style={{ width: `${Math.min(100, value)}%`, height: "100%", background: `linear-gradient(90deg, ${color}, ${color}88)`, borderRadius: h, transition: "width 1s ease", boxShadow: `0 0 8px ${color}44` }} />
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────
export default function BrayitanTerminal() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [activeDash, setActiveDash] = useState("markets");
  const [prices, setPrices] = useState(() => INSTRUMENTS.map(i => ({ ...i, price: i.base, change: 0, pct: 0, history: genPriceHistory(i.base, i.vol), sentiment: Math.random() > 0.5 ? "bullish" : "bearish", strength: Math.floor(Math.random() * 40) + 60 })));
  const [eventTimers, setEventTimers] = useState(() => ECON_EVENTS.map(e => e.countdown));
  const [journalEntries, setJournalEntries] = useState([
    { id: 1, date: "2026-05-19", sym: "NAS100", direction: "BUY", entry: 21380, exit: 21520, pnl: 140, emotion: "Confident", note: "Clean breakout from 4H consolidation. Waited for retest.", rr: "1:3.5", result: "win" },
    { id: 2, date: "2026-05-18", sym: "XAUUSD", direction: "SELL", entry: 2398, exit: 2410, pnl: -12, emotion: "FOMO", note: "Entered without confirmation. Need to wait for structure break.", rr: "1:1.2", result: "loss" },
    { id: 3, date: "2026-05-17", sym: "EURUSD", direction: "BUY", entry: 1.0842, exit: 1.0895, pnl: 53, emotion: "Disciplined", note: "Textbook demand zone reaction. Followed the plan.", rr: "1:2.8", result: "win" },
  ]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "", plan: "pro" });
  const [isRegistering, setIsRegistering] = useState(false);
  const tickRef = useRef(null);

  // Price ticker
  useEffect(() => {
    tickRef.current = setInterval(() => {
      setPrices(prev => prev.map(p => {
        const delta = (Math.random() - 0.485) * p.vol * 0.08;
        const np = p.price + delta;
        const change = np - p.base;
        const pct = (change / p.base) * 100;
        const nh = [...p.history.slice(1), np];
        return { ...p, price: np, change, pct, history: nh, sentiment: pct > 0.05 ? "bullish" : pct < -0.05 ? "bearish" : p.sentiment, strength: Math.max(30, Math.min(99, p.strength + (Math.random() - 0.5) * 3)) };
      }));
    }, 1500);
    return () => clearInterval(tickRef.current);
  }, []);

  // Event countdown
  useEffect(() => {
    const iv = setInterval(() => setEventTimers(t => t.map(v => Math.max(0, v - 1))), 1000);
    return () => clearInterval(iv);
  }, []);

  const handleLogin = () => {
    if (loginForm.email && loginForm.password) {
      setUser({ name: loginForm.email.split("@")[0], email: loginForm.email, plan: "pro", joined: "Jan 2026", trades: 342, winRate: 78.4, pnl: "+$12,840", rank: 24 });
      setPage("dashboard");
    }
  };

  const handleRegister = () => {
    if (registerForm.name && registerForm.email && registerForm.password) {
      setUser({ name: registerForm.name, email: registerForm.email, plan: registerForm.plan, joined: "May 2026", trades: 0, winRate: 0, pnl: "$0", rank: "-" });
      setPage("dashboard");
    }
  };

  // ─── AUTH PAGES ──────────────────────────────────────────────────
  if (page === "login") {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'JetBrains Mono', monospace", position: "relative", overflow: "hidden" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          ::selection { background: ${COLORS.accent}44; color: #fff; }
          input:focus { outline: none; border-color: ${COLORS.accent} !important; box-shadow: 0 0 20px ${COLORS.accentDim}; }
          @keyframes float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-20px) rotate(3deg); } }
          @keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }
          @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes gridMove { 0% { transform: translateY(0); } 100% { transform: translateY(40px); } }
          @keyframes scanline { 0% { top: -10%; } 100% { top: 110%; } }
          body { background: ${COLORS.bg}; }
        `}</style>
        {/* Animated background */}
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: `radial-gradient(circle, ${COLORS.accent}15, transparent 70%)`, top: "-10%", right: "-10%", animation: "float 8s ease-in-out infinite" }} />
          <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${COLORS.purple}10, transparent 70%)`, bottom: "-5%", left: "-5%", animation: "float 10s ease-in-out infinite 2s" }} />
          <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${COLORS.accent}08 1px, transparent 1px), linear-gradient(90deg, ${COLORS.accent}08 1px, transparent 1px)`, backgroundSize: "40px 40px", animation: "gridMove 4s linear infinite" }} />
        </div>
        <div style={{ position: "relative", zIndex: 1, animation: "slideUp 0.8s ease-out", width: "100%", maxWidth: 440, padding: "0 20px" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 14, color: COLORS.accent, letterSpacing: 6, fontWeight: 700, marginBottom: 8, textShadow: `0 0 20px ${COLORS.accent}66` }}>◆ BRAYITAN</div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 42, fontWeight: 900, background: `linear-gradient(135deg, #fff, ${COLORS.accent})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: -1, lineHeight: 1 }}>TERMINAL</h1>
            <p style={{ color: COLORS.textSecondary, fontSize: 12, marginTop: 10, letterSpacing: 2 }}>INSTITUTIONAL-GRADE TRADING INTELLIGENCE</p>
          </div>
          <GlassCard style={{ padding: 32 }} glow>
            {!isRegistering ? (
              <>
                <h2 style={{ fontFamily: "'Outfit'", fontSize: 22, color: "#fff", marginBottom: 6, fontWeight: 700 }}>Welcome Back</h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 28 }}>Access your trading command center</p>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ color: COLORS.textSecondary, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Email</label>
                  <input type="email" value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} placeholder="trader@brayitan.com" style={{ width: "100%", padding: "12px 16px", background: "rgba(255,255,255,0.04)", border: `1px solid ${COLORS.glassBorder}`, borderRadius: 10, color: "#fff", fontSize: 14, fontFamily: "'JetBrains Mono'" }} />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ color: COLORS.textSecondary, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Password</label>
                  <input type="password" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••••" style={{ width: "100%", padding: "12px 16px", background: "rgba(255,255,255,0.04)", border: `1px solid ${COLORS.glassBorder}`, borderRadius: 10, color: "#fff", fontSize: 14, fontFamily: "'JetBrains Mono'" }} />
                </div>
                <GlowBtn onClick={handleLogin} size="lg" style={{ width: "100%", fontSize: 14, padding: "14px 0" }}>ENTER TERMINAL →</GlowBtn>
                <div style={{ textAlign: "center", marginTop: 20 }}>
                  <span style={{ color: COLORS.textSecondary, fontSize: 12 }}>No account? </span>
                  <span style={{ color: COLORS.accent, fontSize: 12, cursor: "pointer", fontWeight: 600 }} onClick={() => setIsRegistering(true)}>Create one</span>
                </div>
              </>
            ) : (
              <>
                <h2 style={{ fontFamily: "'Outfit'", fontSize: 22, color: "#fff", marginBottom: 6, fontWeight: 700 }}>Join the Elite</h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 12, marginBottom: 24 }}>Select your membership tier</p>
                <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                  {[{ id: "starter", label: "Starter", price: "$29/mo" }, { id: "pro", label: "Pro", price: "$79/mo" }, { id: "elite", label: "Elite", price: "$199/mo" }].map(p => (
                    <div key={p.id} onClick={() => setRegisterForm(f => ({ ...f, plan: p.id }))} style={{ flex: 1, padding: "12px 8px", background: registerForm.plan === p.id ? COLORS.accentDim : "rgba(255,255,255,0.03)", border: `1px solid ${registerForm.plan === p.id ? COLORS.accent + "44" : COLORS.glassBorder}`, borderRadius: 10, cursor: "pointer", textAlign: "center", transition: "all 0.3s" }}>
                      <div style={{ color: registerForm.plan === p.id ? COLORS.accent : COLORS.textPrimary, fontSize: 12, fontWeight: 700 }}>{p.label}</div>
                      <div style={{ color: COLORS.textSecondary, fontSize: 10, marginTop: 2 }}>{p.price}</div>
                    </div>
                  ))}
                </div>
                {[{ key: "name", label: "Username", ph: "AlphaTrader" }, { key: "email", label: "Email", ph: "trader@brayitan.com" }, { key: "password", label: "Password", ph: "••••••••", type: "password" }].map(f => (
                  <div key={f.key} style={{ marginBottom: 14 }}>
                    <label style={{ color: COLORS.textSecondary, fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", display: "block", marginBottom: 6 }}>{f.label}</label>
                    <input type={f.type || "text"} value={registerForm[f.key]} onChange={e => setRegisterForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.ph} style={{ width: "100%", padding: "12px 16px", background: "rgba(255,255,255,0.04)", border: `1px solid ${COLORS.glassBorder}`, borderRadius: 10, color: "#fff", fontSize: 13, fontFamily: "'JetBrains Mono'" }} />
                  </div>
                ))}
                <GlowBtn onClick={handleRegister} variant="gold" size="lg" style={{ width: "100%", fontSize: 14, padding: "14px 0", marginTop: 8 }}>ACTIVATE MEMBERSHIP →</GlowBtn>
                <div style={{ textAlign: "center", marginTop: 16 }}>
                  <span style={{ color: COLORS.accent, fontSize: 12, cursor: "pointer", fontWeight: 600 }} onClick={() => setIsRegistering(false)}>← Back to login</span>
                </div>
              </>
            )}
          </GlassCard>
          <p style={{ textAlign: "center", color: COLORS.textSecondary, fontSize: 10, marginTop: 24, letterSpacing: 1 }}>256-BIT ENCRYPTED · SOC 2 COMPLIANT · INSTITUTIONAL SECURITY</p>
        </div>
      </div>
    );
  }

  // ─── DASHBOARD ─────────────────────────────────────────────────────
  const navItems = [
    { id: "markets", icon: "◈", label: "Markets" },
    { id: "ai", icon: "⬡", label: "AI Coach" },
    { id: "signals", icon: "⚡", label: "Signals" },
    { id: "calendar", icon: "◷", label: "Calendar" },
    { id: "journal", icon: "◱", label: "Journal" },
    { id: "leaderboard", icon: "◆", label: "Rankings" },
    { id: "profile", icon: "◉", label: "Profile" },
  ];

  const wins = journalEntries.filter(e => e.result === "win").length;
  const winRate = journalEntries.length ? ((wins / journalEntries.length) * 100).toFixed(1) : 0;

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, fontFamily: "'JetBrains Mono', monospace", color: COLORS.textPrimary, display: "flex" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; scrollbar-width: thin; scrollbar-color: ${COLORS.accent}22 transparent; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: ${COLORS.accent}33; border-radius: 4px; }
        ::selection { background: ${COLORS.accent}44; color: #fff; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 5px ${COLORS.accent}22; } 50% { box-shadow: 0 0 20px ${COLORS.accent}44; } }
        body { background: ${COLORS.bg}; }
      `}</style>

      {/* ─── SIDEBAR ─────────────────────────────────────────────── */}
      <nav style={{ width: 72, background: "rgba(8,12,20,0.95)", borderRight: `1px solid ${COLORS.glassBorder}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 0", position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100 }}>
        <div style={{ fontSize: 20, color: COLORS.accent, marginBottom: 32, textShadow: `0 0 15px ${COLORS.accent}66`, fontWeight: 800 }}>◆</div>
        {navItems.map((n, i) => (
          <div key={n.id} onClick={() => setActiveDash(n.id)} style={{ width: 48, height: 48, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: 12, marginBottom: 4, cursor: "pointer", background: activeDash === n.id ? COLORS.accentDim : "transparent", color: activeDash === n.id ? COLORS.accent : COLORS.textSecondary, transition: "all 0.3s", border: activeDash === n.id ? `1px solid ${COLORS.accent}33` : "1px solid transparent" }}>
            <span style={{ fontSize: 18 }}>{n.icon}</span>
            <span style={{ fontSize: 8, marginTop: 2, letterSpacing: 0.3 }}>{n.label}</span>
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div onClick={() => { setUser(null); setPage("login"); }} style={{ width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 12, cursor: "pointer", color: COLORS.red, fontSize: 16, marginBottom: 8 }} title="Logout">⏻</div>
      </nav>

      {/* ─── MAIN CONTENT ────────────────────────────────────────── */}
      <main style={{ marginLeft: 72, flex: 1, minHeight: "100vh" }}>
        {/* TOP BAR */}
        <header style={{ height: 56, borderBottom: `1px solid ${COLORS.glassBorder}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", background: "rgba(8,12,20,0.8)", backdropFilter: "blur(16px)", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: "'Outfit'", fontSize: 16, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>BRAYITAN</span>
            <span style={{ fontSize: 10, color: COLORS.accent, background: COLORS.accentDim, padding: "2px 8px", borderRadius: 6, fontWeight: 700 }}>TERMINAL</span>
            <span style={{ fontSize: 9, color: COLORS.green, animation: "pulse 2s infinite", marginLeft: 8 }}>● LIVE</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* Mini price ticker */}
            <div style={{ display: "flex", gap: 16, fontSize: 10 }}>
              {prices.slice(0, 4).map(p => (
                <span key={p.sym} style={{ color: p.pct >= 0 ? COLORS.green : COLORS.red }}>
                  {p.sym} {formatPrice(p.price, p.sym)} <span style={{ opacity: 0.7 }}>{p.pct >= 0 ? "+" : ""}{p.pct.toFixed(2)}%</span>
                </span>
              ))}
            </div>
            <div style={{ position: "relative" }}>
              <div onClick={() => setShowNotifPanel(!showNotifPanel)} style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: `1px solid ${COLORS.glassBorder}`, fontSize: 14 }}>🔔</div>
              <div style={{ position: "absolute", top: -2, right: -2, width: 8, height: 8, borderRadius: "50%", background: COLORS.red, border: `2px solid ${COLORS.bg}` }} />
              {showNotifPanel && (
                <div style={{ position: "absolute", top: 42, right: 0, width: 320, background: COLORS.glass, border: `1px solid ${COLORS.glassBorder}`, borderRadius: 14, padding: 16, backdropFilter: "blur(20px)", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", zIndex: 200 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 12, color: "#fff" }}>Notifications</div>
                  {["🟢 NAS100 BUY signal triggered — Entry: 21,420", "🔴 XAUUSD SELL alert hit TP1 — +$340", "📊 CPI release in 57 minutes — Reduce risk", "🏆 You climbed to Rank #24 this week"].map((n, i) => (
                    <div key={i} style={{ padding: "10px 0", borderBottom: i < 3 ? `1px solid ${COLORS.glassBorder}` : "none", fontSize: 11, color: COLORS.textSecondary, lineHeight: 1.5 }}>{n}</div>
                  ))}
                  <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                    {["Discord", "Telegram", "Email"].map(ch => <Badge key={ch} text={ch} color={COLORS.purple} />)}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 12px 4px 4px", borderRadius: 12, background: "rgba(255,255,255,0.04)", border: `1px solid ${COLORS.glassBorder}`, cursor: "pointer" }} onClick={() => setActiveDash("profile")}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#000" }}>{user?.name?.[0]?.toUpperCase()}</div>
              <span style={{ fontSize: 11, fontWeight: 600, color: "#fff" }}>{user?.name}</span>
              <Badge text={user?.plan} color={user?.plan === "elite" ? COLORS.gold : COLORS.accent} />
            </div>
          </div>
        </header>

        <div style={{ padding: 28, animation: "fadeIn 0.4s ease-out" }}>
          {/* ─── MARKETS PAGE ─────────────────────────────────────── */}
          {activeDash === "markets" && (
            <div>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Market Overview</h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>Real-time market data with institutional-grade analytics</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                {prices.map((p, idx) => (
                  <GlassCard key={p.sym} style={{ animation: `fadeIn 0.5s ease-out ${idx * 0.06}s both`, padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: "#fff", fontFamily: "'Outfit'" }}>{p.sym}</span>
                          <Badge text={p.sentiment} color={p.sentiment === "bullish" ? COLORS.green : COLORS.red} />
                        </div>
                        <div style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 2 }}>{p.name}</div>
                      </div>
                      <div style={{ fontSize: 10, color: COLORS.textSecondary }}>
                        STR <span style={{ color: p.strength > 70 ? COLORS.green : COLORS.gold, fontWeight: 700 }}>{p.strength.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", fontFamily: "'Outfit'", letterSpacing: -0.5 }}>{formatPrice(p.price, p.sym)}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                      <span style={{ color: p.pct >= 0 ? COLORS.green : COLORS.red, fontSize: 13, fontWeight: 700 }}>{p.pct >= 0 ? "▲" : "▼"} {p.pct >= 0 ? "+" : ""}{p.pct.toFixed(3)}%</span>
                      <span style={{ color: COLORS.textSecondary, fontSize: 11 }}>{p.change >= 0 ? "+" : ""}{formatPrice(p.change, p.sym)}</span>
                    </div>
                    <div style={{ marginTop: 14 }}>
                      <Sparkline data={p.history} color={p.pct >= 0 ? COLORS.green : COLORS.red} w={240} h={40} />
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: COLORS.textSecondary, marginBottom: 4 }}>
                        <span>VOLATILITY</span>
                        <span>{p.strength > 70 ? "HIGH" : p.strength > 50 ? "MODERATE" : "LOW"}</span>
                      </div>
                      <ProgressBar value={p.strength} color={p.strength > 70 ? COLORS.red : p.strength > 50 ? COLORS.gold : COLORS.green} />
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* ─── AI COACH PAGE ────────────────────────────────────── */}
          {activeDash === "ai" && (
            <div>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>AI Market Coach</h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>Smart institutional analysis powered by machine learning</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* Market Regime */}
                <GlassCard glow style={{ gridColumn: "1 / -1" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                    <span style={{ fontSize: 22 }}>⬡</span>
                    <div>
                      <div style={{ fontFamily: "'Outfit'", fontSize: 16, fontWeight: 700, color: "#fff" }}>Market Regime Analysis</div>
                      <div style={{ fontSize: 10, color: COLORS.textSecondary }}>Multi-timeframe institutional bias detection</div>
                    </div>
                    <div style={{ marginLeft: "auto" }}>
                      <Badge text="UPDATED 2m AGO" color={COLORS.green} />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                    {[
                      { label: "Overall Bias", value: "BULLISH", color: COLORS.green, sub: "67% confidence" },
                      { label: "Volatility Regime", value: "EXPANDING", color: COLORS.gold, sub: "VIX rising" },
                      { label: "Liquidity", value: "MODERATE", color: COLORS.accent, sub: "Pre-CPI positioning" },
                      { label: "Risk Sentiment", value: "RISK-ON", color: COLORS.green, sub: "Equities favored" },
                    ].map(m => (
                      <div key={m.label} style={{ padding: 14, background: "rgba(255,255,255,0.03)", borderRadius: 12, border: `1px solid ${COLORS.glassBorder}` }}>
                        <div style={{ fontSize: 9, color: COLORS.textSecondary, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>{m.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: m.color, fontFamily: "'Outfit'" }}>{m.value}</div>
                        <div style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 2 }}>{m.sub}</div>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Insights */}
                {AI_INSIGHTS.map((ins, i) => (
                  <GlassCard key={i} style={{ animation: `fadeIn 0.5s ease-out ${i * 0.1}s both` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 14 }}>{ins.type === "bullish" ? "🟢" : ins.type === "bearish" ? "🔴" : ins.type === "warning" ? "⚠️" : "⚪"}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'" }}>{ins.title}</span>
                      </div>
                      <Badge text={`${ins.confidence}%`} color={ins.confidence > 85 ? COLORS.green : ins.confidence > 70 ? COLORS.gold : COLORS.textSecondary} />
                    </div>
                    <p style={{ fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.7, marginBottom: 12 }}>{ins.text}</p>
                    <ProgressBar value={ins.confidence} color={ins.type === "bullish" ? COLORS.green : ins.type === "bearish" ? COLORS.red : COLORS.gold} h={3} />
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* ─── SIGNALS PAGE ────────────────────────────────────── */}
          {activeDash === "signals" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
                <div>
                  <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Trading Signals</h2>
                  <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>AI-powered entries with precision risk management</p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["Discord", "Telegram", "Email", "Push"].map(ch => (
                    <div key={ch} style={{ padding: "6px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 8, fontSize: 10, color: COLORS.green, border: `1px solid ${COLORS.green}22`, display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ fontSize: 6 }}>●</span> {ch}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gap: 16 }}>
                {SIGNALS.map((sig, i) => (
                  <GlassCard key={i} style={{ animation: `fadeIn 0.5s ease-out ${i * 0.08}s both` }} glow={sig.status === "active"}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                      <div style={{ minWidth: 100 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 18, fontWeight: 800, color: "#fff", fontFamily: "'Outfit'" }}>{sig.sym}</span>
                          <span style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 800, background: sig.direction === "BUY" ? COLORS.green + "22" : COLORS.red + "22", color: sig.direction === "BUY" ? COLORS.green : COLORS.red }}>{sig.direction}</span>
                        </div>
                        <div style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 4 }}>{sig.time}</div>
                      </div>
                      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
                        {[
                          { l: "ENTRY ZONE", v: sig.entry, c: COLORS.accent },
                          { l: "TP1", v: sig.tp1, c: COLORS.green },
                          { l: "TP2", v: sig.tp2, c: COLORS.green },
                          { l: "TP3", v: sig.tp3, c: COLORS.green },
                          { l: "STOP LOSS", v: sig.sl, c: COLORS.red },
                        ].map(f => (
                          <div key={f.l}>
                            <div style={{ fontSize: 9, color: COLORS.textSecondary, letterSpacing: 1, marginBottom: 3 }}>{f.l}</div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: f.c }}>{f.v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 9, color: COLORS.textSecondary }}>R:R</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: COLORS.gold }}>{sig.rr}</div>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 9, color: COLORS.textSecondary }}>CONF</div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: sig.confidence > 80 ? COLORS.green : COLORS.gold }}>{sig.confidence}%</div>
                        </div>
                        <Badge text={sig.status.replace("_", " ")} color={sig.status === "active" ? COLORS.green : sig.status === "pending" ? COLORS.gold : COLORS.accent} />
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* ─── CALENDAR PAGE ───────────────────────────────────── */}
          {activeDash === "calendar" && (
            <div>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Economic Calendar</h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>High-impact macro events with market impact analysis</p>
              </div>
              <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                {["ALL", "HIGH", "MEDIUM", "LOW"].map(f => (
                  <div key={f} style={{ padding: "6px 16px", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer", background: f === "ALL" ? COLORS.accentDim : "rgba(255,255,255,0.03)", color: f === "ALL" ? COLORS.accent : COLORS.textSecondary, border: `1px solid ${f === "ALL" ? COLORS.accent + "33" : COLORS.glassBorder}`, letterSpacing: 0.5 }}>{f}</div>
                ))}
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {ECON_EVENTS.map((ev, i) => {
                  const impactColor = ev.impact === "high" ? COLORS.red : ev.impact === "medium" ? COLORS.gold : COLORS.textSecondary;
                  return (
                    <GlassCard key={i} style={{ padding: 16, animation: `fadeIn 0.4s ease-out ${i * 0.05}s both` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <div style={{ display: "flex", gap: 3 }}>
                          {[1, 2, 3].map(n => <div key={n} style={{ width: 4, height: 16, borderRadius: 2, background: n <= (ev.impact === "high" ? 3 : ev.impact === "medium" ? 2 : 1) ? impactColor : "rgba(255,255,255,0.06)" }} />)}
                        </div>
                        <div style={{ minWidth: 50, fontSize: 12, fontWeight: 600, color: COLORS.textSecondary }}>{ev.time}</div>
                        <div style={{ padding: "3px 8px", borderRadius: 4, background: "rgba(255,255,255,0.05)", fontSize: 10, fontWeight: 700, color: COLORS.accent }}>{ev.currency}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>{ev.title}</div>
                        </div>
                        <div style={{ display: "flex", gap: 20 }}>
                          <div><div style={{ fontSize: 8, color: COLORS.textSecondary, letterSpacing: 1 }}>FORECAST</div><div style={{ fontSize: 12, fontWeight: 600, color: COLORS.accent }}>{ev.forecast}</div></div>
                          <div><div style={{ fontSize: 8, color: COLORS.textSecondary, letterSpacing: 1 }}>PREVIOUS</div><div style={{ fontSize: 12, fontWeight: 600, color: COLORS.textSecondary }}>{ev.previous}</div></div>
                          <div><div style={{ fontSize: 8, color: COLORS.textSecondary, letterSpacing: 1 }}>ACTUAL</div><div style={{ fontSize: 12, fontWeight: 600, color: ev.actual ? COLORS.green : COLORS.textSecondary }}>{ev.actual || "—"}</div></div>
                        </div>
                        <div style={{ minWidth: 100, textAlign: "right" }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: eventTimers[i] <= 0 ? COLORS.green : eventTimers[i] < 3600 ? COLORS.red : COLORS.gold, fontFamily: "'JetBrains Mono'", animation: eventTimers[i] > 0 && eventTimers[i] < 3600 ? "pulse 1s infinite" : "none" }}>
                            {formatCountdown(eventTimers[i])}
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─── JOURNAL PAGE ────────────────────────────────────── */}
          {activeDash === "journal" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
                <div>
                  <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Trading Journal</h2>
                  <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>AI-enhanced performance tracking and emotion analytics</p>
                </div>
                <GlowBtn size="sm" onClick={() => setJournalEntries(prev => [{ id: Date.now(), date: "2026-05-20", sym: "NAS100", direction: "BUY", entry: 21450, exit: 0, pnl: 0, emotion: "Neutral", note: "New trade entry...", rr: "-", result: "open" }, ...prev])}>+ New Entry</GlowBtn>
              </div>

              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
                {[
                  { label: "Win Rate", value: `${winRate}%`, color: COLORS.green },
                  { label: "Total Trades", value: journalEntries.length, color: COLORS.accent },
                  { label: "Net P&L", value: `$${journalEntries.reduce((s, e) => s + e.pnl, 0).toLocaleString()}`, color: journalEntries.reduce((s, e) => s + e.pnl, 0) >= 0 ? COLORS.green : COLORS.red },
                  { label: "Best Streak", value: "7 wins", color: COLORS.gold },
                ].map(s => (
                  <GlassCard key={s.label} style={{ textAlign: "center", padding: 18 }}>
                    <div style={{ fontSize: 9, color: COLORS.textSecondary, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: s.color, fontFamily: "'Outfit'" }}>{s.value}</div>
                  </GlassCard>
                ))}
              </div>

              {/* Entries */}
              <div style={{ display: "grid", gap: 10 }}>
                {journalEntries.map((j, i) => (
                  <GlassCard key={j.id} style={{ animation: `fadeIn 0.4s ease-out ${i * 0.06}s both`, padding: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: j.result === "win" ? COLORS.green + "15" : j.result === "loss" ? COLORS.red + "15" : COLORS.accent + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: j.result === "win" ? COLORS.green : j.result === "loss" ? COLORS.red : COLORS.accent, border: `1px solid ${j.result === "win" ? COLORS.green : j.result === "loss" ? COLORS.red : COLORS.accent}22` }}>
                        {j.result === "win" ? "✓" : j.result === "loss" ? "✗" : "◌"}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'" }}>{j.sym}</span>
                          <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: j.direction === "BUY" ? COLORS.green + "22" : COLORS.red + "22", color: j.direction === "BUY" ? COLORS.green : COLORS.red }}>{j.direction}</span>
                          <Badge text={j.emotion} color={j.emotion === "Confident" || j.emotion === "Disciplined" ? COLORS.green : j.emotion === "FOMO" ? COLORS.red : COLORS.textSecondary} />
                        </div>
                        <div style={{ fontSize: 11, color: COLORS.textSecondary, marginTop: 4 }}>{j.note}</div>
                      </div>
                      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                        <div style={{ textAlign: "center" }}><div style={{ fontSize: 8, color: COLORS.textSecondary, letterSpacing: 1 }}>DATE</div><div style={{ fontSize: 11, color: "#fff" }}>{j.date}</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ fontSize: 8, color: COLORS.textSecondary, letterSpacing: 1 }}>R:R</div><div style={{ fontSize: 12, fontWeight: 700, color: COLORS.gold }}>{j.rr}</div></div>
                        <div style={{ textAlign: "center" }}><div style={{ fontSize: 8, color: COLORS.textSecondary, letterSpacing: 1 }}>P&L</div><div style={{ fontSize: 14, fontWeight: 800, color: j.pnl >= 0 ? COLORS.green : COLORS.red }}>{j.pnl >= 0 ? "+" : ""}{j.pnl}</div></div>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* ─── LEADERBOARD PAGE ─────────────────────────────────── */}
          {activeDash === "leaderboard" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
                <div>
                  <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Rankings & Challenges</h2>
                  <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>Monthly competition leaderboard — climb the ranks</p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["This Month", "All Time", "Challenges"].map((f, i) => (
                    <div key={f} style={{ padding: "6px 16px", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer", background: i === 0 ? COLORS.accentDim : "rgba(255,255,255,0.03)", color: i === 0 ? COLORS.accent : COLORS.textSecondary, border: `1px solid ${i === 0 ? COLORS.accent + "33" : COLORS.glassBorder}` }}>{f}</div>
                  ))}
                </div>
              </div>
              {/* Challenge banner */}
              <GlassCard glow style={{ marginBottom: 20, padding: 24, background: `linear-gradient(135deg, rgba(255,215,64,0.08), rgba(0,229,255,0.05))` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 10, color: COLORS.gold, letterSpacing: 2, fontWeight: 700, marginBottom: 6 }}>🏆 ACTIVE CHALLENGE</div>
                    <div style={{ fontFamily: "'Outfit'", fontSize: 20, fontWeight: 800, color: "#fff" }}>May 2026 Trading Championship</div>
                    <div style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 4 }}>Highest risk-adjusted returns win $10,000 prize pool</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: COLORS.textSecondary }}>ENDS IN</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.gold, fontFamily: "'Outfit'" }}>11d 14h</div>
                  </div>
                </div>
              </GlassCard>
              {/* Leaderboard table */}
              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ display: "grid", gridTemplateColumns: "50px 1fr 100px 100px 80px 100px 80px", gap: 12, padding: "10px 20px", fontSize: 9, color: COLORS.textSecondary, letterSpacing: 1.5, textTransform: "uppercase" }}>
                  <span>Rank</span><span>Trader</span><span>Win Rate</span><span>P&L</span><span>Trades</span><span>Risk Score</span><span>Streak</span>
                </div>
                {LEADERBOARD.map((t, i) => (
                  <GlassCard key={i} style={{ display: "grid", gridTemplateColumns: "50px 1fr 100px 100px 80px 100px 80px", gap: 12, alignItems: "center", padding: "14px 20px", animation: `fadeIn 0.4s ease-out ${i * 0.06}s both`, border: i < 3 ? `1px solid ${[COLORS.gold, "#aaa", "#cd7f32"][i]}22` : `1px solid ${COLORS.glassBorder}` }}>
                    <span style={{ fontSize: 16 }}>{t.badge}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'" }}>{t.name}</div>
                      <div style={{ fontSize: 9, color: COLORS.textSecondary }}>#{t.rank} this month</div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.green }}>{t.winRate}%</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.green }}>{t.pnl}</span>
                    <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{t.trades}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: t.riskScore > 90 ? COLORS.green : COLORS.gold, marginBottom: 3 }}>{t.riskScore}/100</div>
                      <ProgressBar value={t.riskScore} color={t.riskScore > 90 ? COLORS.green : COLORS.gold} h={3} />
                    </div>
                    <span style={{ fontSize: 12, color: COLORS.gold }}>🔥 {t.streak}</span>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* ─── PROFILE PAGE ────────────────────────────────────── */}
          {activeDash === "profile" && (
            <div>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontFamily: "'Outfit'", fontSize: 28, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Profile & Settings</h2>
                <p style={{ color: COLORS.textSecondary, fontSize: 12 }}>Account management, subscriptions, and integrations</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* Profile Card */}
                <GlassCard glow>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                    <div style={{ width: 64, height: 64, borderRadius: 16, background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900, color: "#000" }}>{user?.name?.[0]?.toUpperCase()}</div>
                    <div>
                      <div style={{ fontFamily: "'Outfit'", fontSize: 22, fontWeight: 800, color: "#fff" }}>{user?.name}</div>
                      <div style={{ fontSize: 11, color: COLORS.textSecondary }}>{user?.email}</div>
                      <Badge text={`${user?.plan} MEMBER`} color={user?.plan === "elite" ? COLORS.gold : COLORS.accent} />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {[
                      { l: "Member Since", v: user?.joined },
                      { l: "Global Rank", v: `#${user?.rank}` },
                      { l: "Total Trades", v: user?.trades },
                      { l: "Win Rate", v: `${user?.winRate}%` },
                    ].map(s => (
                      <div key={s.l} style={{ padding: 12, background: "rgba(255,255,255,0.03)", borderRadius: 10, border: `1px solid ${COLORS.glassBorder}` }}>
                        <div style={{ fontSize: 9, color: COLORS.textSecondary, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>{s.l}</div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'" }}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Subscription */}
                <GlassCard>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'", marginBottom: 16 }}>Subscription</div>
                  {[
                    { plan: "Starter", price: "$29/mo", features: "5 signals/day, basic journal, market data", current: user?.plan === "starter" },
                    { plan: "Pro", price: "$79/mo", features: "Unlimited signals, AI coach, full journal, leaderboard", current: user?.plan === "pro" },
                    { plan: "Elite", price: "$199/mo", features: "Everything + VIP Discord, 1-on-1 coaching, custom alerts", current: user?.plan === "elite" },
                  ].map(p => (
                    <div key={p.plan} style={{ padding: 14, marginBottom: 8, borderRadius: 12, background: p.current ? COLORS.accentDim : "rgba(255,255,255,0.02)", border: `1px solid ${p.current ? COLORS.accent + "44" : COLORS.glassBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: p.current ? COLORS.accent : "#fff" }}>{p.plan} <span style={{ fontSize: 12, fontWeight: 400, color: COLORS.textSecondary }}>{p.price}</span></div>
                        <div style={{ fontSize: 10, color: COLORS.textSecondary, marginTop: 2 }}>{p.features}</div>
                      </div>
                      {p.current ? <Badge text="ACTIVE" color={COLORS.green} /> : <GlowBtn size="sm" variant="ghost">Upgrade</GlowBtn>}
                    </div>
                  ))}
                </GlassCard>

                {/* Integrations */}
                <GlassCard>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'", marginBottom: 16 }}>Integrations</div>
                  {[
                    { name: "Discord", status: "Connected", detail: "VIP role synced", color: "#5865F2" },
                    { name: "Telegram", status: "Connected", detail: "Alerts channel active", color: "#0088cc" },
                    { name: "Email Alerts", status: "Active", detail: user?.email, color: COLORS.accent },
                    { name: "Mobile Push", status: "Setup Required", detail: "Download app to enable", color: COLORS.textSecondary },
                  ].map(int => (
                    <div key={int.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: `1px solid ${COLORS.glassBorder}` }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: int.color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, border: `1px solid ${int.color}22` }}>
                        {int.name === "Discord" ? "💬" : int.name === "Telegram" ? "✈️" : int.name === "Email Alerts" ? "📧" : "📱"}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#fff" }}>{int.name}</div>
                        <div style={{ fontSize: 10, color: COLORS.textSecondary }}>{int.detail}</div>
                      </div>
                      <Badge text={int.status} color={int.status === "Connected" || int.status === "Active" ? COLORS.green : COLORS.gold} />
                    </div>
                  ))}
                </GlassCard>

                {/* Referral */}
                <GlassCard>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", fontFamily: "'Outfit'", marginBottom: 16 }}>Referral Program</div>
                  <div style={{ padding: 16, background: `linear-gradient(135deg, ${COLORS.gold}08, ${COLORS.accent}05)`, borderRadius: 12, border: `1px solid ${COLORS.gold}22`, marginBottom: 14 }}>
                    <div style={{ fontSize: 10, color: COLORS.gold, letterSpacing: 1.5, marginBottom: 6 }}>YOUR REFERRAL LINK</div>
                    <div style={{ fontSize: 12, color: COLORS.accent, fontFamily: "'JetBrains Mono'", wordBreak: "break-all" }}>brayitan.com/ref/{user?.name?.toLowerCase()}</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                    {[{ l: "Referrals", v: "12" }, { l: "Earnings", v: "$480" }, { l: "Tier", v: "Gold" }].map(s => (
                      <div key={s.l} style={{ textAlign: "center", padding: 10, background: "rgba(255,255,255,0.03)", borderRadius: 8 }}>
                        <div style={{ fontSize: 9, color: COLORS.textSecondary, letterSpacing: 1, marginBottom: 4 }}>{s.l}</div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.gold, fontFamily: "'Outfit'" }}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                  <GlowBtn variant="gold" size="sm" style={{ width: "100%", marginTop: 14 }}>Copy Referral Link</GlowBtn>
                </GlassCard>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
