// Stable internal record id. Uses crypto.randomUUID when available.
export function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `stu_${crypto.randomUUID()}`;
  }
  return `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
