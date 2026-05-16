import { useMemo, useState, useRef, useEffect, useCallback } from "react";

// ── FONT INJECTION ────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// ── STORE ─────────────────────────────────────────────────────────────────────
const DB = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

// ── ALL MAJOR INDIAN UNIVERSITIES ─────────────────────────────────────────────
const ALL_COLLEGES = [
  // IITs
  "IIT Bombay","IIT Delhi","IIT Madras","IIT Kanpur","IIT Kharagpur","IIT Roorkee","IIT Guwahati","IIT Hyderabad","IIT Indore","IIT Jodhpur","IIT Mandi","IIT Patna","IIT Ropar","IIT Bhubaneswar","IIT Gandhinagar","IIT Tirupati","IIT Palakkad","IIT Dharwad","IIT Jammu","IIT Bhilai","IIT Goa","IIT Varanasi (BHU)","IIT ISM Dhanbad",
  // NITs
  "NIT Trichy","NIT Warangal","NIT Surathkal","NIT Calicut","NIT Rourkela","NIT Allahabad","NIT Nagpur","NIT Jaipur","NIT Kurukshetra","NIT Durgapur","NIT Silchar","NIT Srinagar","NIT Hamirpur","NIT Agartala","NIT Manipur","NIT Meghalaya","NIT Sikkim","NIT Arunachal Pradesh","NIT Goa","NIT Uttarakhand","NIT Puducherry","NIT Mizoram","NIT Nagaland",
  // IIITs
  "IIIT Hyderabad","IIIT Bangalore","IIIT Delhi","IIIT Allahabad","IIIT Pune","IIIT Chennai","IIIT Lucknow","IIIT Vadodara","IIIT Kota","IIIT Kurnool","IIIT Srirangam","IIIT Nagpur","IIIT Ranchi","IIIT Gwalior","IIIT Jabalpur","IIIT Manipur","IIIT Sonepat",
  // Central Universities
  "Delhi University","Jawaharlal Nehru University","Banaras Hindu University","Hyderabad University","Jadavpur University","Calcutta University","Mumbai University","Pune University","Osmania University","Aligarh Muslim University","Jamia Millia Islamia","Pondicherry University","Tezpur University","Visva-Bharati University",
  // Deemed / Private Top
  "VIT Vellore","VIT Chennai","SRM University","Manipal University","BITS Pilani","BITS Goa","BITS Hyderabad","Ashoka University","Amity University","Shiv Nadar University","Symbiosis International University","Thapar University","LPU","MIT Pune","Christ University Bangalore","KIIT University","Kalinga University","Lovely Professional University","Chandigarh University","Graphic Era University","SRM Chennai","Vellore Institute of Technology-AP",
  // State Engineering
  "Anna University","Osmania University Engineering","Punjab Engineering College","Rajasthan Technical University","Mumbai University Engineering","Gujarat Technological University","RTU Kota","Visvesvaraya Technological University","JNTU Hyderabad","JNTU Kakinada","JNTUA Anantapur","Dr. APJ Abdul Kalam Technical University",
  // IIMs
  "IIM Ahmedabad","IIM Bangalore","IIM Calcutta","IIM Lucknow","IIM Kozhikode","IIM Indore","IIM Shillong","IIM Rohtak","IIM Raipur","IIM Ranchi","IIM Trichy","IIM Udaipur","IIM Kashipur","IIM Nagpur","IIM Amritsar","IIM Sirmaur","IIM Sambalpur","IIM Bodh Gaya","IIM Jammu","IIM Visakhapatnam",
  // Law / Medical / Design / Others
  "NLSIU Bangalore","NALSAR Hyderabad","NLU Delhi","AIIMS Delhi","JIPMER","CMC Vellore","NID Ahmedabad","NIFT Delhi","NIFT Mumbai","Film and Television Institute of India","National Institute of Fashion Technology","St. Stephen's College Delhi","Lady Shri Ram College","Miranda House","SRCC Delhi","Presidency College Kolkata","Fergusson College Pune","St. Xavier's College Mumbai","Loyola College Chennai","MCC Chennai","PSG College Coimbatore",
];

const BRANCHES = ["Computer Science (CSE)","Electronics & Communication (ECE)","Mechanical Engineering","Civil Engineering","Electrical Engineering","AI & Data Science","Information Technology","Chemical Engineering","Aerospace Engineering","Biotechnology","Physics","Mathematics","Economics","Business Administration (BBA/MBA)","Architecture","Design","Law","Medicine (MBBS)","Commerce","Psychology","Liberal Arts","Finance","Marketing","Pharmacy","Nursing","Agriculture","Environmental Science"];

const INTERESTS = ["AI/ML","Hackathons","Startups","Music","Gaming","Football","Cricket","UI/UX Design","Cybersecurity","Writing","Film Making","Photography","Dance","Competitive Coding","Chess","Gym/Fitness","Poetry","Robotics","Open Source","Anime","Debate","Theatre","Quizzing","Research","Investment","Basketball","Badminton","Travel","Art"];

const COLLEGE_THEMES = {
  "IIT Bombay": { accent: "#003087", emoji: "🔵" },
  "IIT Delhi": { accent: "#1a237e", emoji: "🔷" },
  "IIT Madras": { accent: "#8b0000", emoji: "🔴" },
  "VIT Vellore": { accent: "#0a3d62", emoji: "⭐" },
  "SRM University": { accent: "#006400", emoji: "🟢" },
  "BITS Pilani": { accent: "#8b0000", emoji: "🏛️" },
  "Manipal University": { accent: "#1b4f72", emoji: "🌊" },
  "Delhi University": { accent: "#003366", emoji: "🦁" },
  "Ashoka University": { accent: "#6b3a7d", emoji: "🦚" },
  "Jadavpur University": { accent: "#2d6a4f", emoji: "🌿" },
};
const getCollegeTheme = (college) => COLLEGE_THEMES[college] || { accent: "#4a4a6a", emoji: "🎓" };

const SEED_PROFILES = [
  { id:"p1", name:"Raghav Sharma", college:"VIT Vellore", branch:"Computer Science (CSE)", year:"1st", city:"Vellore", interests:["AI/ML","Hackathons","Football"], bio:"Looking for hackathon team & startup co-founders. Interested in LLMs.", verified:true, status:"approved", avatar:"RS", photoUrl:null, joinedGroups:["g1","g2"] },
  { id:"p2", name:"Ananya Iyer", college:"SRM University", branch:"AI & Data Science", year:"1st", city:"Chennai", interests:["Music","Startups","UI/UX Design"], bio:"Designer + builder. Always down to collaborate on cool stuff.", verified:true, status:"approved", avatar:"AI", photoUrl:null, joinedGroups:["g1"] },
  { id:"p3", name:"Kabir Mehta", college:"Manipal University", branch:"AI & Data Science", year:"2nd", city:"Manipal", interests:["Gaming","AI/ML","Gym/Fitness"], bio:"Building an indie game. ML is life. Gym grind never stops.", verified:false, status:"pending", avatar:"KM", photoUrl:null, joinedGroups:["g3"] },
  { id:"p4", name:"Priya Nair", college:"Ashoka University", branch:"Liberal Arts", year:"1st", city:"Sonipat", interests:["Writing","Debate","Startups"], bio:"Liberal arts x tech crossover. Love policy debates and building things.", verified:true, status:"approved", avatar:"PN", photoUrl:null, joinedGroups:["g4"] },
  { id:"p5", name:"Dev Agarwal", college:"IIT Delhi", branch:"Computer Science (CSE)", year:"3rd", city:"Delhi", interests:["Cybersecurity","Competitive Coding","Chess"], bio:"CTF player. Security researcher in the making. ICPC contestant.", verified:true, status:"approved", avatar:"DA", photoUrl:null, joinedGroups:["g5"] },
  { id:"p6", name:"Shreya Patel", college:"BITS Pilani", branch:"Computer Science (CSE)", year:"2nd", city:"Pilani", interests:["Open Source","Research","AI/ML"], bio:"Contributing to open source. Research intern. Love reading papers.", verified:true, status:"approved", avatar:"SP", photoUrl:null, joinedGroups:["g2"] },
];

const SEED_GROUPS = [
  { id:"g1", name:"SRM CSE Freshers 2028", college:"SRM University", members:1842, messages:[], description:"Official community for SRM CSE 2028 batch" },
  { id:"g2", name:"VIT Hackathon Community", college:"VIT Vellore", members:934, messages:[], description:"Hackathons, project teams, and tech talks for VIT" },
  { id:"g3", name:"Manipal Gamers Hub", college:"Manipal University", members:512, messages:[], description:"Gaming community — tournaments, LFG, reviews" },
  { id:"g4", name:"Ashoka Liberal Arts Circle", college:"Ashoka University", members:301, messages:[], description:"Policy, writing, debate, and interdisciplinary minds" },
  { id:"g5", name:"IIT Delhi Tech Society", college:"IIT Delhi", members:2109, messages:[], description:"Coding, research, and placement prep for IIT Delhi" },
  { id:"g6", name:"BITS Pilani Builders", college:"BITS Pilani", members:670, messages:[], description:"Makers, open-sourcers and researchers at BITS" },
  { id:"g7", name:"Pan-India AI Community", college:"Multi-Campus", members:8240, messages:[], description:"AI/ML enthusiasts across all Indian colleges" },
  { id:"g8", name:"Indian Startup Founders Network", college:"Multi-Campus", members:3100, messages:[], description:"Founders and co-founder seekers across India" },
];

