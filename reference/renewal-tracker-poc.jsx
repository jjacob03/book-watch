import React, { useState, useMemo } from "react";
import { Upload, TrendingUp, Clock, AlertCircle, CheckCircle2, X, ChevronRight, Shield } from "lucide-react";
import Papa from "papaparse";

// ---------- Mock data (stands in for a real AMS export) ----------
const SAMPLE_CLIENTS = [
  { id: 1, name: "Robert Kaminski", policies: ["Auto"], renewalDate: "2026-09-05", lastContact: "2026-06-10", status: "none" },
  { id: 2, name: "Linda Ferraro", policies: ["Home", "Auto"], renewalDate: "2026-09-12", lastContact: "2026-08-01", status: "none" },
  { id: 3, name: "James & Patricia Voss", policies: ["Home"], renewalDate: "2026-09-02", lastContact: "2026-03-15", status: "none" },
  { id: 4, name: "Marcus Chen", policies: ["Auto", "Auto"], renewalDate: "2026-10-20", lastContact: "2026-07-22", status: "none" },
  { id: 5, name: "Sylvia Torres", policies: ["Life"], renewalDate: "2026-11-30", lastContact: "2026-01-05", status: "none" },
  { id: 6, name: "Daniel & Ruth Blum", policies: ["Home", "Life"], renewalDate: "2026-09-08", lastContact: "2026-08-15", status: "contacted" },
  { id: 7, name: "Angela Fitzgerald", policies: ["Auto"], renewalDate: "2026-09-01", lastContact: "2025-11-02", status: "none" },
  { id: 8, name: "The Nguyen Family", policies: ["Home", "Auto", "Auto"], renewalDate: "2026-12-14", lastContact: "2026-08-20", status: "none" },
  { id: 9, name: "Peter Okafor", policies: ["Business"], renewalDate: "2026-09-18", lastContact: "2026-05-30", status: "none" },
  { id: 10, name: "Marion Whitfield", policies: ["Auto"], renewalDate: "2026-09-25", lastContact: "2026-08-25", status: "quoted" },
  { id: 11, name: "The Delacroix Household", policies: ["Home"], renewalDate: "2026-10-02", lastContact: "2026-02-11", status: "none" },
  { id: 12, name: "Howard Preiss", policies: ["Life", "Auto"], renewalDate: "2026-09-30", lastContact: "2026-08-10", status: "none" },
];

const DAY_MS = 1000 * 60 * 60 * 24;
const TODAY = new Date("2026-08-27");

function daysUntil(dateStr) {
  return Math.round((new Date(dateStr) - TODAY) / DAY_MS);
}
function daysSince(dateStr) {
  return Math.round((TODAY - new Date(dateStr)) / DAY_MS);
}

function crossSellGaps(policies) {
  const gaps = [];
  const has = (t) => policies.includes(t);
  if (has("Auto") && !has("Home")) gaps.push("No home policy on file");
  if (has("Home") && !has("Auto")) gaps.push("No auto policy on file");
  if ((has("Home") || has("Auto")) && !has("Life")) gaps.push("No life policy on file");
  return gaps;
}

function urgencyColor(days) {
  if (days < 0) return "#B4463E";
  if (days <= 14) return "#B4463E";
  if (days <= 30) return "#B7791F";
  return "#2A6F6F";
}

function StatusPill({ status }) {
  const map = {
    none: { label: "Not started", color: "#8A8578", bg: "#EEECE5" },
    contacted: { label: "Contacted", color: "#B7791F", bg: "#F7EBD6" },
    quoted: { label: "Quoted", color: "#2A6F6F", bg: "#DEEEEC" },
    done: { label: "Renewed", color: "#2F6F3E", bg: "#E3EFE0" },
  };
  const s = map[status] || map.none;
  return (
    <span
      style={{
        color: s.color,
        background: s.bg,
        fontFamily: "'Inter', sans-serif",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        padding: "3px 9px",
        borderRadius: "3px",
      }}
    >
      {s.label}
    </span>
  );
}

function RenewalBar({ days }) {
  const color = urgencyColor(days);
  // scale: 0 days = full bar depleted, 90 days = full bar
  const pct = Math.max(0, Math.min(100, (days / 90) * 100));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "180px" }}>
      <div style={{ flex: 1, height: "6px", background: "#E4E1D8", borderRadius: "3px", overflow: "hidden" }}>
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: color,
            borderRadius: "3px",
            transition: "width 0.3s ease",
          }}
        />
      </div>
      <span
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "12px",
          fontWeight: 600,
          color,
          minWidth: "64px",
          textAlign: "right",
        }}
      >
        {days < 0 ? `${Math.abs(days)}d overdue` : `${days} days`}
      </span>
    </div>
  );
}

