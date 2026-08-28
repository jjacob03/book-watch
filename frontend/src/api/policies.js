import { apiFetch } from "./client";

export function updatePolicyStatus(policyId, status) {
  return apiFetch(`/api/policies/${policyId}/status`, { method: "PATCH", body: { status } });
}
