export default function JobDetail({ job }) {
  // Remove tags HTML da descrição para exibir texto limpo (simples)
  const cleanDescription = job.description 
    ? job.description.replace(/<[^>]*>?/gm, '').substring(0, 1000) + '...' 
    : 'Descrição não disponível para esta fonte.';

  return (
    <div className="detail-content">
      <div className="detail-header">
        <h1>{job.title}</h1>
        <p className="detail-company">{job.company} • {job.location || 'Remoto'}</p>
      </div>

      <div className="detail-actions">
        <a href={job.apply_url || job.source_url} target="_blank" rel="noreferrer" className="btn-primary btn-large">
          Candidatar-se na fonte original ↗
        </a>
      </div>

      <div className="detail-meta-grid">
        <div>
          <label>Plataforma</label>
          <span>{job.source_platform}</span>
        </div>
        <div>
          <label>Status</label>
          <span className={`badge ${job.status}`}>{job.status}</span>
        </div>
        <div>
          <label>Publicado em</label>
          <span>{new Date(job.posted_at || job.first_seen_at).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="detail-description">
        <h3>Sobre a vaga</h3>
        <p>{cleanDescription}</p>
      </div>
    </div>
  );
}