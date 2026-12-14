export default function AppHeader({ onAddClick }) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div>
          <h1>Student Manager</h1>
          <p className="subtitle">Register, find, and update student records.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          Add student
        </button>
      </div>
    </header>
  );
}
