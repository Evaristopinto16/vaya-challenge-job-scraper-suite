import { useState, useEffect } from 'react';
import JobList from '../components/JobList.jsx';
import JobDetail from '../components/JobDetail.jsx';
import Pagination from '../components/Pagination.jsx';

export default function SearchPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 20;

  // Função para lidar com filtros rápidos (pills)
  const handleQuickFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ ...filters, page, limit });
    fetch(`/jobs?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setJobs(data.data);
        setPagination(data.pagination);
        if (data.data.length > 0) setSelectedJob(data.data[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters, page]);

  return (
    <div className="search-layout">
      {/* SIDEBAR */}
      <div className="search-sidebar">
        <div className="sidebar-filters">
          <input 
            type="text" 
            placeholder="Palavra-chave..." 
            onChange={(e) => handleQuickFilter('q', e.target.value)}
          />
          <div className="filter-pills">
            <button onClick={() => handleQuickFilter('remote', 'true')}>🌎 Remote</button>
            <button onClick={() => handleQuickFilter('status', 'open')}>🔥 Abertas</button>
          </div>
        </div>

        <div className="list-header">
          <span>{pagination ? `${pagination.total} vagas` : '...'}</span>
        </div>

        {loading ? (
          <div className="skeleton-list">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton-item" />)}
          </div>
        ) : (
          <>
            <JobList jobs={jobs} selectedJob={selectedJob} onSelect={setSelectedJob} />
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* DETAIL PANEL */}
      <div className="job-detail-panel">
        {selectedJob ? (
          <JobDetail job={selectedJob} />
        ) : (
          <div className="empty-detail">
            <div className="icon">💼</div>
            <h2>Nenhuma vaga selecionada</h2>
            <p>Clique em uma vaga à esquerda para ver os detalhes.</p>
          </div>
        )}
      </div>
    </div>
  );
}