export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export interface ReservationRequest {
  sku: string;
}

export function parseReservationRequest(body: unknown): Parsed<ReservationRequest> {
  if (!isRecord(body)) return { ok: false, error: "body must be a JSON object" };
  const { sku } = body;
  if (typeof sku !== "string" || sku.trim().length === 0) {
    return { ok: false, error: "sku must be a non-empty string" };
  }
  return { ok: true, value: { sku } };
}