export default function RenewalTracker() {
  const [clients, setClients] = useState(SAMPLE_CLIENTS);
  const [tab, setTab] = useState("renewals");
  const [uploadNotice, setUploadNotice] = useState(null);

  const enriched = useMemo(
    () =>
      clients.map((c) => ({
        ...c,
        days: daysUntil(c.renewalDate),
        idle: daysSince(c.lastContact),
        gaps: crossSellGaps(c.policies),
      })),
    [clients]
  );

  const renewals = useMemo(
    () => [...enriched].filter((c) => c.days <= 90).sort((a, b) => a.days - b.days),
    [enriched]
  );
  const crossSell = useMemo(() => enriched.filter((c) => c.gaps.length > 0), [enriched]);
  const stale = useMemo(() => [...enriched].filter((c) => c.idle >= 150).sort((a, b) => b.idle - a.idle), [enriched]);

  const stats = {
    dueSoon: enriched.filter((c) => c.days <= 30).length,
    gaps: crossSell.length,
    stale: stale.length,
  };

  function updateStatus(id, status) {
    setClients((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c)));
  }

  function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data.map((r, i) => ({
            id: Date.now() + i,
            name: r.name || r.Name || "Unnamed client",
            policies: (r.policies || r.Policies || "").split(/[,;]/).map((s) => s.trim()).filter(Boolean),
            renewalDate: r.renewalDate || r.RenewalDate || r.renewal_date || "2026-12-31",
            lastContact: r.lastContact || r.LastContact || r.last_contact || "2026-01-01",
            status: "none",
          }));
          if (rows.length) {
            setClients(rows);
            setUploadNotice({ type: "success", text: `Loaded ${rows.length} clients from ${file.name}` });
          } else {
            setUploadNotice({ type: "error", text: "No rows found in that file" });
          }
        } catch (err) {
          setUploadNotice({ type: "error", text: "Couldn't read that file — check the column names" });
        }
      },
      error: () => setUploadNotice({ type: "error", text: "Couldn't parse that file" }),
    });
    e.target.value = "";
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F7F5F0",
        fontFamily: "'Inter', sans-serif",
        color: "#3D4451",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <header
        style={{
          background: "#16233D",
          color: "#F7F5F0",
          padding: "28px 40px 24px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: "1180px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Shield size={22} strokeWidth={1.75} color="#B7791F" />
            <div>
              <div
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: "22px",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                }}
              >
                Book Watch
              </div>
              <div style={{ fontSize: "12px", color: "#9AA6BC", marginTop: "1px" }}>
                Renewal &amp; cross-sell tracker — built for Markin Insurance
              </div>
            </div>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              fontWeight: 500,
              color: "#16233D",
              background: "#F7F5F0",
              padding: "9px 16px",
              borderRadius: "5px",
              cursor: "pointer",
              border: "1px solid transparent",
            }}
          >
            <Upload size={15} strokeWidth={2} />
            Upload client CSV
            <input type="file" accept=".csv" onChange={handleUpload} style={{ display: "none" }} />
          </label>
        </div>
      </header>

      {uploadNotice && (
        <div
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "12px 40px 0",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: uploadNotice.type === "success" ? "#E3EFE0" : "#F7E2E0",
              color: uploadNotice.type === "success" ? "#2F6F3E" : "#B4463E",
              padding: "10px 16px",
              borderRadius: "5px",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            {uploadNotice.text}
            <X size={14} style={{ cursor: "pointer" }} onClick={() => setUploadNotice(null)} />
          </div>
        </div>
      )}

      <main style={{ maxWidth: "1180px", margin: "0 auto", padding: "32px 40px 64px" }}>
        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "36px" }}>
          <StatCard icon={<Clock size={18} strokeWidth={1.75} />} label="Renewals due in 30 days" value={stats.dueSoon} accent="#B7791F" />
          <StatCard icon={<TrendingUp size={18} strokeWidth={1.75} />} label="Cross-sell opportunities" value={stats.gaps} accent="#2A6F6F" />
          <StatCard icon={<AlertCircle size={18} strokeWidth={1.75} />} label="Clients not contacted in 150+ days" value={stats.stale} accent="#B4463E" />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", borderBottom: "1px solid #E4E1D8", marginBottom: "24px" }}>
          {[
            { key: "renewals", label: `Upcoming renewals (${renewals.length})` },
            { key: "crosssell", label: `Cross-sell gaps (${crossSell.length})` },
            { key: "stale", label: `Stale clients (${stale.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                background: "none",
                border: "none",
                borderBottom: tab === t.key ? "2px solid #16233D" : "2px solid transparent",
                padding: "10px 6px",
                marginRight: "20px",
                fontSize: "14px",
                fontWeight: 600,
                color: tab === t.key ? "#16233D" : "#8A8578",
                cursor: "pointer",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Renewals table */}
        {tab === "renewals" && (
          <Table headers={["Client", "Policies", "Time to renewal", "Status", ""]}>
            {renewals.map((c) => (
              <tr key={c.id} style={rowStyle}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: "#16233D" }}>{c.name}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {c.policies.map((p, i) => (
                      <PolicyTag key={i} type={p} />
                    ))}
                  </div>
                </td>
                <td style={tdStyle}>
                  <RenewalBar days={c.days} />
                </td>
                <td style={tdStyle}>
                  <StatusPill status={c.status} />
                </td>
                <td style={{ ...tdStyle, textAlign: "right" }}>
                  <StatusCycler status={c.status} onChange={(s) => updateStatus(c.id, s)} />
                </td>
              </tr>
            ))}
          </Table>
        )}

        {/* Cross-sell table */}
        {tab === "crosssell" && (
          <Table headers={["Client", "Current policies", "Gap identified", ""]}>
            {crossSell.map((c) => (
              <tr key={c.id} style={rowStyle}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: "#16233D" }}>{c.name}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {c.policies.map((p, i) => (
                      <PolicyTag key={i} type={p} />
                    ))}
                  </div>
                </td>
                <td style={tdStyle}>
                  {c.gaps.map((g, i) => (
                    <div key={i} style={{ fontSize: "13px", color: "#2A6F6F", fontWeight: 500, marginBottom: "2px" }}>
                      → {g}
                    </div>
                  ))}
                </td>
                <td style={{ ...tdStyle, textAlign: "right" }}>
                  <StatusCycler status={c.status} onChange={(s) => updateStatus(c.id, s)} />
                </td>
              </tr>
            ))}
          </Table>
        )}

        {/* Stale table */}
        {tab === "stale" && (
          <Table headers={["Client", "Policies", "Last contact", ""]}>
            {stale.map((c) => (
              <tr key={c.id} style={rowStyle}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: "#16233D" }}>{c.name}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {c.policies.map((p, i) => (
                      <PolicyTag key={i} type={p} />
                    ))}
                  </div>
                </td>
                <td style={tdStyle}>
                  <span style={{ fontSize: "13px", color: "#B4463E", fontWeight: 600 }}>{c.idle} days ago</span>
                </td>
                <td style={{ ...tdStyle, textAlign: "right" }}>
                  <StatusCycler status={c.status} onChange={(s) => updateStatus(c.id, s)} />
                </td>
              </tr>
            ))}
          </Table>
        )}

        <div
          style={{
            marginTop: "40px",
            padding: "18px 22px",
            background: "#EFEBE0",
            borderRadius: "6px",
            fontSize: "13px",
            color: "#6B6558",
            lineHeight: 1.6,
          }}
        >
          This is a proof of concept using sample data — it doesn't connect to your AMS or any carrier
          system. Upload a CSV export to see it work with real client data. Expected columns: <code>name</code>,{" "}
          <code>policies</code> (comma-separated), <code>renewalDate</code>, <code>lastContact</code>.
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E4E1D8",
        borderRadius: "8px",
        padding: "20px 22px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "8px",
          background: `${accent}17`,
          color: accent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: "28px", fontWeight: 500, color: "#16233D", lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: "12.5px", color: "#8A8578", marginTop: "4px" }}>{label}</div>
      </div>
    </div>
  );
}

function PolicyTag({ type }) {
  const colors = {
    Auto: { bg: "#EDEBE3", text: "#6B6558" },
    Home: { bg: "#DEEEEC", text: "#2A6F6F" },
    Life: { bg: "#F7EBD6", text: "#B7791F" },
    Business: { bg: "#E6E1F0", text: "#5B4E8C" },
  };
  const c = colors[type] || colors.Auto;
  return (
    <span
      style={{
        fontSize: "11.5px",
        fontWeight: 600,
        color: c.text,
        background: c.bg,
        padding: "3px 8px",
        borderRadius: "3px",
      }}
    >
      {type}
    </span>
  );
}

function StatusCycler({ status, onChange }) {
  const order = ["none", "contacted", "quoted", "done"];
  const next = order[(order.indexOf(status) + 1) % order.length];
  const isDone = status === "done";
  return (
    <button
      onClick={() => onChange(next)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        fontSize: "12px",
        fontWeight: 600,
        color: isDone ? "#2F6F3E" : "#16233D",
        background: "none",
        border: "1px solid #D8D4C8",
        borderRadius: "5px",
        padding: "6px 10px",
        cursor: "pointer",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {isDone ? <CheckCircle2 size={13} /> : <ChevronRight size={13} />}
      {isDone ? "Renewed" : "Advance status"}
    </button>
  );
}

const rowStyle = { borderBottom: "1px solid #EDEAE0" };
const tdStyle = { padding: "16px 14px", fontSize: "13.5px", verticalAlign: "middle" };

function Table({ headers, children }) {
  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E4E1D8", borderRadius: "8px", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#FAF8F3", borderBottom: "1px solid #E4E1D8" }}>
            {headers.map((h, i) => (
              <th
                key={i}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "#8A8578",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
