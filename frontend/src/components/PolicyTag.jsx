import { policyTagStyles } from "../theme";

export default function PolicyTag({ type }) {
  const c = policyTagStyles[type] || policyTagStyles.Auto;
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
