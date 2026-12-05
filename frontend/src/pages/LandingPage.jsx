import { useState, useEffect } from 'react';
import { motion, useAnimation, useInView } from 'framer-motion';
import { useRef } from 'react';

// Componente de Contador Animado
function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = parseInt(value, 10);
    if (start === end) return;
    let totalMiliseconds = 2000;
    let incrementTime = (totalMiliseconds / end) * 10;
    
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
  const [stats, setStats] = useState({ total: 0, platforms: 0 });
  const [latestJobs, setLatestJobs] = useState([]);

  useEffect(() => {
    // Puxa as estatísticas reais
    fetch('/stats').then(r => r.json()).then(data => {
      const total = data.byStatus.reduce((acc, s) => acc + s.count, 0);
      const platforms = data.byPlatform.length;
      setStats({ total, platforms });
    });

    // Puxa as últimas vagas adicionadas (Live Feed)
    fetch('/jobs?limit=5&sort=first_seen_at:desc')
      .then(r => r.json())
      .then(data => setLatestJobs(data.data || []))
      .catch(console.error);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="landing-page-live">
      {/* EFEITOS DE FUNDO */}
      <div className="glow-bg glow-1"></div>
      <div className="glow-bg glow-2"></div>
      <div className="floating-badges">
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }} className="f-badge b1">Greenhouse</motion.div>
        <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="f-badge b2">Lever</motion.div>
        <motion.div animate={{ y: [0, -15, 0] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }} className="f-badge b3">Ashby</motion.div>
      </div>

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
              <span>Greenhouse</span> • <span>Lever</span> • <span>Workable</span> • <span>Ashby</span>
            </div>
          </div>
        </motion.div>

        {/* LADO DIREITO: LIVE FEED */}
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
            {latestJobs.length === 0 ? (
              <div className="feed-loading">Sincronizando...</div>
            ) : (
              latestJobs.map((job, i) => (
                <motion.div 
                  key={job.id} 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: 0.4 + (i * 0.1) }}
                  className="feed-item"
                >
                  <div className="feed-icon">{job.company.charAt(0)}</div>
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
        variants={containerVariants} 
        initial="hidden" 
        whileInView="visible" 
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
          <h2><AnimatedNumber value={12} />k+</h2>
          <p>Empresas contratando</p>
        </div>
      </motion.div>
    </div>
  );
}