const API_URL = import.meta.env.VITE_API_URL || '';

export async function fetchJobs(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/jobs?${query}`);
  if (!res.ok) throw new Error('Falha ao buscar vagas');
  return res.json();
}

export async function fetchStats() {
  const res = await fetch(`${API_URL}/stats`);
  if (!res.ok) throw new Error('Falha ao buscar estatísticas');
  return res.json();
}