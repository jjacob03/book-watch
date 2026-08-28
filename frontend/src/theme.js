// Color/type system ported from reference/renewal-tracker-poc.jsx. Centralized here (rather
// than scattered literals) so a future per-tenant theming feature has one place to plug into —
// see PROJECT_SPEC.md "no white-label branding UI yet, but keep it in mind structurally".
export const theme = {
  colors: {
    navy: "#16233D",
    paper: "#F7F5F0",
    amber: "#B7791F",
    teal: "#2A6F6F",
    brick: "#B4463E",
    ink: "#3D4451",
    muted: "#8A8578",
    mutedText: "#6B6558",
    border: "#E4E1D8",
    borderSoft: "#EDEAE0",
    borderStrong: "#D8D4C8",
    tableHeadBg: "#FAF8F3",
    white: "#FFFFFF",
    green: "#2F6F3E",
    greenBg: "#E3EFE0",
    brickBg: "#F7E2E0",
    tanBg: "#EFEBE0",
  },
  fonts: {
    display: "'Fraunces', serif",
    body: "'Inter', sans-serif",
  },
};

export const statusStyles = {
  None: { label: "Not started", color: "#8A8578", bg: "#EEECE5" },
  Contacted: { label: "Contacted", color: "#B7791F", bg: "#F7EBD6" },
  Quoted: { label: "Quoted", color: "#2A6F6F", bg: "#DEEEEC" },
  Renewed: { label: "Renewed", color: "#2F6F3E", bg: "#E3EFE0" },
};

export const policyTagStyles = {
  Auto: { bg: "#EDEBE3", text: "#6B6558" },
  Home: { bg: "#DEEEEC", text: "#2A6F6F" },
  Life: { bg: "#F7EBD6", text: "#B7791F" },
  Business: { bg: "#E6E1F0", text: "#5B4E8C" },
};

export function urgencyColor(days) {
  if (days <= 14) return theme.colors.brick;
  if (days <= 30) return theme.colors.amber;
  return theme.colors.teal;
}

// Status advances None -> Contacted -> Quoted -> Renewed -> None, matching RenewalStatus enum.
export const STATUS_ORDER = ["None", "Contacted", "Quoted", "Renewed"];
export function nextStatus(status) {
  return STATUS_ORDER[(STATUS_ORDER.indexOf(status) + 1) % STATUS_ORDER.length];
}
