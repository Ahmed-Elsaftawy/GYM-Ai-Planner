export function ProgressPage() {
  return <>
    <h1 className="page-title">Progress</h1>
    <p className="page-subtitle">Your training profile and current plan are available from the connected backend.</p>
    <section className="card card-pad"><div className="card-heading">Progress tracking</div><div className="empty-chart">The backend does not currently provide workout completion, weight history, or progress metrics.<br />Your plan sessions remain available under Workouts.</div></section>
  </>;
}
