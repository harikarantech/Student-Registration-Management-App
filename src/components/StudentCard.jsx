// Compact card layout used on narrow screens.
export default function StudentCard({ student, onEdit, onDelete }) {
  return (
    <li className="student-card">
      <div className="card-head">
        <h3>{student.fullName}</h3>
        <span className="chip">Year {student.year}</span>
      </div>
      <dl className="card-details">
        <div>
          <dt>Student ID</dt>
          <dd>{student.studentId}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd className="break">{student.email}</dd>
        </div>
        <div>
          <dt>Course</dt>
          <dd>{student.course}</dd>
        </div>
      </dl>
      <div className="card-actions">
        <button type="button" className="btn btn-secondary" onClick={() => onEdit(student)} aria-label={`Edit ${student.fullName}`}>
          Edit
        </button>
        <button type="button" className="btn btn-danger-outline" onClick={() => onDelete(student.id)} aria-label={`Delete ${student.fullName}`}>
          Delete
        </button>
      </div>
    </li>
  );
}
