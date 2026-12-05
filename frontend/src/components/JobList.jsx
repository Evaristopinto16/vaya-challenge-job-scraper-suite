export default function JobList({ jobs }) {
  if (!jobs.length) {
    return <div className="empty">Nenhuma vaga encontrada.</div>;
  }

  return (
    <div className="job-list">
      {jobs.map((job) => (
        <article key={job.id} className="job">
          <h2>{job.title}</h2>
          <div className="meta">
            {job.company} · {job.location || '—'}
          </div>
          <div className="badges">
            <span className={`badge ${job.status}`}>{job.status}</span>
            <span className="badge">{job.source_platform}</span>
            {job.remote && <span className="badge">remote</span>}
          </div>
          <a className="apply" href={job.apply_url || job.source_url} target="_blank" rel="noopener">
            Candidatar-se →
          </a>
        </article>
      ))}
    </div>
  );
}