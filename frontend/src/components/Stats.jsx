export default function Stats({ stats }) {
  if (!stats) return null;
  const total = stats.byStatus.reduce((acc, s) => acc + s.count, 0);
  return (
    <div className="stats">
      {total} vagas no índice ·{' '}
      {stats.byPlatform.map((p) => `${p.source_platform} (${p.count})`).join(' · ')}
    </div>
  );
}