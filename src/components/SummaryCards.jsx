export default function SummaryCards({ totalCount, visibleCount }) {
  return (
    <section className="summary" aria-label="Student counts">
      <div className="summary-card">
        <span className="summary-value">{totalCount}</span>
        <span className="summary-label">Total students</span>
      </div>
      <div className="summary-card">
        <span className="summary-value">{visibleCount}</span>
        <span className="summary-label">Showing now</span>
      </div>
    </section>
  );
}
