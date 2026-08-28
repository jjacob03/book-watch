import { theme } from "../theme";

export const rowStyle = { borderBottom: `1px solid ${theme.colors.borderSoft}` };
export const tdStyle = { padding: "16px 14px", fontSize: "13.5px", verticalAlign: "middle" };

export default function Table({ headers, children }) {
  return (
    <div style={{ background: theme.colors.white, border: `1px solid ${theme.colors.border}`, borderRadius: "8px", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: theme.colors.tableHeadBg, borderBottom: `1px solid ${theme.colors.border}` }}>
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
                  color: theme.colors.muted,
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
