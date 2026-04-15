import { useState, useCallback, useEffect, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";

const SOCIALS = [
  { key: "telegram", short: "tg", label: "Telegram", icon: "✈️", placeholder: "https://t.me/yourname", color: "#29A0DA" },
  { key: "vk", short: "vk", label: "ВКонтакте", icon: "🟦", placeholder: "https://vk.com/yourpage", color: "#4A76A8" },
  { key: "youtube", short: "yt", label: "YouTube", icon: "▶️", placeholder: "https://youtube.com/@yourchannel", color: "#FF0033" },
  { key: "instagram", short: "ig", label: "Instagram", icon: "📸", placeholder: "https://instagram.com/yourname", color: "#E1306C" },
  { key: "tiktok", short: "tt", label: "TikTok", icon: "🎵", placeholder: "https://tiktok.com/@yourname", color: "#1B2A4A" },
  { key: "max", short: "mx", label: "Max (Макс)", icon: "💎", placeholder: "https://max.ru/yourname", color: "#0077FF" },
  { key: "whatsapp", short: "wa", label: "WhatsApp", icon: "💬", placeholder: "https://wa.me/79001234567", color: "#25D366" },
  { key: "website", short: "ws", label: "Сайт", icon: "🌐", placeholder: "https://yoursite.com", color: "#E8642C" },
  { key: "email", short: "em", label: "Email", icon: "📧", placeholder: "mailto:you@example.com", color: "#1B2A4A" },
];

// --- Encode/decode data into URL hash ---
function encodeData(name, bio, links) {
  const data = {};
  if (name) data.n = name;
  if (bio) data.b = bio;
  SOCIALS.forEach(s => {
    if (links[s.key]?.trim()) data[s.short] = links[s.key].trim();
  });
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

function decodeData(hash) {
  try {
    const json = decodeURIComponent(escape(atob(hash)));
    const data = JSON.parse(json);
    const name = data.n || "";
    const bio = data.b || "";
    const links = {};
    SOCIALS.forEach(s => {
      if (data[s.short]) links[s.key] = data[s.short];
    });
    return { name, bio, links };
  } catch {
    return null;
  }
}

// --- Marble background ---
const MarbleBG = () => (
  <svg style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, opacity: 0.4 }}
    viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
    <defs>
      <filter id="m1">
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="3" result="n" />
        <feDiffuseLighting in="n" lightingColor="#fff" surfaceScale="3"><feDistantLight azimuth="45" elevation="55" /></feDiffuseLighting>
      </filter>
      <filter id="m2">
        <feTurbulence type="turbulence" baseFrequency="0.018" numOctaves="3" seed="7" result="n2" />
        <feDiffuseLighting in="n2" lightingColor="#e8ddd0" surfaceScale="2"><feDistantLight azimuth="200" elevation="40" /></feDiffuseLighting>
      </filter>
    </defs>
    <rect width="800" height="800" fill="#f5f0eb" />
    <rect width="800" height="800" filter="url(#m1)" opacity="0.55" />
    <rect width="800" height="800" filter="url(#m2)" opacity="0.2" />
  </svg>
);

// ========== VIEWER MODE (landing page when QR is scanned) ==========
function ViewerPage({ name, bio, links }) {
  const active = SOCIALS.filter(s => links[s.key]?.trim());
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 80); }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#f5f0eb", fontFamily: "'Nunito Sans', sans-serif",
      color: "#1B2A4A", position: "relative", overflow: "hidden" }}>
      <MarbleBG />
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,700&family=Nunito+Sans:wght@400;600;700;800&family=Playfair+Display:ital,wght@1,700&display=swap" rel="stylesheet" />
      <div style={{
        position: "relative", zIndex: 1, maxWidth: 440, margin: "0 auto", padding: "40px 20px",
        opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(16px)",
        transition: "all 0.6s cubic-bezier(0.22,1,0.36,1)",
      }}>
        {/* Avatar */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%", margin: "0 auto 14px",
            background: "linear-gradient(135deg, #E8642C, #d4551e)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'Playfair Display', serif", fontSize: 32, color: "#fff",
            fontWeight: 700, fontStyle: "italic",
            boxShadow: "0 6px 24px rgba(232,100,44,0.35)",
          }}>ИИ</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif",
            fontSize: 28, fontWeight: 700, color: "#1B2A4A", marginBottom: 6 }}>
            {name || "Мои соцсети"}
          </div>
          {bio && (
            <div style={{ color: "#8a7e72", fontSize: 15, lineHeight: 1.6, maxWidth: 340, margin: "0 auto" }}>
              {bio}
            </div>
          )}
          <div style={{ width: "30%", height: 2, background: "linear-gradient(90deg, transparent, #E8642C, transparent)",
            margin: "16px auto", borderRadius: 1 }} />
        </div>

        {/* Links */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {active.map(s => (
            <a key={s.key} href={links[s.key]} target="_blank" rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "15px 20px", background: "#fff",
                border: "1px solid rgba(27,42,74,0.06)", borderRadius: 14,
                color: "#1B2A4A", textDecoration: "none",
                fontSize: 16, fontWeight: 600,
                boxShadow: "0 2px 10px rgba(27,42,74,0.05)",
                transition: "all 0.2s",
                fontFamily: "'Nunito Sans', sans-serif",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(232,100,44,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 10px rgba(27,42,74,0.05)"; }}
            >
              <span style={{ fontSize: 20 }}>{s.icon}</span>
              <span>{s.label}</span>
            </a>
          ))}
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: 36, paddingTop: 18,
          borderTop: "1px solid rgba(27,42,74,0.06)" }}>
          <span style={{ fontSize: 10, color: "#c4b8aa", letterSpacing: 1.5, textTransform: "uppercase" }}>
            {"Игра Идей · ИИ-Клуб · Тюмень"}
          </span>
        </div>
      </div>
    </div>
  );
}

