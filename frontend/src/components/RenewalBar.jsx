import { theme, urgencyColor } from "../theme";

// Scale: 0 days = bar depleted, 90 days (UrgencyCalculator.UpcomingThresholdDays) = full bar.
const SCALE_DAYS = 90;

export default function RenewalBar({ days }) {
  const color = urgencyColor(days);
  const pct = Math.max(0, Math.min(100, (days / SCALE_DAYS) * 100));
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "180px" }}>
      <div style={{ flex: 1, height: "6px", background: theme.colors.border, borderRadius: "3px", overflow: "hidden" }}>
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
          fontFamily: theme.fonts.body,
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
