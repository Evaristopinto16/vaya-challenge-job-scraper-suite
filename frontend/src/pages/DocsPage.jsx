export default function DocsPage() {
  return (
    <div className="docs-container">
      <h2>Visão Geral do ZeroCunha</h2>
      <p>
        O ZeroCunha é um indexador de vagas contínuo que coleta dados de ATS (Applicant Tracking Systems) 
        e Job Boards, normaliza as informações e as expõe através de uma API de busca rápida.
      </p>

      <h3>Arquitetura</h3>
      <p>
        O fluxo de dados é orquestrado via BullMQ (Redis), com workers processando conectores de API e scraping.
        Os dados são validados com Zod e persistidos no PostgreSQL com detecção de mudanças e deduplicação.
      </p>

      <h3>Endpoints da API</h3>
      <ul className="docs-list">
        <li><code>GET /health</code> - Status da API e do banco.</li>
        <li><code>GET /stats</code> - Contagem de vagas por plataforma e status.</li>
        <li><code>GET /jobs</code> - Busca paginada com filtros (q, company, location, status).</li>
        <li><code>GET /jobs/:id</code> - Detalhes de uma vaga específica.</li>
        <li><code>GET /jobs/groups</code> - Grupos de vagas duplicadas (canonical_id).</li>
      </ul>

      <h3>Cobertura de Plataformas</h3>
      <p>Atualmente suportamos:</p>
      <div className="badges" style={{ marginTop: '12px' }}>
        <span className="badge open">Greenhouse (750 vagas)</span>
        <span className="badge open">JobsWordPressNet (7 vagas)</span>
        <span className="badge">Lever (em breve)</span>
        <span className="badge">Ashby (em breve)</span>
      </div>
    </div>
  );
}