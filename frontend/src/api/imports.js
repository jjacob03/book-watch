import { apiFetch } from "./client";

export function previewImport(file) {
  const form = new FormData();
  form.append("file", file);
  return apiFetch("/api/imports/preview", { method: "POST", body: form, isFormData: true });
}

/** columnMapping: { [sourceColumnName]: targetField } — see ImportTargetField on the backend. */
export function confirmImport(file, columnMapping) {
  const form = new FormData();
  form.append("file", file);
  form.append("mapping", JSON.stringify({ columnMapping }));
  return apiFetch("/api/imports/confirm", { method: "POST", body: form, isFormData: true });
}
