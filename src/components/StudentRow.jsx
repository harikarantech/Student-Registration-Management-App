// Table row layout used on wider screens.
export default function StudentRow({ student, onEdit, onDelete }) {
  return (
    <tr>
      <td>{student.studentId}</td>
      <th scope="row" className="cell-name">{student.fullName}</th>
      <td className="break">{student.email}</td>
      <td>{student.course}</td>
      <td>{student.year}</td>
      <td>
        <div className="cell-actions">
        <button type="button" className="btn btn-secondary btn-small" onClick={() => onEdit(student)} aria-label={`Edit ${student.fullName}`}>
          Edit
        </button>
        <button type="button" className="btn btn-danger-outline btn-small" onClick={() => onDelete(student.id)} aria-label={`Delete ${student.fullName}`}>
          Delete
        </button>
        </div>
      </td>
    </tr>
  );
}
