import { useState } from 'react';

export default function SearchForm({ onSearch }) {
  const [q, setQ] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const filters = {};
    if (q) filters.q = q;
    if (company) filters.company = company;
    if (location) filters.location = location;
    if (status) filters.status = status;
    onSearch(filters);
  };

  return (
    <form className="filters" onSubmit={handleSubmit}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Palavra-chave" />
      <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Empresa" />
      <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Localização" />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">Todos os status</option>
        <option value="open">Abertas</option>
        <option value="stale">Stale</option>
        <option value="closed">Fechadas</option>
      </select>
      <button type="submit">Buscar</button>
    </form>
  );
}