function initStore() {
  if (!DB.get("campusly_profiles")) DB.set("campusly_profiles", SEED_PROFILES);
  if (!DB.get("campusly_groups")) DB.set("campusly_groups", SEED_GROUPS);
  if (!DB.get("campusly_dms")) DB.set("campusly_dms", {});
  if (!DB.get("campusly_users")) DB.set("campusly_users", []);
}

// ── DESIGN TOKENS ─────────────────────────────────────────────────────────────
const T = {
  bg: "#080810",
  surface: "rgba(255,255,255,0.04)",
  surfaceHover: "rgba(255,255,255,0.07)",
  border: "rgba(255,255,255,0.09)",
  borderHover: "rgba(255,255,255,0.2)",
  text: "#f0f0f5",
  muted: "rgba(240,240,245,0.5)",
  faint: "rgba(240,240,245,0.2)",
  accent: "#7c6af7",
  accentSoft: "rgba(124,106,247,0.15)",
  green: "#4ade80",
  greenSoft: "rgba(74,222,128,0.12)",
  amber: "#fbbf24",
  amberSoft: "rgba(251,191,36,0.12)",
  red: "#f87171",
  radius: "20px",
  radiusSm: "12px",
  font: "'Syne', sans-serif",
  fontBody: "'DM Sans', sans-serif",
};

// ── HELPERS ───────────────────────────────────────────────────────────────────
const AVATAR_COLORS = ["#7c6af7","#ec4899","#14b8a6","#f59e0b","#22c55e","#ef4444","#8b5cf6","#06b6d4","#f97316","#a855f7"];
const avatarColor = (name = "") => { let h = 0; for (let c of name) h = (h * 31 + c.charCodeAt(0)) % AVATAR_COLORS.length; return AVATAR_COLORS[h]; };

function Avatar({ initials, photoUrl, size = 44, color }) {
  const bg = color || avatarColor(initials);
  if (photoUrl) return (
    <div style={{ width: size, height: size, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: `2px solid ${T.border}` }}>
      <img src={photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.32, color: "#fff", flexShrink: 0, fontFamily: T.font, letterSpacing: "0.03em" }}>
      {initials}
    </div>
  );
}

const VerifiedBadge = () => <span style={{ padding: "3px 10px", borderRadius: 999, background: T.greenSoft, color: T.green, fontSize: 11, fontWeight: 600, fontFamily: T.fontBody, letterSpacing: "0.03em" }}>✓ Verified</span>;
const PendingBadge = () => <span style={{ padding: "3px 10px", borderRadius: 999, background: T.amberSoft, color: T.amber, fontSize: 11, fontWeight: 600, fontFamily: T.fontBody }}>⏳ Pending</span>;

const Inp = ({ value, onChange, placeholder, type = "text", onKeyDown, style: extra = {} }) => (
  <input type={type} value={value} onChange={onChange} placeholder={placeholder} onKeyDown={onKeyDown}
    style={{ width: "100%", padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: T.fontBody, transition: "border-color 0.2s", ...extra }}
    onFocus={e => e.target.style.borderColor = T.accent}
    onBlur={e => e.target.style.borderColor = T.border}
  />
);

const Btn = ({ onClick, children, variant = "primary", style: extra = {}, disabled }) => {
  const base = { padding: "12px 22px", borderRadius: T.radiusSm, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", fontSize: 14, border: "none", fontFamily: T.font, transition: "all 0.18s", opacity: disabled ? 0.5 : 1, ...extra };
  const styles = {
    primary: { background: "#fff", color: "#000" },
    ghost: { background: T.surface, color: T.text, border: `1px solid ${T.border}` },
    accent: { background: T.accent, color: "#fff" },
  };
  return <button onClick={disabled ? undefined : onClick} style={{ ...base, ...styles[variant] }}>{children}</button>;
};

const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{ padding: 24, borderRadius: T.radius, border: `1px solid ${T.border}`, background: T.surface, cursor: onClick ? "pointer" : "default", transition: "border-color 0.2s, background 0.2s", ...style }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = T.borderHover; e.currentTarget.style.background = T.surfaceHover; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surface; } }}>
    {children}
  </div>
);

const Tag = ({ children, active, onClick }) => (
  <button onClick={onClick} style={{ padding: "5px 14px", borderRadius: 999, fontSize: 12, cursor: onClick ? "pointer" : "default", border: `1px solid ${active ? "rgba(255,255,255,0.6)" : T.border}`, background: active ? "#fff" : T.surface, color: active ? "#000" : T.muted, fontFamily: T.fontBody, transition: "all 0.15s", whiteSpace: "nowrap" }}>
    {children}
  </button>
);

// ── SECTION PREVIEW NAVIGATOR ─────────────────────────────────────────────────
function SectionNav({ current, onChange }) {
  const sections = [
    { id: "landing", label: "🏠 Landing" },
    { id: "signup", label: "✍️ Sign Up" },
    { id: "login", label: "🔑 Login" },
    { id: "app-discover", label: "🔍 Discover" },
    { id: "app-profiles", label: "👤 Profiles" },
    { id: "app-chat", label: "💬 Chat" },
    { id: "app-groups", label: "👥 Groups" },
    { id: "app-myprofile", label: "⚙️ My Profile" },
  ];
  return (
    <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", zIndex: 9999, background: "rgba(8,8,16,0.95)", backdropFilter: "blur(20px)", border: `1px solid ${T.border}`, borderRadius: 999, padding: "8px 12px", display: "flex", gap: 4, boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}>
      {sections.map(s => (
        <button key={s.id} onClick={() => onChange(s.id)}
          style={{ padding: "6px 12px", borderRadius: 999, fontSize: 11, border: "none", cursor: "pointer", fontFamily: T.fontBody, fontWeight: 600, transition: "all 0.15s", background: current === s.id ? "#fff" : "transparent", color: current === s.id ? "#000" : T.muted, whiteSpace: "nowrap" }}>
          {s.label}
        </button>
      ))}
    </div>
  );
}

