import { apiFetch } from "./client";

/** view is one of "renewals" | "crosssell" | "stale" — see PROJECT_SPEC.md API surface. */
export function getClients(view) {
  return apiFetch(`/api/clients?view=${view}`);
}
