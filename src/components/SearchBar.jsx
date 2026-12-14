export default function SearchBar({ value, onChange, onClear }) {
  return (
    <div className="search">
      <label htmlFor="student-search" className="sr-only">
        Search students
      </label>
      <input
        id="student-search"
        type="search"
        className="input"
        placeholder="Search by name, ID, email, or course"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
      {value && (
        <button type="button" className="btn btn-secondary" onClick={onClear}>
          Clear
        </button>
      )}
    </div>
  );
}
