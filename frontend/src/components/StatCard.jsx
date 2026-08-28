import { theme } from "../theme";

export default function StatCard({ icon, label, value, accent }) {
  return (
    <div
      style={{
        background: theme.colors.white,
        border: `1px solid ${theme.colors.border}`,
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
        <div style={{ fontFamily: theme.fonts.display, fontSize: "28px", fontWeight: 500, color: theme.colors.navy, lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: "12.5px", color: theme.colors.muted, marginTop: "4px" }}>{label}</div>
      </div>
    </div>
  );
}
