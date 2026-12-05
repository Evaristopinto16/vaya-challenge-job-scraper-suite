export default function Pagination({ pagination, onPageChange }) {
  if (!pagination) return null;

  return (
    <div className="pagination">
      <button disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>
        ← Anterior
      </button>
      <span>
        Página {pagination.page} de {pagination.pages} ({pagination.total} vagas)
      </span>
      <button disabled={pagination.page >= pagination.pages} onClick={() => onPageChange(pagination.page + 1)}>
        Próxima →
      </button>
    </div>
  );
}