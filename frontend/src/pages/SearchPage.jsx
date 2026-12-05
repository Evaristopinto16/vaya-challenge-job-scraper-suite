import { useState, useEffect } from 'react';
import SearchForm from '../components/SearchForm.jsx';
import JobList from '../components/JobList.jsx';
import Pagination from '../components/Pagination.jsx';
import Stats from '../components/Stats.jsx';

export default function SearchPage() {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const limit = 10;

  useEffect(() => {
    fetch('/stats').then((r) => r.json()).then(setStats).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ ...filters, page, limit });
    fetch(`/jobs?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setJobs(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters, page]);

  return (
    <>
      <Stats stats={stats} />
      <SearchForm onSearch={(f) => { setFilters(f); setPage(1); }} />
      {loading ? <div className="empty">Carregando...</div> : (
        <>
          <JobList jobs={jobs} />
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </>
  );
}