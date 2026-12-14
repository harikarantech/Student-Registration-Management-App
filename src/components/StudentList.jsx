import { useMediaQuery } from "../hooks/useMediaQuery.js";
import StudentCard from "./StudentCard.jsx";
import StudentRow from "./StudentRow.jsx";

function EmptyState({ title, children }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export default function StudentList({
  students,
  hasAnyStudents,
  searchQuery,
  onEdit,
  onDelete,
  onAddClick,
  onLoadSamples,
  onClearSearch,
}) {
  const isWide = useMediaQuery("(min-width: 768px)");

  if (!hasAnyStudents) {
    return (
      <EmptyState title="No students yet">
        <p>Add your first student to start building the directory.</p>
        <div className="empty-actions">
          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            Add student
          </button>
          <button type="button" className="btn btn-secondary" onClick={onLoadSamples}>
            Load sample students
          </button>
        </div>
      </EmptyState>
    );
  }

  if (students.length === 0) {
    return (
      <EmptyState title="No students match your search">
        <p>
          Nothing found for “{searchQuery.trim()}”. Check the spelling, or try a name, ID, email, or course.
        </p>
        <div className="empty-actions">
          <button type="button" className="btn btn-secondary" onClick={onClearSearch}>
            Clear search
          </button>
        </div>
      </EmptyState>
    );
  }

  if (isWide) {
    return (
      <div className="table-wrap">
        <table className="student-table">
          <caption className="sr-only">Registered students</caption>
          <thead>
            <tr>
              <th scope="col">Student ID</th>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Course</th>
              <th scope="col">Year</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <StudentRow key={student.id} student={student} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <ul className="card-list" aria-label="Registered students">
      {students.map((student) => (
        <StudentCard key={student.id} student={student} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
