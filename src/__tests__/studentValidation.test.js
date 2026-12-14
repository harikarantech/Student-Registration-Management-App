import { describe, expect, it } from "vitest";
import { hasErrors, validateStudent } from "../utils/studentValidation.js";

const existing = [
  { id: "a", studentId: "STU-001", fullName: "Asha Rao", email: "asha@example.com", phone: "9876543210", course: "CSE", year: "2" },
  { id: "b", studentId: "STU-002", fullName: "Dev Kumar", email: "dev@example.com", phone: "9876543211", course: "ECE", year: "1" },
];
const valid = { studentId: "STU-003", fullName: "Meera Iyer", email: "meera@example.com", phone: "+91 98765-43212", course: "Civil", year: "3" };

describe("validateStudent", () => {
  it("accepts a valid draft", () => {
    expect(hasErrors(validateStudent(valid, existing))).toBe(false);
  });

  it("requires every field", () => {
    const errors = validateStudent({ studentId: " ", fullName: "", email: "", phone: "", course: "", year: "" }, existing);
    expect(Object.keys(errors).sort()).toEqual(["course", "email", "fullName", "phone", "studentId", "year"]);
  });

  it("rejects bad email and phone formats", () => {
    const errors = validateStudent({ ...valid, email: "not-an-email", phone: "12345" }, existing);
    expect(errors.email).toBeDefined();
    expect(errors.phone).toBeDefined();
  });

  it("rejects duplicate ID and email case-insensitively", () => {
    const errors = validateStudent({ ...valid, studentId: "stu-001", email: "DEV@Example.com" }, existing);
    expect(errors.studentId).toMatch(/already registered/);
    expect(errors.email).toMatch(/already registered/);
  });

  it("lets a student keep their own ID and email while editing", () => {
    const draft = { ...existing[0], fullName: "Asha R. Rao" };
    expect(hasErrors(validateStudent(draft, existing, "a"))).toBe(false);
  });

  it("still blocks editing into another student's ID", () => {
    const errors = validateStudent({ ...existing[0], studentId: "STU-002" }, existing, "a");
    expect(errors.studentId).toBeDefined();
  });
});
