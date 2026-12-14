// All browser storage code lives here. Components never touch localStorage directly.
export const STORAGE_KEY = "student-manager.students.v1";

function isStudentRecord(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.studentId === "string" &&
    typeof value.fullName === "string" &&
    typeof value.email === "string"
  );
}

/** Read saved students. Any problem (no data, bad JSON, blocked storage) yields []. */
export function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isStudentRecord) : [];
  } catch {
    return [];
  }
}

/** Write students. Throws if storage is unavailable or full; the caller shows a warning. */
export function saveStudents(students) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}
