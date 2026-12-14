import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App.jsx";
import { STORAGE_KEY } from "../utils/studentStorage.js";

beforeEach(() => localStorage.clear());

async function addStudent(user, v) {
  await user.click(screen.getAllByRole("button", { name: "Add student" })[0]);
  const dialog = screen.getByRole("dialog");
  await user.type(within(dialog).getByLabelText("Student ID"), v.studentId);
  await user.type(within(dialog).getByLabelText("Full name"), v.fullName);
  await user.type(within(dialog).getByLabelText("Email"), v.email);
  await user.type(within(dialog).getByLabelText("Phone"), v.phone);
  await user.type(within(dialog).getByLabelText("Course or program"), v.course);
  await user.selectOptions(within(dialog).getByLabelText("Year of study"), v.year);
  await user.click(within(dialog).getByRole("button", { name: "Save student" }));
}

const asha = { studentId: "STU-1", fullName: "Asha Rao", email: "asha@example.com", phone: "9876543210", course: "Computer Science", year: "2" };
const dev = { studentId: "STU-2", fullName: "Dev Kumar", email: "dev@example.com", phone: "9876543211", course: "Electronics", year: "1" };

describe("Student Manager app", () => {
  it("shows the empty state first", () => {
    render(<App />);
    expect(screen.getByText("No students yet")).toBeInTheDocument();
  });

  it("blocks an empty submit with field errors", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole("button", { name: "Add student" })[0]);
    await user.click(screen.getByRole("button", { name: "Save student" }));
    expect(screen.getByText("Enter a student ID.")).toBeInTheDocument();
    expect(screen.getByLabelText("Student ID")).toHaveAttribute("aria-invalid", "true");
  });

  it("registers, persists, rejects duplicates, searches, edits, and deletes", async () => {
    const user = userEvent.setup();
    render(<App />);

    await addStudent(user, asha);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1);

    // duplicate ID + email rejected, dialog stays open
    await addStudent(user, { ...asha, fullName: "Someone Else" });
    expect(screen.getByText("This ID is already registered.")).toBeInTheDocument();
    expect(screen.getByText("This email is already registered.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await addStudent(user, dev);
    expect(screen.getByText("Dev Kumar")).toBeInTheDocument();

    // search by course, then no-match state
    await user.type(screen.getByLabelText("Search students"), "electro");
    expect(screen.queryByText("Asha Rao")).not.toBeInTheDocument();
    expect(screen.getByText("Dev Kumar")).toBeInTheDocument();
    await user.clear(screen.getByLabelText("Search students"));
    await user.type(screen.getByLabelText("Search students"), "zzz");
    expect(screen.getByText("No students match your search")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear search" }));

    // edit updates the same record
    await user.click(screen.getByRole("button", { name: "Edit Asha Rao" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Full name")).toHaveValue("Asha Rao");
    await user.clear(within(dialog).getByLabelText("Full name"));
    await user.type(within(dialog).getByLabelText("Full name"), "Asha R. Rao");
    await user.click(within(dialog).getByRole("button", { name: "Save changes" }));
    expect(screen.getByText("Asha R. Rao")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(2);

    // cancelled delete keeps record; confirmed delete removes only that record
    await user.click(screen.getByRole("button", { name: "Delete Dev Kumar" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Dev Kumar")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete Dev Kumar" }));
    await user.click(screen.getByRole("button", { name: "Delete student" }));
    expect(screen.queryByText("Dev Kumar")).not.toBeInTheDocument();
    expect(screen.getByText("Asha R. Rao")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1);
  });

  it("restores records after a refresh (remount)", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await addStudent(user, asha);
    unmount();
    render(<App />);
    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
  });

  it("survives corrupted storage", () => {
    localStorage.setItem(STORAGE_KEY, "%%%");
    render(<App />);
    expect(screen.getByText("No students yet")).toBeInTheDocument();
  });
});