// ── LANDING PAGE ──────────────────────────────────────────────────────────────
function LandingPage({ onLogin, onSignup }) {
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const marqueeColleges = ALL_COLLEGES.slice(0, 30);

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: T.fontBody, overflowX: "hidden" }}>
      {/* BG grid */}
      <div style={{ position: "fixed", inset: 0, backgroundImage: "linear-gradient(rgba(124,106,247,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,106,247,0.04) 1px, transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />

      {/* Navbar */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 40px", borderBottom: `1px solid ${T.border}`, position: "sticky", top: 0, background: "rgba(8,8,16,0.9)", backdropFilter: "blur(16px)", zIndex: 50 }}>
        <div style={{ fontSize: 26, fontWeight: 800, fontFamily: T.font, letterSpacing: "-0.02em" }}>
          Campusly<span style={{ color: T.accent }}>.</span>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn onClick={onLogin} variant="ghost" style={{ padding: "9px 20px" }}>Log In</Btn>
          <Btn onClick={onSignup} variant="primary" style={{ padding: "9px 20px" }}>Join Free</Btn>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding: "100px 40px 80px", maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 420px", gap: 60, alignItems: "center" }}>
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 16px", borderRadius: 999, background: T.accentSoft, border: `1px solid rgba(124,106,247,0.25)`, marginBottom: 28, fontSize: 13, color: T.accent, fontWeight: 600 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: T.accent, display: "inline-block" }} />
            India's Verified Student Network
          </div>
          <h1 style={{ fontSize: "clamp(2.8rem,5vw,4.8rem)", fontWeight: 800, lineHeight: 1.05, margin: 0, fontFamily: T.font, letterSpacing: "-0.03em" }}>
            The app every<br />
            <span style={{ color: T.accent }}>fresher downloads</span><br />
            on Day 1.
          </h1>
          <p style={{ marginTop: 28, fontSize: 17, color: T.muted, lineHeight: 1.75, maxWidth: 480 }}>
            Connect with your batchmates, find your tribe, and build your campus network — before college even starts.
          </p>
          <div style={{ marginTop: 40, display: "flex", gap: 14 }}>
            <Btn onClick={onSignup} style={{ padding: "14px 28px", fontSize: 16 }}>Create Profile →</Btn>
            <Btn variant="ghost" style={{ padding: "14px 28px", fontSize: 16 }}>Explore Communities</Btn>
          </div>
          <div style={{ marginTop: 44, display: "flex", gap: 32 }}>
            {[["150+", "Universities"], ["50K+", "Students"], ["500+", "Campus Groups"]].map(([num, label]) => (
              <div key={label}>
                <div style={{ fontSize: 26, fontWeight: 800, fontFamily: T.font }}>{num}</div>
                <div style={{ fontSize: 13, color: T.muted, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Phone mockup */}
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: -20, background: `radial-gradient(ellipse at center, ${T.accentSoft} 0%, transparent 70%)`, borderRadius: "50%" }} />
          <div style={{ position: "relative", width: "100%", background: "#111118", borderRadius: 36, border: `1px solid ${T.border}`, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.05)" }}>
            <div style={{ background: `linear-gradient(135deg, ${T.accent}, #a855f7)`, padding: "28px 24px 32px" }}>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>Welcome to</div>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: T.font }}>Campusly.</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 6 }}>Your campus, your people.</div>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { name: "Raghav Sharma", meta: "IIT Delhi · CSE", tags: ["AI/ML", "Hackathons"], verified: true },
                { name: "Ananya Iyer", meta: "VIT · Design", tags: ["Startups", "Music"], verified: true },
                { name: "Kabir Mehta", meta: "BITS Pilani · CS", tags: ["Gaming", "Open Source"], verified: false },
              ].map((p, i) => (
                <div key={i} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: "50%", background: AVATAR_COLORS[i], display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, fontFamily: T.font }}>
                      {p.name.split(" ").map(w => w[0]).join("")}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                        {p.name} {p.verified && <span style={{ color: T.green, fontSize: 11 }}>✓</span>}
                      </div>
                      <div style={{ fontSize: 11, color: T.muted }}>{p.meta}</div>
                    </div>
                    <button style={{ padding: "4px 12px", borderRadius: 999, background: "#fff", color: "#000", fontSize: 11, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: T.font }}>Connect</button>
                  </div>
                  <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                    {p.tags.map(t => <Tag key={t}>{t}</Tag>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* College marquee */}
      <div style={{ borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}`, padding: "14px 0", overflow: "hidden", whiteSpace: "nowrap" }}>
        <div style={{ display: "inline-flex", gap: 32, animation: "marquee 30s linear infinite" }}>
          {[...marqueeColleges, ...marqueeColleges].map((c, i) => (
            <span key={i} style={{ fontSize: 13, color: T.faint, fontWeight: 600, fontFamily: T.font }}>{getCollegeTheme(c).emoji} {c}</span>
          ))}
        </div>
        <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
      </div>

      {/* Features */}
      <section style={{ padding: "96px 40px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2 style={{ fontSize: "clamp(2rem,3.5vw,3rem)", fontWeight: 800, margin: 0, fontFamily: T.font, letterSpacing: "-0.02em" }}>Built for every campus in India.</h2>
          <p style={{ marginTop: 16, color: T.muted, fontSize: 17 }}>Everything you need to own your college experience.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20 }}>
          {[
            { icon: "🎓", title: "Verified Profiles", desc: "Upload offer letters, student IDs, or university emails to get verified." },
            { icon: "🏛️", title: "University Communities", desc: "Join your university's community first, then customise your profile for it." },
            { icon: "📸", title: "Profile Photos", desc: "Upload your photo so people can put a face to the name." },
            { icon: "💬", title: "Campus Chats", desc: "Group chats and DMs for batchmates, branches, and societies." },
            { icon: "🤝", title: "Smart Matching", desc: "Find roommates, hackathon partners, co-founders and study buddies." },
            { icon: "🌍", title: "150+ Universities", desc: "IITs, NITs, IIMs, private colleges — every major campus covered." },
          ].map((f, i) => (
            <div key={i} onMouseEnter={() => setHoveredFeature(i)} onMouseLeave={() => setHoveredFeature(null)}
              style={{ padding: 28, borderRadius: T.radius, border: `1px solid ${hoveredFeature === i ? T.accent : T.border}`, background: hoveredFeature === i ? T.accentSoft : T.surface, transition: "all 0.2s" }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 17, fontFamily: T.font, marginBottom: 10 }}>{f.title}</div>
              <div style={{ fontSize: 14, color: T.muted, lineHeight: 1.65 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "80px 40px", borderTop: `1px solid ${T.border}`, maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ fontSize: "clamp(1.8rem,3vw,2.6rem)", fontWeight: 800, fontFamily: T.font, textAlign: "center", marginBottom: 60, letterSpacing: "-0.02em" }}>How Campusly works</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 24 }}>
          {[
            ["01", "Create Profile", "Sign up, add your photo, bio, branch and interests."],
            ["02", "Get Verified", "Upload your admission proof to get your verified badge."],
            ["03", "Join Community", "Join your university's community to unlock full profile customisation."],
            ["04", "Find Your Tribe", "Discover batchmates, join group chats, and DM people."],
          ].map(([n, t, d]) => (
            <div key={n} style={{ padding: 28, borderRadius: T.radius, border: `1px solid ${T.border}`, background: T.surface }}>
              <div style={{ fontSize: 48, fontWeight: 800, fontFamily: T.font, color: T.faint, marginBottom: 20 }}>{n}</div>
              <div style={{ fontWeight: 700, fontSize: 17, fontFamily: T.font, marginBottom: 10 }}>{t}</div>
              <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.65 }}>{d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "100px 40px", textAlign: "center", borderTop: `1px solid ${T.border}` }}>
        <h2 style={{ fontSize: "clamp(2.2rem,4vw,3.5rem)", fontWeight: 800, fontFamily: T.font, letterSpacing: "-0.03em", maxWidth: 700, margin: "0 auto" }}>
          Your campus network starts here.
        </h2>
        <p style={{ marginTop: 20, color: T.muted, fontSize: 17, maxWidth: 480, margin: "20px auto 0" }}>
          Join 50,000+ students already on Campusly. It's free, always.
        </p>
        <Btn onClick={onSignup} style={{ marginTop: 40, padding: "16px 36px", fontSize: 17 }}>Create Your Profile →</Btn>
      </section>

      <footer style={{ borderTop: `1px solid ${T.border}`, padding: "28px 40px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: T.faint }}>
        <div style={{ fontFamily: T.font, fontWeight: 700 }}>Campusly.</div>
        <div>© 2026 Campusly — Built for Indian students</div>
      </footer>
    </div>
  );
}

// ── SIGNUP FLOW (4 steps) ─────────────────────────────────────────────────────
function SignupFlow({ onComplete, onBack }) {
  const [step, setStep] = useState(1); // 1=basic, 2=photo+bio, 3=proof, 4=review
  const [form, setForm] = useState({ name: "", email: "", password: "", college: "", branch: "", year: "1st", city: "", bio: "", interests: [] });
  const [photo, setPhoto] = useState({ file: null, dataUrl: null });
  const [proof, setProof] = useState({ type: "", file: null, fileName: "", uniEmail: "" });
  const [error, setError] = useState("");
  const photoRef = useRef();
  const proofRef = useRef();
  const [collegeSearch, setCollegeSearch] = useState("");

  const filteredColleges = useMemo(() => {
    if (!collegeSearch) return ALL_COLLEGES.slice(0, 30);
    return ALL_COLLEGES.filter(c => c.toLowerCase().includes(collegeSearch.toLowerCase())).slice(0, 20);
  }, [collegeSearch]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPhoto({ file, dataUrl: ev.target.result });
    reader.readAsDataURL(file);
  };

  const handleProofFile = (e) => {
    const file = e.target.files[0];
    if (file) setProof(p => ({ ...p, file, fileName: file.name }));
  };

  const submitSignup = () => {
    const users = DB.get("campusly_users") || [];
    if (users.find(u => u.email === form.email)) { setError("Email already registered."); return; }
    const initials = form.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const newUser = {
      id: "u_" + Date.now(),
      ...form,
      avatar: initials,
      photoUrl: photo.dataUrl || null,
      verified: false,
      status: proof.type === "uni_email" && proof.uniEmail.includes(".edu") ? "approved" : "pending",
      proofType: proof.type,
      connections: [],
      joinedGroups: [],
      uniProfile: {},
      createdAt: Date.now(),
    };
    users.push(newUser);
    DB.set("campusly_users", users);
    const profiles = DB.get("campusly_profiles") || [];
    profiles.push({ ...newUser, verified: newUser.status === "approved" });
    DB.set("campusly_profiles", profiles);
    DB.set("campusly_session", newUser);
    onComplete(newUser);
  };

  const STEPS = ["Basic Info", "Photo & Bio", "Proof", "Review"];

  const container = { minHeight: "100vh", background: T.bg, color: T.text, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: T.fontBody };
  const wrapper = { width: "100%", maxWidth: 520 };

  return (
    <div style={container}>
      <div style={wrapper}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 24, padding: 0, fontFamily: T.fontBody }}>← Back</button>
        <div style={{ fontSize: 26, fontWeight: 800, fontFamily: T.font, marginBottom: 6 }}>Campusly<span style={{ color: T.accent }}>.</span></div>

        {/* Step bar */}
        <div style={{ display: "flex", gap: 6, marginBottom: 36 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ flex: 1 }}>
              <div style={{ height: 3, borderRadius: 2, background: i < step ? "#fff" : T.border, marginBottom: 5, transition: "background 0.3s" }} />
              <span style={{ fontSize: 10, color: i < step ? T.muted : T.faint, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>{s}</span>
            </div>
          ))}
        </div>

        {/* STEP 1: Basic */}
        {step === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 800, fontFamily: T.font }}>Create your profile</h2>
            <p style={{ margin: "0 0 10px", color: T.muted, fontSize: 14 }}>Join 50,000+ students already on Campusly.</p>
            <Inp value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full Name" />
            <Inp value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="Email Address" type="email" />
            <Inp value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Password (min 6 chars)" type="password" />
            {/* College picker */}
            <div>
              <Inp value={collegeSearch} onChange={e => setCollegeSearch(e.target.value)} placeholder="Search your university..." />
              {collegeSearch && (
                <div style={{ marginTop: 4, borderRadius: T.radiusSm, border: `1px solid ${T.border}`, background: "#111118", maxHeight: 180, overflowY: "auto" }}>
                  {filteredColleges.map(c => (
                    <div key={c} onClick={() => { setForm(f => ({ ...f, college: c })); setCollegeSearch(c); }} style={{ padding: "10px 14px", cursor: "pointer", fontSize: 13, borderBottom: `1px solid ${T.border}`, color: form.college === c ? T.accent : T.text }}
                      onMouseEnter={e => e.currentTarget.style.background = T.surface}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      {getCollegeTheme(c).emoji} {c}
                    </div>
                  ))}
                  {filteredColleges.length === 0 && <div style={{ padding: "10px 14px", color: T.muted, fontSize: 13 }}>No matches. Type your college name exactly.</div>}
                </div>
              )}
              {form.college && !collegeSearch.includes(form.college.slice(0, 5)) && (
                <div style={{ marginTop: 6, fontSize: 13, color: T.green }}>✓ {form.college}</div>
              )}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <select value={form.branch} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))}
                style={{ flex: 2, padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: form.branch ? T.text : T.muted, fontSize: 14, outline: "none", fontFamily: T.fontBody }}>
                <option value="">Branch / Major</option>
                {BRANCHES.map(b => <option key={b} value={b} style={{ background: "#111" }}>{b}</option>)}
              </select>
              <select value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))}
                style={{ flex: 1, padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 14, outline: "none", fontFamily: T.fontBody }}>
                {["1st","2nd","3rd","4th","5th (Dual)","PG"].map(y => <option key={y} value={y} style={{ background: "#111" }}>{y} Year</option>)}
              </select>
            </div>
            <Inp value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Your City" />
            {error && <p style={{ color: T.red, margin: 0, fontSize: 13 }}>{error}</p>}
            <Btn onClick={() => { if (!form.name || !form.email || !form.password || !form.college || !form.branch) { setError("Fill in all fields."); return; } if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; } setError(""); setStep(2); }} style={{ padding: 14, fontSize: 15 }}>Continue →</Btn>
          </div>
        )}

        {/* STEP 2: Photo & Bio */}
        {step === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 800, fontFamily: T.font }}>Add your photo & bio</h2>
            <p style={{ margin: "0 0 4px", color: T.muted, fontSize: 14 }}>Help your batchmates recognise you. Profile photos get 3x more connections.</p>

            {/* Photo upload */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 90, height: 90, borderRadius: "50%", border: `2px dashed ${T.border}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: T.surface, flexShrink: 0 }}>
                {photo.dataUrl
                  ? <img src={photo.dataUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <span style={{ fontSize: 32 }}>📷</span>}
              </div>
              <div style={{ flex: 1 }}>
                <input ref={photoRef} type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: "none" }} />
                <Btn onClick={() => photoRef.current.click()} variant="ghost" style={{ width: "100%", marginBottom: 6 }}>
                  {photo.dataUrl ? "Change Photo" : "Upload Profile Photo"}
                </Btn>
                <p style={{ margin: 0, fontSize: 12, color: T.faint }}>JPG, PNG, GIF — max 5MB. Optional but recommended.</p>
              </div>
            </div>

            <textarea placeholder="Write a short bio — who you are, what you're into, what you're looking for on campus..." value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              rows={4} style={{ padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 14, outline: "none", resize: "vertical", fontFamily: T.fontBody, width: "100%", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = T.accent}
              onBlur={e => e.target.style.borderColor = T.border} />

            <div>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: T.muted, fontWeight: 600 }}>Interests — pick what fits you</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {INTERESTS.map(i => {
                  const sel = form.interests.includes(i);
                  return <Tag key={i} active={sel} onClick={() => setForm(f => ({ ...f, interests: sel ? f.interests.filter(x => x !== i) : [...f.interests, i] }))}>{i}</Tag>;
                })}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <Btn onClick={() => setStep(1)} variant="ghost" style={{ flex: 1, padding: 13 }}>← Back</Btn>
              <Btn onClick={() => setStep(3)} style={{ flex: 2, padding: 13 }}>Continue →</Btn>
            </div>
          </div>
        )}

        {/* STEP 3: Proof */}
        {step === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 800, fontFamily: T.font }}>Verify your admission</h2>
            <p style={{ margin: 0, color: T.muted, fontSize: 14 }}>We verify every student to keep the network real and spam-free.</p>
            {[
              { value: "offer_letter", label: "📄 Offer / Admission Letter", desc: "Upload your official offer letter PDF or image" },
              { value: "student_id", label: "🪪 Student ID Card", desc: "Upload a photo of your student ID" },
              { value: "fee_receipt", label: "🧾 Fee Payment Receipt", desc: "Upload your fee payment confirmation" },
              { value: "uni_email", label: "✉️ University Email", desc: "Use your .ac.in or .edu.in college email" },
              { value: "waitlist", label: "📋 Waitlist Confirmation", desc: "Upload your waitlist acceptance" },
            ].map(opt => (
              <div key={opt.value} onClick={() => setProof(p => ({ ...p, type: opt.value }))}
                style={{ padding: 16, borderRadius: 14, border: `1px solid ${proof.type === opt.value ? T.accent : T.border}`, background: proof.type === opt.value ? T.accentSoft : T.surface, cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{opt.label}</div>
                <div style={{ fontSize: 12, color: T.muted, marginTop: 3 }}>{opt.desc}</div>
              </div>
            ))}
            {proof.type && proof.type !== "uni_email" && (
              <>
                <input ref={proofRef} type="file" accept="image/*,.pdf" onChange={handleProofFile} style={{ display: "none" }} />
                <button onClick={() => proofRef.current.click()} style={{ padding: 18, borderRadius: 14, border: `2px dashed ${proof.fileName ? T.green : T.border}`, background: T.surface, color: proof.fileName ? T.green : T.muted, cursor: "pointer", fontSize: 14, fontFamily: T.fontBody }}>
                  {proof.fileName ? `✅ ${proof.fileName}` : "Tap to upload file"}
                </button>
              </>
            )}
            {proof.type === "uni_email" && (
              <Inp value={proof.uniEmail} onChange={e => setProof(p => ({ ...p, uniEmail: e.target.value }))} placeholder="yourname@college.edu.in" type="email" />
            )}
            {error && <p style={{ color: T.red, margin: 0, fontSize: 13 }}>{error}</p>}
            <div style={{ display: "flex", gap: 10 }}>
              <Btn onClick={() => setStep(2)} variant="ghost" style={{ flex: 1, padding: 13 }}>← Back</Btn>
              <Btn onClick={() => { if (!proof.type) { setError("Choose a verification method."); return; } setError(""); setStep(4); }} style={{ flex: 2, padding: 13 }}>Review →</Btn>
            </div>
          </div>
        )}

        {/* STEP 4: Review */}
        {step === 4 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 800, fontFamily: T.font }}>Looks good?</h2>
            <Card>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <Avatar initials={form.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "??"} photoUrl={photo.dataUrl} size={64} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 20, fontFamily: T.font }}>{form.name || "—"}</div>
                  <div style={{ color: T.muted, fontSize: 13, marginTop: 3 }}>{form.branch} · {form.college}</div>
                </div>
              </div>
              {[["Year", form.year + " Year"], ["City", form.city || "—"], ["Email", form.email], ["Verification", proof.type?.replace(/_/g, " ") || "—"]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: `1px solid ${T.border}`, fontSize: 13 }}>
                  <span style={{ color: T.faint, textTransform: "uppercase", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em" }}>{k}</span>
                  <span style={{ textTransform: "capitalize" }}>{v}</span>
                </div>
              ))}
              {form.interests.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 11, color: T.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Interests</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{form.interests.map(i => <Tag key={i}>{i}</Tag>)}</div>
                </div>
              )}
              {form.bio && <div style={{ marginTop: 14, fontSize: 13, color: T.muted, lineHeight: 1.65, borderTop: `1px solid ${T.border}`, paddingTop: 12 }}>{form.bio}</div>}
            </Card>
            <div style={{ padding: 14, borderRadius: 14, background: proof.type === "uni_email" && proof.uniEmail.includes(".edu") ? T.greenSoft : T.amberSoft, border: `1px solid ${proof.type === "uni_email" ? "rgba(74,222,128,0.25)" : "rgba(251,191,36,0.25)"}`, fontSize: 13, color: proof.type === "uni_email" && proof.uniEmail.includes(".edu") ? T.green : T.amber, lineHeight: 1.6 }}>
              {proof.type === "uni_email" && proof.uniEmail.includes(".edu")
                ? "✅ University email will auto-verify your account instantly."
                : "⏳ Your proof will be reviewed within 24 hours. You can explore in the meantime."}
            </div>
            <div style={{ fontSize: 13, color: T.muted, background: T.surface, borderRadius: 12, padding: 14, border: `1px solid ${T.border}` }}>
              <strong style={{ color: T.text }}>Next step:</strong> After joining, you'll be prompted to join your university's community — this unlocks your full campus profile with batch-specific details, society tags, and more.
            </div>
            {error && <p style={{ color: T.red, margin: 0, fontSize: 13 }}>{error}</p>}
            <div style={{ display: "flex", gap: 10 }}>
              <Btn onClick={() => setStep(3)} variant="ghost" style={{ flex: 1, padding: 13 }}>← Back</Btn>
              <Btn onClick={submitSignup} style={{ flex: 2, padding: 13, fontSize: 15 }}>Join Campusly 🎓</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── LOGIN PAGE ────────────────────────────────────────────────────────────────
