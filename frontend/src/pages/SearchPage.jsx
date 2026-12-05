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
  const limit = 20;

  const handleQuickFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  useEffect(() => {
    setLoading(true);
    fetchJobs({ ...filters, page, limit })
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
      {/* ... o teu JSX atual mantém-se igual ... */}
    </div>
  );
}