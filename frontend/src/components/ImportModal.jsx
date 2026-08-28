import { useState } from "react";
import { X } from "lucide-react";
import { theme } from "../theme";
import { previewImport, confirmImport } from "../api/imports";

const FIELD_LABELS = {
  ClientName: "Client name",
  PolicyTypes: "Policy types",
  RenewalDate: "Renewal date",
  LastContactDate: "Last contact date",
};

export default function ImportModal({ onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [mapping, setMapping] = useState({}); // targetField -> sourceColumn
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setError(null);
    setBusy(true);
    try {
      const result = await previewImport(selected);
      setPreview(result);
      setMapping(guessMapping(result.columns, result.targetFields));
    } catch (err) {
      setError(err.message || "Couldn't read that file");
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirm() {
    const missing = preview.targetFields.filter((f) => !mapping[f]);
    if (missing.length > 0) {
      setError(`Map a column for: ${missing.map((f) => FIELD_LABELS[f] || f).join(", ")}`);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const columnMapping = Object.fromEntries(Object.entries(mapping).map(([target, source]) => [source, target]));
      const summary = await confirmImport(file, columnMapping);
      onImported(summary);
    } catch (err) {
      setError(err.message || "Import failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
          <div style={{ fontFamily: theme.fonts.display, fontSize: "20px", color: theme.colors.navy }}>Upload client CSV</div>
          <X size={18} style={{ cursor: "pointer", color: theme.colors.muted }} onClick={onClose} />
        </div>

        {!preview && (
          <label style={dropZoneStyle}>
            {busy ? "Reading file…" : "Choose a CSV file"}
            <input type="file" accept=".csv" onChange={handleFileChange} style={{ display: "none" }} disabled={busy} />
          </label>
        )}

        {preview && (
          <>
            <p style={{ fontSize: "13px", color: theme.colors.mutedText, marginBottom: "16px" }}>
              Map each column from <strong>{file.name}</strong> to a field. This mapping is saved for next time.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "18px" }}>
              {preview.targetFields.map((target) => (
                <div key={target} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <label style={{ width: "160px", fontSize: "13px", fontWeight: 600, color: theme.colors.navy }}>
                    {FIELD_LABELS[target] || target}
                  </label>
                  <select
                    value={mapping[target] || ""}
                    onChange={(e) => setMapping((m) => ({ ...m, [target]: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="">— select a column —</option>
                    {preview.columns.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </>
        )}

        {error && <div style={errorStyle}>{error}</div>}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
          <button onClick={onClose} style={secondaryButtonStyle}>
            Cancel
          </button>
          {preview && (
            <button onClick={handleConfirm} disabled={busy} style={primaryButtonStyle}>
              {busy ? "Importing…" : "Import"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function guessMapping(columns, targetFields) {
  const guesses = {
    ClientName: ["name", "clientname", "client_name", "insured", "insuredname"],
    PolicyTypes: ["policies", "policytypes", "policy_types", "policytype"],
    RenewalDate: ["renewaldate", "renewal_date"],
    LastContactDate: ["lastcontact", "last_contact", "lastcontactdate", "last_contact_date"],
  };
  const mapping = {};
  for (const target of targetFields) {
    const match = columns.find((c) => guesses[target]?.includes(c.toLowerCase().replace(/\s+/g, "")));
    if (match) mapping[target] = match;
  }
  return mapping;
}

const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(22, 35, 61, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 100,
};

const modalStyle = {
  background: theme.colors.paper,
  borderRadius: "10px",
  padding: "26px 28px",
  width: "480px",
  maxWidth: "90vw",
  maxHeight: "85vh",
  overflowY: "auto",
  boxShadow: "0 12px 40px rgba(22, 35, 61, 0.25)",
  fontFamily: theme.fonts.body,
};

const dropZoneStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "120px",
  border: `2px dashed ${theme.colors.borderStrong}`,
  borderRadius: "8px",
  color: theme.colors.mutedText,
  fontSize: "14px",
  cursor: "pointer",
};

const selectStyle = {
  flex: 1,
  padding: "8px 10px",
  fontSize: "13px",
  borderRadius: "5px",
  border: `1px solid ${theme.colors.borderStrong}`,
  fontFamily: theme.fonts.body,
  background: theme.colors.white,
  color: theme.colors.ink,
};

const errorStyle = {
  background: theme.colors.brickBg,
  color: theme.colors.brick,
  padding: "10px 14px",
  borderRadius: "5px",
  fontSize: "13px",
  fontWeight: 500,
  marginBottom: "8px",
};

const primaryButtonStyle = {
  background: theme.colors.navy,
  color: theme.colors.paper,
  border: "none",
  borderRadius: "5px",
  padding: "9px 18px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: theme.fonts.body,
};

const secondaryButtonStyle = {
  background: "none",
  color: theme.colors.mutedText,
  border: `1px solid ${theme.colors.borderStrong}`,
  borderRadius: "5px",
  padding: "9px 18px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: theme.fonts.body,
};
