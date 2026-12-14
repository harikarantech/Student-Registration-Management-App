import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY, loadStudents, saveStudents } from "../utils/studentStorage.js";

beforeEach(() => localStorage.clear());

describe("studentStorage", () => {
  it("returns [] when nothing is saved", () => {
    expect(loadStudents()).toEqual([]);
  });

  it("round-trips records", () => {
    const list = [{ id: "x", studentId: "S1", fullName: "A B", email: "a@b.co" }];
    saveStudents(list);
    expect(loadStudents()).toEqual(list);
  });

  it("recovers from corrupted JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    expect(loadStudents()).toEqual([]);
  });

  it("ignores data that is not an array of records", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ hello: "world" }));
    expect(loadStudents()).toEqual([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([1, null, { id: "ok", studentId: "S", fullName: "N", email: "e@e.co" }]));
    expect(loadStudents()).toHaveLength(1);
  });
});
