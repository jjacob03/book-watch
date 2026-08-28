import { ChevronRight, CheckCircle2 } from "lucide-react";
import { nextStatus, theme } from "../theme";

export default function StatusCycler({ status, onChange, disabled }) {
  const next = nextStatus(status);
  const isDone = status === "Renewed";
  return (
    <button
      onClick={() => onChange(next)}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        fontSize: "12px",
        fontWeight: 600,
        color: isDone ? theme.colors.green : theme.colors.navy,
        background: "none",
        border: `1px solid ${theme.colors.borderStrong}`,
        borderRadius: "5px",
        padding: "6px 10px",
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.6 : 1,
        fontFamily: theme.fonts.body,
      }}
    >
      {isDone ? <CheckCircle2 size={13} /> : <ChevronRight size={13} />}
      {isDone ? "Renewed" : "Advance status"}
    </button>
  );
}