// ========== PHONE PREVIEW (mini card in editor) ==========
function PhoneMockup({ links, name, bio }) {
  const active = SOCIALS.filter(s => links[s.key]?.trim());
  return (
    <div style={{
      width: 265, minHeight: 400,
      background: "linear-gradient(160deg, #faf7f3, #f0ebe4 50%, #e8e0d6)",
      borderRadius: 24, padding: "20px 14px",
      boxShadow: "0 8px 40px rgba(27,42,74,0.12), 0 1px 3px rgba(27,42,74,0.06)",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
      border: "1px solid rgba(27,42,74,0.06)", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: 3,
        background: "linear-gradient(90deg, transparent, #E8642C, transparent)", borderRadius: "0 0 4px 4px" }} />
      <div style={{
        width: 50, height: 50, borderRadius: "50%", marginTop: 12,
        background: "linear-gradient(135deg, #E8642C, #d4551e)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#fff",
        fontWeight: 700, fontStyle: "italic",
        boxShadow: "0 4px 16px rgba(232,100,44,0.3)",
      }}>ИИ</div>
      <div style={{ color: "#1B2A4A", fontFamily: "'Cormorant Garamond', serif",
        fontSize: 15.5, fontWeight: 700, textAlign: "center" }}>
        {name || "Ваше имя"}
      </div>
      <div style={{ color: "#8a7e72", fontFamily: "'Nunito Sans', sans-serif",
        fontSize: 10.5, textAlign: "center", lineHeight: 1.5, maxWidth: 210 }}>
        {bio || "Описание проекта"}
      </div>
      <div style={{ width: "40%", height: 1, background: "linear-gradient(90deg, transparent, #d4c5b5, transparent)", margin: "2px 0" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%", padding: "0 6px" }}>
        {active.length === 0 && (
          <div style={{ color: "#c4b8aa", fontSize: 11, textAlign: "center",
            fontFamily: "'Nunito Sans', sans-serif", padding: 24, fontStyle: "italic" }}>
            Добавьте ссылки слева
          </div>
        )}
        {active.map(s => (
          <div key={s.key} style={{
            background: "#fff", borderRadius: 10, padding: "9px 12px",
            display: "flex", alignItems: "center", gap: 9,
            border: "1px solid rgba(27,42,74,0.06)", boxShadow: "0 1px 4px rgba(27,42,74,0.03)",
          }}>
            <span style={{ fontSize: 14 }}>{s.icon}</span>
            <span style={{ color: "#1B2A4A", fontSize: 12, fontFamily: "'Nunito Sans', sans-serif", fontWeight: 600 }}>
              {s.label}
            </span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "auto", paddingBottom: 4, paddingTop: 6,
        color: "#c4b8aa", fontSize: 8, fontFamily: "'Nunito Sans', sans-serif",
        letterSpacing: 1.2, textTransform: "uppercase" }}>
        {"Игра Идей · ИИ-Клуб · Тюмень"}
      </div>
    </div>
  );
}

// ========== MAIN APP ==========
export default function App() {
  // Check if we're in viewer mode (hash contains encoded data)
  const [viewerData, setViewerData] = useState(null);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      const decoded = decodeData(hash);
      if (decoded) setViewerData(decoded);
    }
    const onHashChange = () => {
      const h = window.location.hash.slice(1);
      if (h) {
        const d = decodeData(h);
        if (d) setViewerData(d);
      } else {
        setViewerData(null);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  if (viewerData) {
    return <ViewerPage name={viewerData.name} bio={viewerData.bio} links={viewerData.links} />;
  }

  return <EditorPage />;
}

function EditorPage() {
  const [links, setLinks] = useState({});
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const qrRef = useRef(null);

  useEffect(() => { setTimeout(() => setMounted(true), 80); }, []);

  const updateLink = useCallback((key, val) => {
    setLinks(prev => ({ ...prev, [key]: val }));
  }, []);

  const activeCount = SOCIALS.filter(s => links[s.key]?.trim()).length;

  // Build the QR URL: current origin + hash with encoded data
  const buildQrUrl = () => {
    const encoded = encodeData(name, bio, links);
    return window.location.origin + window.location.pathname + "#" + encoded;
  };

  const qrUrl = activeCount > 0 ? buildQrUrl() : "";

  const handleCopyLink = () => {
    if (!qrUrl) return;
    navigator.clipboard.writeText(qrUrl).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleDownloadQR = () => {
    const container = qrRef.current;
    if (!container) return;
    const canvas = container.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "qr_" + (name ? name.replace(/[^a-zA-Z0-9\u0400-\u04FF]/g, "_") : "links") + ".png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const inp = (extra = {}) => ({
    width: "100%", padding: "11px 16px", background: "rgba(255,255,255,0.8)",
    border: "1px solid rgba(27,42,74,0.08)", borderRadius: 10, color: "#1B2A4A",
    fontSize: 13.5, outline: "none", fontFamily: "'Nunito Sans', sans-serif",
    transition: "all 0.25s", backdropFilter: "blur(4px)", ...extra,
  });

  const focusH = (e) => { e.target.style.borderColor = "#E8642C40"; e.target.style.boxShadow = "0 0 0 3px rgba(232,100,44,0.06)"; };
  const blurH = (e) => { e.target.style.borderColor = "rgba(27,42,74,0.08)"; e.target.style.boxShadow = "none"; };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f0eb", fontFamily: "'Nunito Sans', sans-serif",
      color: "#1B2A4A", position: "relative", overflow: "hidden" }}>
      <MarbleBG />
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,700&family=Nunito+Sans:wght@400;600;700;800&family=Playfair+Display:ital,wght@1,700&display=swap" rel="stylesheet" />

      <div style={{
        position: "relative", zIndex: 1, maxWidth: 1020, margin: "0 auto", padding: "32px 20px",
        opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)",
        transition: "all 0.6s cubic-bezier(0.22,1,0.36,1)",
      }}>

        {/* HEADER */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
            fontSize: 52, fontWeight: 700, color: "#E8642C", lineHeight: 1 }}>ИИ</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 2 }}>
            <div style={{ width: 28, height: 2, background: "#E8642C", borderRadius: 1 }} />
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 700,
              color: "#1B2A4A", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Игра Идей
            </span>
            <div style={{ width: 28, height: 2, background: "#E8642C", borderRadius: 1 }} />
          </div>
          <div style={{ color: "#8a7e72", fontSize: 12, marginTop: 6, letterSpacing: "0.04em" }}>
            {"ИИ-Клуб · Тюмень — Генератор QR-визитки"}
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start" }}>

          {/* FORM */}
          <div style={{
            flex: "1 1 360px", maxWidth: 430, background: "rgba(255,255,255,0.5)",
            borderRadius: 20, padding: 22, backdropFilter: "blur(8px)",
            border: "1px solid rgba(27,42,74,0.05)", boxShadow: "0 4px 24px rgba(27,42,74,0.05)",
          }}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 9.5, color: "#8a7e72", letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, marginBottom: 6, display: "block" }}>Профиль</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="Имя / название проекта" style={inp({ marginBottom: 7 })} onFocus={focusH} onBlur={blurH} />
              <input value={bio} onChange={e => setBio(e.target.value)}
                placeholder="Краткое описание" style={inp()} onFocus={focusH} onBlur={blurH} />
            </div>

            <label style={{ fontSize: 9.5, color: "#8a7e72", letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, marginBottom: 8, display: "block" }}>Социальные сети</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {SOCIALS.map(s => (
                <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{
                    width: 33, height: 33, borderRadius: 8, flexShrink: 0,
                    background: links[s.key]?.trim() ? "#fff" : "rgba(255,255,255,0.5)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
                    border: links[s.key]?.trim() ? `1.5px solid ${s.color}30` : "1px solid rgba(27,42,74,0.05)",
                    boxShadow: links[s.key]?.trim() ? `0 2px 8px ${s.color}10` : "none",
                    transition: "all 0.3s",
                  }}>{s.icon}</div>
                  <input value={links[s.key] || ""} onChange={e => updateLink(s.key, e.target.value)}
                    placeholder={s.placeholder} style={inp({ padding: "9px 13px", fontSize: 12.5 })}
                    onFocus={e => { e.target.style.borderColor = s.color + "50"; e.target.style.boxShadow = `0 0 0 3px ${s.color}08`; }}
                    onBlur={blurH} />
                </div>
              ))}
            </div>

            {/* GENERATE QR BUTTON */}
            <div style={{ marginTop: 18, padding: 16, background: "rgba(232,100,44,0.04)",
              borderRadius: 14, border: "1px solid rgba(232,100,44,0.1)" }}>
              <div style={{ fontSize: 11, color: "#8a7e72", marginBottom: 10, lineHeight: 1.6 }}>
                Заполните ссылки выше и нажмите кнопку. QR-код автоматически содержит все ваши соцсети — никакой хостинг не нужен!
              </div>
              <button onClick={() => activeCount > 0 && setShowQR(true)} disabled={activeCount === 0}
                style={{
                  width: "100%", padding: "13px 20px", borderRadius: 12, border: "none",
                  background: activeCount > 0 ? "linear-gradient(135deg, #E8642C, #d4551e)" : "rgba(27,42,74,0.06)",
                  color: activeCount > 0 ? "#fff" : "#c4b8aa",
                  fontSize: 14, fontWeight: 700, cursor: activeCount > 0 ? "pointer" : "default",
                  fontFamily: "'Nunito Sans', sans-serif",
                  boxShadow: activeCount > 0 ? "0 4px 16px rgba(232,100,44,0.25)" : "none",
                  transition: "all 0.3s",
                }}>{"Создать единый QR-код"}</button>
            </div>
          </div>

          {/* PREVIEW + QR */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <PhoneMockup links={links} name={name} bio={bio} />

            {showQR && qrUrl && (
              <div style={{
                background: "rgba(255,255,255,0.6)", borderRadius: 18, padding: 22,
                border: "1px solid rgba(27,42,74,0.06)", textAlign: "center",
                backdropFilter: "blur(8px)", boxShadow: "0 4px 20px rgba(27,42,74,0.06)",
                maxWidth: 280,
              }}>
                <div style={{ fontSize: 9, color: "#8a7e72", marginBottom: 12, fontWeight: 700,
                  letterSpacing: 2, textTransform: "uppercase" }}>Единый QR-код на все соцсети</div>
                <div ref={qrRef} style={{ display: "inline-block", padding: 12, background: "#fff", borderRadius: 12 }}>
                  <QRCodeCanvas
                    value={qrUrl}
                    size={200}
                    level="L"
                    includeMargin={false}
                    bgColor="#ffffff"
                    fgColor="#1B2A4A"
                  />
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button onClick={handleDownloadQR}
                    style={{
                      flex: 1, padding: "10px 16px", borderRadius: 10, border: "none",
                      background: "linear-gradient(135deg, #1B2A4A, #2a3f6a)",
                      color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
                      fontFamily: "'Nunito Sans', sans-serif",
                      boxShadow: "0 3px 12px rgba(27,42,74,0.2)",
                    }}>{"⬇ Скачать PNG"}</button>
                  <button onClick={handleCopyLink}
                    style={{
                      flex: 1, padding: "10px 16px", borderRadius: 10,
                      border: "1px solid rgba(27,42,74,0.1)",
                      background: "rgba(255,255,255,0.8)",
                      color: "#1B2A4A", fontSize: 12, fontWeight: 700, cursor: "pointer",
                      fontFamily: "'Nunito Sans', sans-serif",
                    }}>{copied ? "✓ Скопировано!" : "📋 Копировать ссылку"}</button>
                </div>

                <div style={{ marginTop: 10, fontSize: 9.5, color: "#25D366", lineHeight: 1.5,
                  padding: "6px 10px", background: "rgba(37,211,102,0.06)", borderRadius: 8,
                  border: "1px solid rgba(37,211,102,0.12)", fontWeight: 600 }}>
                  {"✅ Сканируемый QR — ведёт на страницу со всеми ссылками"}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div style={{ textAlign: "center", marginTop: 36, paddingTop: 18,
          borderTop: "1px solid rgba(27,42,74,0.05)" }}>
          <span style={{ fontSize: 9.5, color: "#b0a595", letterSpacing: 1.5, textTransform: "uppercase" }}>
            {"ИИ-помощник · Ксения Пикус · Игра Идей · ИИ-Клуб · Тюмень"}
          </span>
        </div>
      </div>
    </div>
  );
}
