import { useCallback, useEffect, useMemo, useState } from "react";
import AppHeader from "./components/AppHeader.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import Modal from "./components/Modal.jsx";
import SearchBar from "./components/SearchBar.jsx";
import StudentForm from "./components/StudentForm.jsx";
import StudentList from "./components/StudentList.jsx";
import SummaryCards from "./components/SummaryCards.jsx";
import Toast from "./components/Toast.jsx";
import { SAMPLE_STUDENTS } from "./data/sampleStudents.js";
import { createId } from "./utils/id.js";
import { loadStudents, saveStudents } from "./utils/studentStorage.js";

const SORTERS = {
  newest: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  name: (a, b) => a.fullName.localeCompare(b.fullName, undefined, { sensitivity: "base" }),
  studentId: (a, b) => a.studentId.localeCompare(b.studentId, undefined, { numeric: true, sensitivity: "base" }),
};

export default function App() {
  // Single source of truth for records, plus the UI state that depends on them.
  const [students, setStudents] = useState(loadStudents);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null); // null = create mode
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [toast, setToast] = useState(null);
  const [storageFailed, setStorageFailed] = useState(false);

  // Persist whenever the list changes.
  useEffect(() => {
    try {
      saveStudents(students);
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [students]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: `${Date.now()}-${Math.random()}`, message, type });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  // Derived data: never stored separately.
  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = query
      ? students.filter((s) =>
          [s.fullName, s.studentId, s.email, s.course].some((value) =>
            String(value ?? "").toLowerCase().includes(query)
          )
        )
      : students;
    return [...matches].sort(SORTERS[sortBy]);
  }, [students, searchQuery, sortBy]);

  const editingStudent = editingStudentId
    ? students.find((s) => s.id === editingStudentId) ?? null
    : null;
  const pendingDeleteStudent = pendingDeleteId
    ? students.find((s) => s.id === pendingDeleteId) ?? null
    : null;

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingStudentId(null);
  };

  const openCreate = () => {
    setEditingStudentId(null);
    setIsFormOpen(true);
  };

  const openEdit = (student) => {
    if (!students.some((s) => s.id === student.id)) {
      showToast("That student no longer exists, so it can't be edited.", "error");
      return;
    }
    setEditingStudentId(student.id);
    setIsFormOpen(true);
  };

  const handleSave = (draft) => {
    const now = new Date().toISOString();

    if (editingStudentId) {
      if (!students.some((s) => s.id === editingStudentId)) {
        closeForm();
        showToast("That student no longer exists, so nothing was saved.", "error");
        return;
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === editingStudentId ? { ...s, ...draft, updatedAt: now } : s))
      );
      showToast(`Updated ${draft.fullName}.`);
    } else {
      setStudents((prev) => [...prev, { id: createId(), ...draft, createdAt: now, updatedAt: now }]);
      showToast(`Registered ${draft.fullName}.`);
    }
    closeForm();
  };

  const requestDelete = (studentId) => {
    if (!students.some((s) => s.id === studentId)) {
      showToast("That student was already removed.", "error");
      return;
    }
    setPendingDeleteId(studentId);
  };

  const confirmDelete = () => {
    if (!pendingDeleteStudent) {
      setPendingDeleteId(null);
      return;
    }
    const { id, fullName } = pendingDeleteStudent;
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (editingStudentId === id) closeForm();
    setPendingDeleteId(null);
    showToast(`Deleted ${fullName}.`);
  };

  const loadSamples = () => {
    const now = new Date().toISOString();
    setStudents((prev) => {
      const taken = new Set(prev.map((s) => s.studentId.toLowerCase()));
      const fresh = SAMPLE_STUDENTS.filter((s) => !taken.has(s.studentId.toLowerCase())).map((s) => ({
        id: createId(),
        ...s,
        createdAt: now,
        updatedAt: now,
      }));
      return [...prev, ...fresh];
    });
    showToast("Added 6 fictional sample students.");
  };

  // If the record being edited vanishes, close the stale form.
  const formIsStale = isFormOpen && editingStudentId && !editingStudent;

  return (
    <div className="app">
      <AppHeader onAddClick={openCreate} />

      <main className="container main">
        {storageFailed && (
          <div className="banner" role="alert">
            <strong>Changes may not be saved.</strong> This browser blocked or filled its local storage, so
            your records could be lost when you refresh.
          </div>
        )}

        <SummaryCards totalCount={students.length} visibleCount={filteredStudents.length} />

        <section className="panel" aria-label="Student directory">
          <div className="toolbar">
            <SearchBar value={searchQuery} onChange={setSearchQuery} onClear={() => setSearchQuery("")} />
            <div className="sort">
              <label htmlFor="student-sort">Sort by</label>
              <select id="student-sort" className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="name">Name (A to Z)</option>
                <option value="studentId">Student ID</option>
              </select>
            </div>
          </div>

          <StudentList
            students={filteredStudents}
            hasAnyStudents={students.length > 0}
            searchQuery={searchQuery}
            onEdit={openEdit}
            onDelete={requestDelete}
            onAddClick={openCreate}
            onLoadSamples={loadSamples}
            onClearSearch={() => setSearchQuery("")}
          />
        </section>
      </main>

      <footer className="container footer">
        <p>
          Demo only: records are stored in this browser with localStorage. They are not shared across devices
          and are not a real database. Use fictional data.
        </p>
      </footer>

      {isFormOpen && !formIsStale && (
        <Modal title={editingStudent ? "Edit student" : "Add student"} onClose={closeForm}>
          <StudentForm
            key={editingStudentId ?? "new"}
            initialStudent={editingStudent}
            existingStudents={students}
            isEditing={Boolean(editingStudent)}
            onSave={handleSave}
            onCancel={closeForm}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteStudent)}
        title="Delete this student?"
        message={
          pendingDeleteStudent
            ? `${pendingDeleteStudent.fullName} (${pendingDeleteStudent.studentId}) will be removed permanently. This can't be undone.`
            : ""
        }
        confirmLabel="Delete student"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />

      {toast && <Toast key={toast.id} message={toast.message} type={toast.type} onClose={dismissToast} />}
    </div>
  );
}
