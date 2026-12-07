import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { fetchStats, fetchJobs } from '../api.js';

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = parseInt(value, 10);
    if (start === end) return;
    let timer = setInterval(() => {
      start += Math.ceil(end / 100);
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(start);
      }
    }, 20);
    return () => clearInterval(timer);
  }, [value, isInView]);

  return <span ref={ref}>{displayValue.toLocaleString('pt-BR')}</span>;
}

export default function LandingPage({ onStartSearch }) {
  const [stats, setStats] = useState({ total: 0, platforms: 0, companies: 0 });
  const [latestJobs, setLatestJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats().then(data => {
      const total = data.byStatus.reduce((acc, s) => acc + s.count, 0);
      const platforms = data.byPlatform.length;
      // Estimativa de empresas (podes trocar por uma query real se tiveres)
      const companies = Math.floor(total * 0.3); 
      setStats({ total, platforms, companies });
    }).catch(console.error);

    fetchJobs({ limit: 5 }).then(data => {
      setLatestJobs(data.data || []);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  return (
    <div className="landing-page-live">
      {/* EFEITOS DE FUNDO */}
      <div className="glow-bg glow-1"></div>
      <div className="glow-bg glow-2"></div>

      {/* HERO SECTION */}
      <div className="hero-container">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="hero-content"
        >
          <div className="badge-new">✨ O índice definitivo de vagas</div>
          <h1 className="hero-title-live">
            Encontre o seu próximo<br/>
            <span className="gradient-text">desafio de carreira.</span>
          </h1>
          <p className="hero-subtitle-live">
            Vagas reais, direto das páginas das empresas. Atualizado em tempo real, sem ruído e sem duplicatas.
          </p>

          <div className="hero-search-live">
            <input 
              type="text" 
              placeholder="Cargo, tecnologia ou empresa..." 
              onKeyDown={(e) => e.key === 'Enter' && onStartSearch()}
            />
            <button onClick={onStartSearch} className="btn-live">
              Explorar Vagas ↗
            </button>
          </div>
          
          <div className="platforms-scroll">
            <span>Integrado com:</span>
            <div className="logos">
              <span>Greenhouse</span> • <span>Lever</span> • <span>Workable</span> • <span>Ashby</span> • <span>SEPE</span>
            </div>
          </div>
        </motion.div>

        {/* LIVE FEED */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.8, delay: 0.2 }}
          className="live-feed-panel"
        >
          <div className="feed-header">
            <span className="live-dot"></span> Adicionadas ao índice agora
          </div>
          <div className="feed-list">
            {loading ? (
              <div className="feed-loading">Sincronizando...</div>
            ) : latestJobs.length === 0 ? (
              <div className="feed-loading">Nenhuma vaga recente.</div>
            ) : (
              latestJobs.map((job, i) => (
                <motion.div 
                  key={job.id} 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: 0.4 + (i * 0.1) }}
                  className="feed-item"
                >
                  <div className="feed-icon">{job.company?.charAt(0) || '?'}</div>
                  <div className="feed-info">
                    <h4>{job.title}</h4>
                    <p>{job.company} • {job.location || 'Remoto'}</p>
                  </div>
                  <span className="feed-time">agora</span>
                </motion.div>
              ))
            )}
          </div>
          <button className="btn-feed" onClick={onStartSearch}>Ver todas as vagas →</button>
        </motion.div>
      </div>

      {/* STATS BANNER */}
      <motion.div 
        initial={{ opacity: 0, y: 40 }} 
        whileInView={{ opacity: 1, y: 0 }} 
        viewport={{ once: true }}
        className="stats-banner-live"
      >
        <div className="stat-box">
          <h2><AnimatedNumber value={stats.total} /></h2>
          <p>Vagas ativas</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-box">
          <h2><AnimatedNumber value={stats.platforms} /></h2>
          <p>Fontes monitoradas</p>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-box">
          <h2><AnimatedNumber value={stats.companies} />+</h2>
          <p>Empresas a contratar</p>
        </div>
      </motion.div>

      {/* SECÇÃO "COMO FUNCIONA" */}
      <section className="how-it-works">
        <div className="section-header">
          <span className="section-tag">// COMO FUNCIONA</span>
          <h2>Três passos, zero ruído.</h2>
          <p>Encontre a vaga certa sem perder tempo com duplicatas ou links quebrados.</p>
        </div>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-icon">1</div>
            <h3>Pesquise uma vez</h3>
            <p>Milhares de vagas de centenas de fontes, num só lugar. A nossa pesquisa unifica tudo.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">2</div>
            <h3>Índice limpo</h3>
            <p>Deduplicamos automaticamente. Se uma vaga aparece em 3 sites, mostramos apenas uma vez.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">3</div>
            <h3>Candidate-se na fonte</h3>
            <p>Não somos um intermediário. O link leva-te diretamente para a página oficial da empresa.</p>
          </div>
        </div>
      </section>

      {/* SECÇÃO DE PREÇOS / API */}
      <section className="pricing-preview">
        <div className="pricing-content">
          <span className="section-tag">// VISÃO & API</span>
          <h2>Grátis para candidatos. Sempre.</h2>
          <p>O ZeroCunha é aberto e acessível. A API está disponível para developers e empresas que queiram construir sobre os nossos dados.</p>
          <div className="pricing-badges">
            <span className="badge">✓ Grátis para candidatos</span>
            <span className="badge">✓ API pública</span>
            <span className="badge">✓ Sem anúncios</span>
          </div>
          <button className="btn-primary-header" onClick={onStartSearch} style={{ marginTop: '24px' }}>
            Começar a explorar →
          </button>
        </div>
      </section>

      {/* SECÇÃO DE FAQ */}
      <section className="faq-section">
        <div className="section-header">
          <span className="section-tag">// PERGUNTAS FREQUENTES</span>
          <h2>Procurando emprego? Comece aqui.</h2>
        </div>
        <div className="faq-list">
          <div className="faq-item">
            <h3>O que é o ZeroCunha?</h3>
            <p>É um índice de vagas que agrega oportunidades de vários ATS e job boards, normalizando os dados e removendo duplicatas.</p>
          </div>
          <div className="faq-item">
            <h3>O ZeroCunha é gratuito?</h3>
            <p>Sim. Para candidatos, é 100% gratuito. Nunca cobramos para pesquisar ou candidatar-se.</p>
          </div>
          <div className="faq-item">
            <h3>Como me candidato a uma vaga?</h3>
            <p>Clique na vaga e depois em "Candidatar-se na fonte original". O link leva-o diretamente para o site da empresa.</p>
          </div>
          <div className="faq-item">
            <h3>Posso publicar uma vaga?</h3>
            <p>Sim, se for uma empresa. Contacte-nos através do formulário de vendas para saber mais sobre os planos B2B.</p>
          </div>
        </div>
      </section>
    </div>
  );
}