function LoginPage({ onLogin, onSignup, onBack }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const users = DB.get("campusly_users") || [];
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) { setError("Invalid email or password."); return; }
    DB.set("campusly_session", user);
    onLogin(user);
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: T.fontBody }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 24, padding: 0 }}>← Back</button>
        <div style={{ fontSize: 26, fontWeight: 800, fontFamily: T.font, marginBottom: 32 }}>Campusly<span style={{ color: T.accent }}>.</span></div>
        <h2 style={{ margin: "0 0 28px", fontSize: 32, fontWeight: 800, fontFamily: T.font }}>Welcome back</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Inp value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" type="email" />
          <Inp value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" onKeyDown={e => e.key === "Enter" && submit()} />
          {error && <p style={{ color: T.red, margin: 0, fontSize: 13 }}>{error}</p>}
          <Btn onClick={submit} style={{ padding: 14, fontSize: 15 }}>Log In</Btn>
          <p style={{ textAlign: "center", color: T.muted, fontSize: 13, margin: 0 }}>
            No account?{" "}
            <button onClick={onSignup} style={{ background: "none", border: "none", color: T.text, cursor: "pointer", fontWeight: 700, fontSize: 13, fontFamily: T.fontBody }}>
              Join Campusly →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
function MainApp({ user, onLogout, initialTab }) {
  const [selectedTab, setSelectedTab] = useState(initialTab || "discover");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [profiles, setProfiles] = useState(DB.get("campusly_profiles") || SEED_PROFILES);
  const [groups, setGroups] = useState(DB.get("campusly_groups") || SEED_GROUPS);
  const [dms, setDms] = useState(DB.get("campusly_dms") || {});
  const [activeDm, setActiveDm] = useState(null);
  const [activeGroup, setActiveGroup] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [filterCollege, setFilterCollege] = useState("");
  const [filterInterest, setFilterInterest] = useState("");
  const [myProfile, setMyProfile] = useState(user);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ ...user });
  const [editPhoto, setEditPhoto] = useState({ dataUrl: user.photoUrl || null });
  const [showUniOnboard, setShowUniOnboard] = useState(!user.joinedGroups?.length);
  const [uniProfileForm, setUniProfileForm] = useState(user.uniProfile || {});
  const editPhotoRef = useRef();
  const messagesEndRef = useRef();

  useEffect(() => { if (initialTab) setSelectedTab(initialTab); }, [initialTab]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [activeDm, activeGroup, dms, groups]);

  const filteredProfiles = useMemo(() => profiles.filter(p => {
    if (p.id === myProfile.id) return false;
    if (searchQ && !p.name?.toLowerCase().includes(searchQ.toLowerCase()) && !p.branch?.toLowerCase().includes(searchQ.toLowerCase())) return false;
    if (filterCollege && p.college !== filterCollege) return false;
    if (filterInterest && !p.interests?.includes(filterInterest)) return false;
    return true;
  }), [profiles, myProfile.id, searchQ, filterCollege, filterInterest]);

  const sendDm = () => {
    if (!chatInput.trim() || !activeDm) return;
    const key = [myProfile.id, activeDm.id].sort().join("_");
    const updated = { ...dms, [key]: [...(dms[key] || []), { sender: myProfile.name, text: chatInput.trim(), time: Date.now() }] };
    setDms(updated); DB.set("campusly_dms", updated); setChatInput("");
  };

  const sendGroupMsg = () => {
    if (!chatInput.trim() || !activeGroup) return;
    const updated = groups.map(g => g.id === activeGroup.id ? { ...g, messages: [...g.messages, { sender: myProfile.name, text: chatInput.trim(), time: Date.now() }] } : g);
    setGroups(updated); DB.set("campusly_groups", updated);
    setActiveGroup(updated.find(g => g.id === activeGroup.id)); setChatInput("");
  };

  const joinGroup = (gid) => {
    const updatedUser = { ...myProfile, joinedGroups: myProfile.joinedGroups?.includes(gid) ? myProfile.joinedGroups : [...(myProfile.joinedGroups || []), gid] };
    setMyProfile(updatedUser); DB.set("campusly_session", updatedUser);
    const users = DB.get("campusly_users") || [];
    DB.set("campusly_users", users.map(u => u.id === updatedUser.id ? updatedUser : u));
    setShowUniOnboard(false);
  };

  const saveProfile = () => {
    const updated = { ...myProfile, ...editForm, photoUrl: editPhoto.dataUrl, uniProfile: uniProfileForm };
    setMyProfile(updated); DB.set("campusly_session", updated);
    const users = DB.get("campusly_users") || [];
    DB.set("campusly_users", users.map(u => u.id === updated.id ? updated : u));
    const profs = DB.get("campusly_profiles") || [];
    DB.set("campusly_profiles", profs.map(p => p.id === updated.id ? { ...p, ...updated } : p));
    setProfiles(DB.get("campusly_profiles")); setEditMode(false);
  };

  const dmKey = activeDm ? [myProfile.id, activeDm.id].sort().join("_") : "";
  const dmMessages = dms[dmKey] || [];

  const theme = getCollegeTheme(myProfile.college);
  const myGroups = groups.filter(g => myProfile.joinedGroups?.includes(g.id));

  const TABS = [
    { id: "discover", label: "Discover" },
    { id: "profiles", label: "Profiles" },
    { id: "chat", label: "Messages" },
    { id: "groups", label: "Communities" },
    { id: "my profile", label: "My Profile" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: T.fontBody }}>

      {/* Uni onboarding modal */}
      {showUniOnboard && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ width: "100%", maxWidth: 540, background: "#0f0f1a", borderRadius: 24, border: `1px solid ${T.border}`, padding: 36, boxShadow: "0 24px 80px rgba(0,0,0,0.8)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{theme.emoji}</div>
            <h2 style={{ margin: "0 0 8px", fontFamily: T.font, fontSize: 26, fontWeight: 800 }}>Join your university community</h2>
            <p style={{ color: T.muted, fontSize: 14, lineHeight: 1.65, margin: "0 0 24px" }}>
              Before you can fully customise your Campusly profile, join your university's community. This unlocks batch-specific groups, society tags, campus-exclusive features and lets you connect with batchmates.
            </p>
            <div style={{ background: T.accentSoft, border: `1px solid rgba(124,106,247,0.2)`, borderRadius: 14, padding: "14px 18px", marginBottom: 24, fontSize: 14, color: T.accent, fontWeight: 500 }}>
              You're joining as a student of <strong>{myProfile.college}</strong> — {myProfile.branch}, {myProfile.year} Year.
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24, maxHeight: 240, overflowY: "auto" }}>
              {groups.filter(g => g.college === myProfile.college || g.college === "Multi-Campus").map(g => {
                const joined = myProfile.joinedGroups?.includes(g.id);
                return (
                  <div key={g.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderRadius: 14, border: `1px solid ${joined ? T.green : T.border}`, background: joined ? T.greenSoft : T.surface }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{g.name}</div>
                      <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>{g.members.toLocaleString()} members · {g.description}</div>
                    </div>
                    <button onClick={() => joinGroup(g.id)} style={{ padding: "6px 16px", borderRadius: 10, background: joined ? T.greenSoft : "#fff", color: joined ? T.green : "#000", border: joined ? `1px solid ${T.green}` : "none", fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: T.font, flexShrink: 0, marginLeft: 12 }}>
                      {joined ? "✓ Joined" : "Join"}
                    </button>
                  </div>
                );
              })}
            </div>
            <Btn onClick={() => setShowUniOnboard(false)} style={{ width: "100%", padding: 14 }}>
              {myProfile.joinedGroups?.length ? "Continue to Campusly →" : "Skip for now"}
            </Btn>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 32px", borderBottom: `1px solid ${T.border}`, position: "sticky", top: 0, background: "rgba(8,8,16,0.95)", backdropFilter: "blur(16px)", zIndex: 50 }}>
        <div style={{ fontSize: 22, fontWeight: 800, fontFamily: T.font }}>Campusly<span style={{ color: T.accent }}>.</span></div>
        <div style={{ display: "flex", gap: 4 }}>
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => { setSelectedTab(tab.id); setActiveDm(null); setActiveGroup(null); }}
              style={{ padding: "8px 16px", borderRadius: T.radiusSm, border: `1px solid ${selectedTab === tab.id ? "#fff" : "transparent"}`, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: T.font, transition: "all 0.15s", background: selectedTab === tab.id ? "#fff" : "transparent", color: selectedTab === tab.id ? "#000" : T.muted }}>
              {tab.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar initials={myProfile.avatar || "??"} photoUrl={myProfile.photoUrl} size={34} />
          <span style={{ fontSize: 13, color: T.muted }}>{myProfile.name?.split(" ")[0]}</span>
          <button onClick={onLogout} style={{ padding: "6px 14px", borderRadius: T.radiusSm, background: "transparent", color: T.faint, border: `1px solid ${T.border}`, cursor: "pointer", fontSize: 12, fontFamily: T.fontBody }}>Log Out</button>
        </div>
      </nav>

      {myProfile.status === "pending" && (
        <div style={{ padding: "10px 32px", background: T.amberSoft, borderBottom: `1px solid rgba(251,191,36,0.2)`, display: "flex", alignItems: "center", gap: 10 }}>
          <PendingBadge />
          <span style={{ fontSize: 13, color: T.muted }}>Verification is under review — most approvals happen within 24 hours.</span>
        </div>
      )}

      <div style={{ padding: "32px", maxWidth: 1200, margin: "0 auto", paddingBottom: 80 }}>

        {/* ── DISCOVER ── */}
        {selectedTab === "discover" && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 30, fontWeight: 800, margin: "0 0 20px", fontFamily: T.font }}>Discover Students</h2>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Inp value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search by name or branch..." style={{ flex: 2, minWidth: 200 }} />
                <select value={filterCollege} onChange={e => setFilterCollege(e.target.value)}
                  style={{ flex: 1, minWidth: 160, padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: filterCollege ? T.text : T.muted, fontSize: 13, outline: "none", fontFamily: T.fontBody }}>
                  <option value="">All Universities</option>
                  {ALL_COLLEGES.map(c => <option key={c} value={c} style={{ background: "#111" }}>{c}</option>)}
                </select>
                <select value={filterInterest} onChange={e => setFilterInterest(e.target.value)}
                  style={{ flex: 1, minWidth: 140, padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: filterInterest ? T.text : T.muted, fontSize: 13, outline: "none", fontFamily: T.fontBody }}>
                  <option value="">All Interests</option>
                  {INTERESTS.map(i => <option key={i} value={i} style={{ background: "#111" }}>{i}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 18 }}>
              {filteredProfiles.map(p => (
                <Card key={p.id} style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Avatar initials={p.avatar || p.name?.slice(0, 2).toUpperCase()} photoUrl={p.photoUrl} size={48} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 16, fontFamily: T.font }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>{getCollegeTheme(p.college).emoji} {p.college}</div>
                      </div>
                    </div>
                    {p.verified ? <VerifiedBadge /> : <PendingBadge />}
                  </div>
                  <p style={{ fontSize: 12, color: T.muted, margin: "0 0 12px" }}>{p.branch} · {p.year || "1st"} Year · {p.city || "India"}</p>
                  {p.bio && <p style={{ fontSize: 13, color: T.faint, margin: "0 0 14px", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.bio}</p>}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                    {(p.interests || []).slice(0, 4).map(i => <Tag key={i}>{i}</Tag>)}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                    <Btn onClick={() => { setSelectedProfile(p); setSelectedTab("profiles"); }} variant="ghost" style={{ flex: 1, padding: "9px 12px", fontSize: 12 }}>View</Btn>
                    <Btn onClick={() => { setActiveDm(p); setSelectedTab("chat"); }} style={{ flex: 2, padding: "9px 12px", fontSize: 12 }}>Message</Btn>
                  </div>
                </Card>
              ))}
              {filteredProfiles.length === 0 && (
                <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px 20px", color: T.faint }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                  <div style={{ fontSize: 15 }}>No students match your filters.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── PROFILES ── */}
        {selectedTab === "profiles" && (() => {
          const p = selectedProfile || filteredProfiles[0];
          if (!p) return <div style={{ textAlign: "center", padding: 60, color: T.faint }}>No profiles found.</div>;
          const collegeTheme = getCollegeTheme(p.college);
          return (
            <div style={{ maxWidth: 680 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button onClick={() => { setSelectedProfile(null); setSelectedTab("discover"); }} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, padding: 0, fontFamily: T.fontBody }}>← Back to Discover</button>
              </div>
              <Card>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginBottom: 24 }}>
                  <Avatar initials={p.avatar || p.name?.slice(0, 2).toUpperCase()} photoUrl={p.photoUrl} size={80} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <h3 style={{ margin: 0, fontSize: 26, fontWeight: 800, fontFamily: T.font }}>{p.name}</h3>
                      {p.verified ? <VerifiedBadge /> : <PendingBadge />}
                    </div>
                    <p style={{ margin: "6px 0 0", color: T.muted, fontSize: 14 }}>{p.branch} · {p.college}</p>
                    <p style={{ margin: "4px 0 0", fontSize: 13, color: T.faint }}>{collegeTheme.emoji} {p.year || "1st"} Year · {p.city || "India"}</p>
                  </div>
                </div>
                {p.bio && (
                  <div style={{ padding: "14px 0", borderTop: `1px solid ${T.border}`, marginBottom: 4 }}>
                    <div style={{ fontSize: 11, color: T.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>About</div>
                    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: T.muted }}>{p.bio}</p>
                  </div>
                )}
                {(p.interests || []).length > 0 && (
                  <div style={{ padding: "14px 0", borderTop: `1px solid ${T.border}` }}>
                    <div style={{ fontSize: 11, color: T.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>Interests</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{(p.interests || []).map(i => <Tag key={i}>{i}</Tag>)}</div>
                  </div>
                )}
                <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                  <Btn onClick={() => { setActiveDm(p); setSelectedTab("chat"); }} style={{ flex: 1, padding: 13 }}>Send Message</Btn>
                  <Btn variant="ghost" style={{ flex: 1, padding: 13 }}>Connect</Btn>
                </div>
              </Card>
            </div>
          );
        })()}

        {/* ── CHAT ── */}
        {selectedTab === "chat" && (
          <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 20, height: "70vh" }}>
            {/* Sidebar */}
            <div style={{ borderRadius: T.radius, border: `1px solid ${T.border}`, background: T.surface, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ padding: "14px 16px", borderBottom: `1px solid ${T.border}`, fontSize: 13, fontWeight: 700, fontFamily: T.font, color: T.muted }}>MESSAGES</div>
              <div style={{ overflowY: "auto", flex: 1 }}>
                {profiles.filter(p => p.id !== myProfile.id).slice(0, 10).map(p => {
                  const key = [myProfile.id, p.id].sort().join("_");
                  const msgs = dms[key] || [];
                  const last = msgs[msgs.length - 1];
                  return (
                    <div key={p.id} onClick={() => setActiveDm(p)}
                      style={{ padding: "14px 16px", cursor: "pointer", borderBottom: `1px solid ${T.border}`, background: activeDm?.id === p.id ? T.surfaceHover : "transparent", display: "flex", alignItems: "center", gap: 12, transition: "background 0.15s" }}>
                      <Avatar initials={p.avatar || p.name?.slice(0, 2).toUpperCase()} photoUrl={p.photoUrl} size={38} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: T.faint, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{last ? last.text : p.college}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Chat */}
            <div style={{ borderRadius: T.radius, border: `1px solid ${T.border}`, background: T.surface, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              {activeDm ? (
                <>
                  <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 12 }}>
                    <Avatar initials={activeDm.avatar || activeDm.name?.slice(0, 2).toUpperCase()} photoUrl={activeDm.photoUrl} size={36} />
                    <div>
                      <div style={{ fontWeight: 700, fontFamily: T.font }}>{activeDm.name}</div>
                      <div style={{ fontSize: 12, color: T.muted }}>{activeDm.branch} · {activeDm.college}</div>
                    </div>
                  </div>
                  <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                    {dmMessages.length === 0 && <p style={{ color: T.faint, textAlign: "center", marginTop: 60, fontSize: 14 }}>Start the conversation 👋</p>}
                    {dmMessages.map((m, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: m.sender === myProfile.name ? "flex-end" : "flex-start" }}>
                        <div style={{ maxWidth: "70%", padding: "10px 16px", borderRadius: 18, background: m.sender === myProfile.name ? "#fff" : "rgba(255,255,255,0.08)", color: m.sender === myProfile.name ? "#000" : T.text, fontSize: 14, lineHeight: 1.5 }}>
                          <p style={{ margin: 0 }}>{m.text}</p>
                          <p style={{ margin: "4px 0 0", fontSize: 10, opacity: 0.5 }}>{new Date(m.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                  <div style={{ padding: "14px 20px", borderTop: `1px solid ${T.border}`, display: "flex", gap: 10 }}>
                    <Inp value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendDm()} placeholder={`Message ${activeDm.name}...`} />
                    <Btn onClick={sendDm} style={{ padding: "0 20px", flexShrink: 0 }}>Send</Btn>
                  </div>
                </>
              ) : (
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: T.faint, gap: 12 }}>
                  <div style={{ fontSize: 48 }}>💬</div>
                  <p style={{ margin: 0, fontSize: 14 }}>Select someone from Discover to message</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── COMMUNITIES / GROUPS ── */}
        {selectedTab === "groups" && (
          <div>
            {activeGroup ? (
              <div>
                <button onClick={() => setActiveGroup(null)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: 13, marginBottom: 20, padding: 0 }}>← All Communities</button>
                <div style={{ borderRadius: T.radius, border: `1px solid ${T.border}`, background: T.surface, display: "flex", flexDirection: "column", height: "65vh" }}>
                  <div style={{ padding: "16px 24px", borderBottom: `1px solid ${T.border}` }}>
                    <div style={{ fontWeight: 800, fontSize: 20, fontFamily: T.font }}>{activeGroup.name}</div>
                    <div style={{ fontSize: 12, color: T.muted, marginTop: 3 }}>{activeGroup.members.toLocaleString()} members · {activeGroup.description}</div>
                  </div>
                  <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
                    {activeGroup.messages.length === 0 && <p style={{ color: T.faint, textAlign: "center", marginTop: 60, fontSize: 14 }}>No messages yet. Be the first! 🎉</p>}
                    {activeGroup.messages.map((m, i) => (
                      <div key={i} style={{ display: "flex", gap: 10, justifyContent: m.sender === myProfile.name ? "flex-end" : "flex-start" }}>
                        {m.sender !== myProfile.name && <Avatar initials={m.sender?.slice(0, 2).toUpperCase()} size={28} />}
                        <div style={{ maxWidth: "70%" }}>
                          {m.sender !== myProfile.name && <div style={{ fontSize: 11, color: T.faint, marginBottom: 3 }}>{m.sender}</div>}
                          <div style={{ padding: "10px 16px", borderRadius: 16, background: m.sender === myProfile.name ? "#fff" : "rgba(255,255,255,0.08)", color: m.sender === myProfile.name ? "#000" : T.text, fontSize: 13 }}>{m.text}</div>
                          <div style={{ fontSize: 10, color: T.faint, marginTop: 3 }}>{new Date(m.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                  <div style={{ padding: "14px 20px", borderTop: `1px solid ${T.border}`, display: "flex", gap: 10 }}>
                    <Inp value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendGroupMsg()} placeholder="Message the group..." />
                    <Btn onClick={sendGroupMsg} style={{ padding: "0 20px", flexShrink: 0 }}>Send</Btn>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
                  <h2 style={{ fontSize: 30, fontWeight: 800, margin: 0, fontFamily: T.font }}>Communities</h2>
                  <div style={{ fontSize: 13, color: T.muted }}>Join your university first to unlock campus-specific groups</div>
                </div>
                {/* My communities */}
                {myGroups.length > 0 && (
                  <div style={{ marginBottom: 36 }}>
                    <div style={{ fontSize: 11, color: T.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>My Communities</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
                      {myGroups.map(g => (
                        <Card key={g.id} style={{ borderColor: T.green }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                            <div style={{ fontWeight: 700, fontSize: 16, fontFamily: T.font }}>{g.name}</div>
                            <span style={{ padding: "2px 8px", borderRadius: 999, background: T.greenSoft, color: T.green, fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", marginLeft: 8 }}>✓ Joined</span>
                          </div>
                          <p style={{ color: T.faint, fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>{g.description}</p>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 12, color: T.muted }}>{g.members.toLocaleString()} members</span>
                            <Btn onClick={() => setActiveGroup(g)} style={{ padding: "8px 16px", fontSize: 12 }}>Open Chat</Btn>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
                {/* All */}
                <div style={{ fontSize: 11, color: T.faint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>Explore All</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
                  {groups.map(g => {
                    const joined = myProfile.joinedGroups?.includes(g.id);
                    return (
                      <Card key={g.id}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, fontFamily: T.font }}>{g.name}</h3>
                        </div>
                        <p style={{ color: T.faint, fontSize: 12, margin: "0 0 14px", lineHeight: 1.5 }}>{g.description}</p>
                        <div style={{ fontSize: 12, color: T.muted, marginBottom: 14 }}>{g.members.toLocaleString()} members · {g.messages.length} messages</div>
                        <div style={{ display: "flex", gap: 8 }}>
                          {!joined && <Btn onClick={() => joinGroup(g.id)} variant="ghost" style={{ flex: 1, padding: "9px 12px", fontSize: 12 }}>Join</Btn>}
                          <Btn onClick={() => { joinGroup(g.id); setActiveGroup(g); }} style={{ flex: 2, padding: "9px 12px", fontSize: 12 }}>{joined ? "Open Chat" : "Join & Chat"}</Btn>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── MY PROFILE ── */}
        {selectedTab === "my profile" && (
          <div style={{ maxWidth: 680 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
              <h2 style={{ fontSize: 30, fontWeight: 800, margin: 0, fontFamily: T.font }}>My Profile</h2>
              <Btn onClick={() => { setEditMode(!editMode); setEditForm({ ...myProfile }); setEditPhoto({ dataUrl: myProfile.photoUrl || null }); }} variant={editMode ? "ghost" : "primary"} style={{ padding: "10px 20px" }}>
                {editMode ? "Cancel" : "Edit Profile"}
              </Btn>
            </div>

            <Card>
              {/* Header */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginBottom: 24 }}>
                <div style={{ position: "relative" }}>
                  <Avatar initials={myProfile.avatar || "??"} photoUrl={editMode ? editPhoto.dataUrl : myProfile.photoUrl} size={80} />
                  {editMode && (
                    <>
                      <input ref={editPhotoRef} type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onload = ev => setEditPhoto({ dataUrl: ev.target.result }); r.readAsDataURL(f); } }} style={{ display: "none" }} />
                      <button onClick={() => editPhotoRef.current.click()} style={{ position: "absolute", bottom: 0, right: 0, width: 26, height: 26, borderRadius: "50%", background: "#fff", border: "2px solid #000", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>📷</button>
                    </>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: 24, fontWeight: 800, fontFamily: T.font }}>{myProfile.name}</h3>
                  <p style={{ margin: "4px 0 0", color: T.muted, fontSize: 14 }}>{myProfile.branch} · {getCollegeTheme(myProfile.college).emoji} {myProfile.college}</p>
                  <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                    {myProfile.status === "approved" ? <VerifiedBadge /> : <PendingBadge />}
                    {myProfile.joinedGroups?.length > 0 && (
                      <span style={{ padding: "3px 10px", borderRadius: 999, background: T.accentSoft, color: T.accent, fontSize: 11, fontWeight: 600 }}>🏛️ Community Member</span>
                    )}
                  </div>
                </div>
              </div>

              {editMode ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <Inp value={editForm.name || ""} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} placeholder="Full Name" />
                  <Inp value={editForm.city || ""} onChange={e => setEditForm(f => ({ ...f, city: e.target.value }))} placeholder="City" />
                  <select value={editForm.branch || ""} onChange={e => setEditForm(f => ({ ...f, branch: e.target.value }))}
                    style={{ padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 14, outline: "none", fontFamily: T.fontBody }}>
                    {BRANCHES.map(b => <option key={b} value={b} style={{ background: "#111" }}>{b}</option>)}
                  </select>
                  <select value={editForm.year || "1st"} onChange={e => setEditForm(f => ({ ...f, year: e.target.value }))}
                    style={{ padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 14, outline: "none", fontFamily: T.fontBody }}>
                    {["1st","2nd","3rd","4th","5th (Dual)","PG"].map(y => <option key={y} value={y} style={{ background: "#111" }}>{y} Year</option>)}
                  </select>
                  <textarea placeholder="Bio..." value={editForm.bio || ""} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                    rows={4} style={{ padding: "13px 16px", borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 14, outline: "none", resize: "vertical", fontFamily: T.fontBody, boxSizing: "border-box", width: "100%" }} />
                  <div>
                    <p style={{ margin: "0 0 10px", fontSize: 12, color: T.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Interests</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {INTERESTS.map(i => {
                        const sel = (editForm.interests || []).includes(i);
                        return <Tag key={i} active={sel} onClick={() => setEditForm(f => ({ ...f, interests: sel ? f.interests.filter(x => x !== i) : [...(f.interests || []), i] }))}>{i}</Tag>;
                      })}
                    </div>
                  </div>

                  {/* University-specific customisation */}
                  {myProfile.joinedGroups?.length > 0 && (
                    <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 16, marginTop: 4 }}>
                      <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, fontFamily: T.font }}>🏛️ Campus Profile — {myProfile.college}</p>
                      <Inp value={uniProfileForm.hostelBlock || ""} onChange={e => setUniProfileForm(f => ({ ...f, hostelBlock: e.target.value }))} placeholder="Hostel / Block / Dorm" style={{ marginBottom: 10 }} />
                      <Inp value={uniProfileForm.regNo || ""} onChange={e => setUniProfileForm(f => ({ ...f, regNo: e.target.value }))} placeholder="Reg No / Roll No (optional, kept private)" style={{ marginBottom: 10 }} />
                      <Inp value={uniProfileForm.societies || ""} onChange={e => setUniProfileForm(f => ({ ...f, societies: e.target.value }))} placeholder="Societies / Clubs (e.g. Robotics Club, Literary Society)" style={{ marginBottom: 10 }} />
                      <Inp value={uniProfileForm.lookingFor || ""} onChange={e => setUniProfileForm(f => ({ ...f, lookingFor: e.target.value }))} placeholder="Looking for... (e.g. hackathon team, roommate, study buddy)" />
                    </div>
                  )}

                  <Btn onClick={saveProfile} style={{ padding: 14, marginTop: 4 }}>Save Changes</Btn>
                </div>
              ) : (
                <div>
                  {[["Year", myProfile.year + " Year"], ["City", myProfile.city || "—"], ["Email", myProfile.email], ["Proof", myProfile.proofType?.replace(/_/g, " ") || "—"]].map(([k, v]) => (
                    <div key={k} style={{ padding: "10px 0", borderTop: `1px solid ${T.border}` }}>
                      <span style={{ fontSize: 11, color: T.faint, display: "block", marginBottom: 2, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>{k}</span>
                      <span style={{ fontSize: 14, textTransform: "capitalize" }}>{v}</span>
                    </div>
                  ))}
                  {myProfile.bio && (
                    <div style={{ padding: "12px 0", borderTop: `1px solid ${T.border}` }}>
                      <span style={{ fontSize: 11, color: T.faint, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Bio</span>
                      <span style={{ fontSize: 14, lineHeight: 1.65, color: T.muted }}>{myProfile.bio}</span>
                    </div>
                  )}
                  {(myProfile.interests || []).length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <p style={{ fontSize: 11, color: T.faint, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Interests</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{(myProfile.interests || []).map(i => <Tag key={i}>{i}</Tag>)}</div>
                    </div>
                  )}
                  {/* Campus profile */}
                  {myProfile.joinedGroups?.length > 0 && myProfile.uniProfile && Object.values(myProfile.uniProfile).some(Boolean) && (
                    <div style={{ marginTop: 20, borderTop: `1px solid ${T.border}`, paddingTop: 16 }}>
                      <p style={{ fontSize: 11, color: T.faint, margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Campus Profile — {myProfile.college}</p>
                      {[["Hostel/Block", myProfile.uniProfile.hostelBlock], ["Societies", myProfile.uniProfile.societies], ["Looking For", myProfile.uniProfile.lookingFor]].filter(([, v]) => v).map(([k, v]) => (
                        <div key={k} style={{ padding: "8px 0", borderTop: `1px solid ${T.border}` }}>
                          <span style={{ fontSize: 11, color: T.faint, display: "block", marginBottom: 2, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>{k}</span>
                          <span style={{ fontSize: 14, color: T.muted }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Joined groups */}
                  <div style={{ marginTop: 20 }}>
                    <p style={{ fontSize: 11, color: T.faint, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>My Communities</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {(myProfile.joinedGroups || []).map(gid => {
                        const g = groups.find(gr => gr.id === gid);
                        return g ? <Tag key={gid}>{g.name}</Tag> : null;
                      })}
                      {!myProfile.joinedGroups?.length && <span style={{ fontSize: 13, color: T.faint }}>No communities yet — <button onClick={() => setSelectedTab("groups")} style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontSize: 13, fontFamily: T.fontBody }}>join some!</button></span>}
                    </div>
                  </div>
                  {!myProfile.joinedGroups?.length && (
                    <div style={{ marginTop: 20, padding: 16, borderRadius: 14, background: T.accentSoft, border: `1px solid rgba(124,106,247,0.2)` }}>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>🏛️ Join your university community</div>
                      <div style={{ fontSize: 13, color: T.muted, marginBottom: 12 }}>Unlock full campus profile customisation — hostel block, societies, batch-specific features and more.</div>
                      <Btn onClick={() => setShowUniOnboard(true)} style={{ padding: "9px 18px", fontSize: 13 }}>Join Community</Btn>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function Campusly() {
  initStore();
  const [screen, setScreen] = useState(() => {
    const sess = DB.get("campusly_session");
    return sess ? "app" : "preview";
  });
  const [currentUser, setCurrentUser] = useState(() => DB.get("campusly_session"));
  const [previewSection, setPreviewSection] = useState("landing");
  const [devMode, setDevMode] = useState(true);

  const logout = () => { DB.set("campusly_session", null); setCurrentUser(null); setScreen("preview"); setPreviewSection("landing"); };

  const MOCK_USER = {
    id: "preview_user", name: "You (Preview)", email: "preview@campusly.app", college: "IIT Delhi", branch: "Computer Science (CSE)", year: "2nd", city: "Delhi", bio: "Exploring Campusly. This is a preview mode.", interests: ["AI/ML","Hackathons","Open Source"], avatar: "YP", photoUrl: null, verified: true, status: "approved", joinedGroups: ["g5"], uniProfile: { societies: "Coding Club, Robotics", lookingFor: "Hackathon team" }, connections: [], createdAt: Date.now(),
  };

  // Section navigator logic
  if (devMode && screen !== "app") {
    const appTabs = { "app-discover": "discover", "app-profiles": "profiles", "app-chat": "chat", "app-groups": "groups", "app-myprofile": "my profile" };
    const isAppSection = Object.keys(appTabs).includes(previewSection);

    return (
      <div style={{ fontFamily: T.fontBody }}>
        {previewSection === "landing" && <LandingPage onLogin={() => setPreviewSection("login")} onSignup={() => setPreviewSection("signup")} />}
        {previewSection === "signup" && <SignupFlow onComplete={u => { setCurrentUser(u); setScreen("app"); setDevMode(false); }} onBack={() => setPreviewSection("landing")} />}
        {previewSection === "login" && <LoginPage onLogin={u => { setCurrentUser(u); setScreen("app"); setDevMode(false); }} onSignup={() => setPreviewSection("signup")} onBack={() => setPreviewSection("landing")} />}
        {isAppSection && <MainApp user={MOCK_USER} onLogout={logout} initialTab={appTabs[previewSection]} />}
        <SectionNav current={previewSection} onChange={setPreviewSection} />
      </div>
    );
  }

  if (screen === "app" && currentUser) return (
    <div style={{ fontFamily: T.fontBody }}>
      <MainApp user={currentUser} onLogout={logout} />
      <SectionNav current={"app-" + (currentUser._tab || "discover")} onChange={(s) => {
        const appTabs = { "app-discover": "discover", "app-profiles": "profiles", "app-chat": "chat", "app-groups": "groups", "app-myprofile": "my profile" };
        if (appTabs[s]) setCurrentUser(u => ({ ...u, _tab: appTabs[s] }));
        else { setDevMode(true); setScreen("preview"); setPreviewSection(s); }
      }} />
    </div>
  );

  return (
    <div style={{ fontFamily: T.fontBody }}>
      <LandingPage onLogin={() => setScreen("login")} onSignup={() => setScreen("signup")} />
      <SectionNav current="landing" onChange={(s) => { setDevMode(true); setScreen("preview"); setPreviewSection(s); }} />
    </div>
  );
}
