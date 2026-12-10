import { useState, useEffect } from 'react';
import JobList from '../components/JobList.jsx';
import JobDetail from '../components/JobDetail.jsx';
import Pagination from '../components/Pagination.jsx';
import { fetchJobs } from '../api.js';

export default function SearchPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [geoLocation, setGeoLocation] = useState(null); // Novo estado
  const limit = 20;

  const handleQuickFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

useEffect(() => {
  const API_URL = import.meta.env.VITE_API_URL || '';

  fetch(`${API_URL}/geo`, { cache: 'no-store' })
    .then(res => res.json())
    .then(data => {
      if (!data.city) return;

      // 1. Tenta filtrar pela cidade
      fetch(`${API_URL}/jobs?location=${encodeURIComponent(data.city)}&limit=1`)
        .then(r => r.json())
        .then(res => {
          if (res.pagination.total > 0) {
            // Há vagas na cidade → aplica o filtro
            setGeoLocation(data.city);
            setFilters(prev => ({ ...prev, location: data.city }));
          } else if (data.country) {
            // Não há vagas na cidade → tenta o país
            fetch(`${API_URL}/jobs?location=${encodeURIComponent(data.country)}&limit=1`)
              .then(r => r.json())
              .then(res2 => {
                if (res2.pagination.total > 0) {
                  setGeoLocation(data.country);
                  setFilters(prev => ({ ...prev, location: data.country }));
                } else {
                  // Não há vagas no país → mostra todas
                  setGeoLocation(null);
                  setFilters(prev => {
                    const newFilters = { ...prev };
                    delete newFilters.location;
                    return newFilters;
                  });
                }
              });
          }
        });
    })
    .catch(err => console.error('[geo] erro:', err));
}, []);
  
    useEffect(() => {
    setLoading(true);
    setError(null);
    fetchJobs({ ...filters, page, limit })
      .then((data) => {
        setJobs(data.data || []);
        setPagination(data.pagination);
        if (data.data && data.data.length > 0) setSelectedJob(data.data[0]);
      })
      .catch((err) => {
        console.error(err);
        setError('Não foi possível carregar as vagas. Tenta novamente.');
      })
      .finally(() => setLoading(false));
  }, [filters, page]);

  return (
    <div className="search-layout">
      <div className="search-sidebar">
        <div className="sidebar-filters">
          <input 
            type="text" 
            placeholder="Palavra-chave, empresa..." 
            onChange={(e) => handleQuickFilter('q', e.target.value)}
          />
          <div className="filter-pills">
            <button onClick={() => handleQuickFilter('status', 'open')}>🔥 Abertas</button>
            <button onClick={() => handleQuickFilter('platform', 'greenhouse')}>Greenhouse</button>
            <button onClick={() => handleQuickFilter('platform', 'jobs-wordpress-net')}>WordPress</button>
          </div>
        </div>

        <div className="list-header">
  <span>{pagination ? `${pagination.total} vagas` : '...'}</span>
  {geoLocation && (
    <span className="geo-badge">
      📍 Perto de: {geoLocation}
      <button onClick={() => {
        setGeoLocation(null);
        setFilters((prev) => {
          const newFilters = { ...prev };
          delete newFilters.location;
          return newFilters;
        });
      }}>✕</button>
    </span>
  )}
</div>

        {loading ? (
          <div className="skeleton-list">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton-item" />)}
          </div>
        ) : error ? (
          <div className="empty-detail" style={{ padding: '20px' }}>
            <p style={{ color: 'var(--highlight)' }}>{error}</p>
            <button className="btn-feed" onClick={() => setPage(1)}>Tentar novamente</button>
          </div>
        ) : (
          <>
            <JobList jobs={jobs} selectedJob={selectedJob} onSelect={setSelectedJob} />
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>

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