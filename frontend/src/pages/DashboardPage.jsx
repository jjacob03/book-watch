import { useCallback, useEffect, useMemo, useState } from "react";
import { Upload, TrendingUp, Clock, AlertCircle, X, Shield, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getClients } from "../api/clients";
import { updatePolicyStatus } from "../api/policies";
import { theme } from "../theme";
import StatCard from "../components/StatCard";
import Table, { rowStyle, tdStyle } from "../components/Table";
import PolicyTag from "../components/PolicyTag";
import RenewalBar from "../components/RenewalBar";
import StatusPill from "../components/StatusPill";
import StatusCycler from "../components/StatusCycler";
import ImportModal from "../components/ImportModal";

const DUE_SOON_DAYS = 30;

export default function DashboardPage() {
  const { session, logout } = useAuth();
  const [tab, setTab] = useState("renewals");
  const [renewals, setRenewals] = useState([]);
  const [crossSell, setCrossSell] = useState([]);
  const [stale, setStale] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [updatingPolicyId, setUpdatingPolicyId] = useState(null);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [renewalsData, crossSellData, staleData] = await Promise.all([
        getClients("renewals"),
        getClients("crosssell"),
        getClients("stale"),
      ]);
      setRenewals(renewalsData);
      setCrossSell(crossSellData);
      setStale(staleData);
    } catch (err) {
      setError(err.message || "Couldn't load client data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const stats = useMemo(
    () => ({
      dueSoon: renewals.filter((r) => r.daysUntilRenewal <= DUE_SOON_DAYS).length,
      gaps: crossSell.length,
      stale: stale.length,
    }),
    [renewals, crossSell, stale]
  );

  async function handleStatusChange(policyId, status) {
    setUpdatingPolicyId(policyId);
    try {
      await updatePolicyStatus(policyId, status);
      await refreshAll();
    } catch (err) {
      setNotice({ type: "error", text: err.message || "Couldn't update status" });
    } finally {
      setUpdatingPolicyId(null);
    }
  }

  function handleImported(summary) {
    setShowImport(false);
    setNotice({
      type: "success",
      text: `Imported ${summary.clientsImported} clients, ${summary.policiesImported} policies` +
        (summary.warnings.length ? ` (${summary.warnings.length} warnings)` : ""),
    });
    refreshAll();
  }

  return (
    <div style={{ minHeight: "100vh", background: theme.colors.paper, fontFamily: theme.fonts.body, color: theme.colors.ink }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <header style={{ background: theme.colors.navy, color: theme.colors.paper, padding: "28px 40px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", maxWidth: "1180px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Shield size={22} strokeWidth={1.75} color={theme.colors.amber} />
            <div>
              <div style={{ fontFamily: theme.fonts.display, fontSize: "22px", fontWeight: 500, letterSpacing: "-0.01em" }}>
                Book Watch
              </div>
              <div style={{ fontSize: "12px", color: "#9AA6BC", marginTop: "1px" }}>
                Renewal &amp; cross-sell tracker — {session?.tenantName}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button onClick={() => setShowImport(true)} style={uploadButtonStyle}>
              <Upload size={15} strokeWidth={2} />
              Upload client CSV
            </button>
            <button onClick={logout} style={logoutButtonStyle} title="Log out">
              <LogOut size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      {notice && (
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "12px 40px 0" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: notice.type === "success" ? theme.colors.greenBg : theme.colors.brickBg,
              color: notice.type === "success" ? theme.colors.green : theme.colors.brick,
              padding: "10px 16px",
              borderRadius: "5px",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            {notice.text}
            <X size={14} style={{ cursor: "pointer" }} onClick={() => setNotice(null)} />
          </div>
        </div>
      )}

      {error && (
        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "12px 40px 0" }}>
          <div style={{ background: theme.colors.brickBg, color: theme.colors.brick, padding: "10px 16px", borderRadius: "5px", fontSize: "13px" }}>
            {error}
          </div>
        </div>
      )}

      <main style={{ maxWidth: "1180px", margin: "0 auto", padding: "32px 40px 64px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "36px" }}>
          <StatCard icon={<Clock size={18} strokeWidth={1.75} />} label="Renewals due in 30 days" value={stats.dueSoon} accent={theme.colors.amber} />
          <StatCard icon={<TrendingUp size={18} strokeWidth={1.75} />} label="Cross-sell opportunities" value={stats.gaps} accent={theme.colors.teal} />
          <StatCard icon={<AlertCircle size={18} strokeWidth={1.75} />} label="Clients not contacted in 150+ days" value={stats.stale} accent={theme.colors.brick} />
        </div>

        <div style={{ display: "flex", gap: "4px", borderBottom: `1px solid ${theme.colors.border}`, marginBottom: "24px" }}>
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
                borderBottom: tab === t.key ? `2px solid ${theme.colors.navy}` : "2px solid transparent",
                padding: "10px 6px",
                marginRight: "20px",
                fontSize: "14px",
                fontWeight: 600,
                color: tab === t.key ? theme.colors.navy : theme.colors.muted,
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <div style={{ color: theme.colors.mutedText, fontSize: "13px" }}>Loading…</div>}

        {!loading && tab === "renewals" && (
          <Table headers={["Client", "Policies", "Time to renewal", "Status", ""]}>
            {renewals.map((r) => (
              <tr key={r.policyId} style={rowStyle}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: theme.colors.navy }}>{r.clientName}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {r.allClientPolicyTypes.map((p, i) => (
                      <PolicyTag key={i} type={p} />
                    ))}
                  </div>
                </td>
                <td style={tdStyle}>
                  <RenewalBar days={r.daysUntilRenewal} />
                </td>
                <td style={tdStyle}>
                  <StatusPill status={r.status} />
                </td>
                <td style={{ ...tdStyle, textAlign: "right" }}>
                  <StatusCycler
                    status={r.status}
                    disabled={updatingPolicyId === r.policyId}
                    onChange={(s) => handleStatusChange(r.policyId, s)}
                  />
                </td>
              </tr>
            ))}
          </Table>
        )}

        {!loading && tab === "crosssell" && (
          <Table headers={["Client", "Current policies", "Gap identified"]}>
            {crossSell.map((c) => (
              <tr key={c.clientId} style={rowStyle}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: theme.colors.navy }}>{c.clientName}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {c.policyTypes.map((p, i) => (
                      <PolicyTag key={i} type={p} />
                    ))}
                  </div>
                </td>
                <td style={tdStyle}>
                  {c.gaps.map((g, i) => (
                    <div key={i} style={{ fontSize: "13px", color: theme.colors.teal, fontWeight: 500, marginBottom: "2px" }}>
                      → {g}
                    </div>
                  ))}
                </td>
              </tr>
            ))}
          </Table>
        )}

        {!loading && tab === "stale" && (
          <Table headers={["Client", "Policies", "Last contact"]}>
            {stale.map((c) => (
              <tr key={c.clientId} style={rowStyle}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: theme.colors.navy }}>{c.clientName}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {c.policyTypes.map((p, i) => (
                      <PolicyTag key={i} type={p} />
                    ))}
                  </div>
                </td>
                <td style={tdStyle}>
                  <span style={{ fontSize: "13px", color: theme.colors.brick, fontWeight: 600 }}>{c.daysSinceContact} days ago</span>
                </td>
              </tr>
            ))}
          </Table>
        )}

        <div style={{ marginTop: "40px", padding: "18px 22px", background: theme.colors.tanBg, borderRadius: "6px", fontSize: "13px", color: theme.colors.mutedText, lineHeight: 1.6 }}>
          This is a read-only overlay — it never writes back to your AMS or any carrier system. Upload a CSV export to
          refresh your book of business; column mapping is remembered for next time.
        </div>
      </main>

      {showImport && <ImportModal onClose={() => setShowImport(false)} onImported={handleImported} />}
    </div>
  );
}

const uploadButtonStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "13px",
  fontWeight: 500,
  color: theme.colors.navy,
  background: theme.colors.paper,
  padding: "9px 16px",
  borderRadius: "5px",
  cursor: "pointer",
  border: "1px solid transparent",
};

const logoutButtonStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "34px",
  height: "34px",
  color: theme.colors.paper,
  background: "rgba(247, 245, 240, 0.1)",
  borderRadius: "5px",
  cursor: "pointer",
  border: "1px solid rgba(247, 245, 240, 0.2)",
};
