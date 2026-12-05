export default function JobList({ jobs, selectedJob, onSelect }) {
  if (!jobs.length) {
    return <div className="empty-state">Nenhuma vaga encontrada com esses filtros.</div>;
  }

  return (
    <div className="job-list">
      {jobs.map((job) => (
        <div 
          key={job.id} 
          className={`job-card ${selectedJob?.id === job.id ? 'selected' : ''}`}
          onClick={() => onSelect(job)}
        >
          <div className="job-card-header">
            <h3>{job.title}</h3>
            <span className={`badge ${job.status}`}>{job.status}</span>
          </div>
          <div className="job-card-meta">
            <span className="company">{job.company}</span>
            <span className="dot">•</span>
            <span className="location">{job.location || 'Remoto'}</span>
          </div>
          <div className="job-card-footer">
            <span className="platform">{job.source_platform}</span>
            <span className="date">{new Date(job.posted_at || job.first_seen_at).toLocaleDateString()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}