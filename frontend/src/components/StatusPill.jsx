import { statusStyles, theme } from "../theme";

export default function StatusPill({ status }) {
  const s = statusStyles[status] || statusStyles.None;
  return (
    <span
      style={{
        color: s.color,
        background: s.bg,
        fontFamily: theme.fonts.body,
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
