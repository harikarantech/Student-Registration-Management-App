import { YEARS } from "../data/studentOptions.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?\d{10,15}$/;

/** Trim every string field so we validate and store clean values. */
export function normalizeDraft(draft) {
  const clean = {};
  for (const [key, value] of Object.entries(draft)) {
    clean[key] = typeof value === "string" ? value.trim() : value;
  }
  return clean;
}

function stripPhoneSeparators(value) {
  return value.replace(/[\s\-().]/g, "");
}

function sameText(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Validate a draft against the rules and the existing records.
 * `editingId` is the internal id of the record being edited, which is excluded
 * from duplicate checks so a student can keep their own ID and email.
 * Returns an object of { fieldName: message }. Empty object means valid.
 */
export function validateStudent(draft, students, editingId = null) {
  const d = normalizeDraft(draft);
  const others = students.filter((s) => s.id !== editingId);
  const errors = {};

  if (!d.studentId) {
    errors.studentId = "Enter a student ID.";
  } else if (d.studentId.length > 20) {
    errors.studentId = "Student ID must be 20 characters or fewer.";
  } else if (others.some((s) => sameText(s.studentId, d.studentId))) {
    errors.studentId = "This ID is already registered.";
  }

  if (!d.fullName) {
    errors.fullName = "Enter the student name.";
  } else if (d.fullName.length < 2) {
    errors.fullName = "Name must be at least 2 characters.";
  } else if (d.fullName.length > 80) {
    errors.fullName = "Name must be 80 characters or fewer.";
  }

  if (!d.email) {
    errors.email = "Enter an email address.";
  } else if (!EMAIL_PATTERN.test(d.email)) {
    errors.email = "Enter a valid email, like name@example.com.";
  } else if (others.some((s) => sameText(s.email, d.email))) {
    errors.email = "This email is already registered.";
  }

  if (!d.phone) {
    errors.phone = "Enter a phone number.";
  } else if (!PHONE_PATTERN.test(stripPhoneSeparators(d.phone))) {
    errors.phone = "Enter a valid phone number with 10 to 15 digits.";
  }

  if (!d.course) {
    errors.course = "Choose or enter a course.";
  } else if (d.course.length > 60) {
    errors.course = "Course must be 60 characters or fewer.";
  }

  if (!d.year) {
    errors.year = "Select the current study year.";
  } else if (!YEARS.includes(d.year)) {
    errors.year = "Select a year from the list.";
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
