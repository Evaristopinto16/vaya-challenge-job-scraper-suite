import { useState, useEffect } from 'react';
import Logo from './components/Logo.jsx';
import LandingPage from './pages/LandingPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import DocsPage from './pages/DocsPage.jsx';
import { fetchStats } from './api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [totalJobs, setTotalJobs] = useState(null);
  const [lang, setLang] = useState('PT');
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    fetchStats().then(data => {
      const total = data.byStatus.reduce((acc, s) => acc + s.count, 0);
      setTotalJobs(total);
    }).catch(() => setTotalJobs(null));
  }, []);

  return (
    <div className="app-container">
      {/* BARRA SUPERIOR (STATUS + IDIOMA) */}
      <div className="top-banner">
        <div className="top-banner-inner">
          <div className="status-badge">
            <span className="live-dot"></span>
            {totalJobs ? `${totalJobs.toLocaleString('pt-BR')} vagas ao vivo` : 'A ligar...'} · atualizado agora
          </div>
          <div className="lang-switch">
            <button className={lang === 'PT' ? 'active' : ''} onClick={() => setLang('PT')}>PT</button>
            <button className={lang === 'EN' ? 'active' : ''} onClick={() => setLang('EN')}>EN</button>
          </div>
        </div>
      </div>

      {/* HEADER PRINCIPAL */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand" onClick={() => setActiveTab('home')}>
            <Logo size={32} />
            <h1>ZeroCunha</h1>
          </div>
          
          <nav className="main-nav">
            <button className={activeTab === 'home' ? 'active' : ''} onClick={() => setActiveTab('home')}>Início</button>
            <button className={activeTab === 'vagas' ? 'active' : ''} onClick={() => setActiveTab('vagas')}>Buscar Vagas</button>
            <button className={activeTab === 'docs' ? 'active' : ''} onClick={() => setActiveTab('docs')}>API & Docs</button>
            <button className="nav-disabled">Empresas</button>
            <button className="nav-disabled">Preços</button>
          </nav>

          <div className="header-actions">
            <button className="btn-ghost" onClick={() => setShowLogin(true)}>Entrar</button>
            <button className="btn-primary-header" onClick={() => setShowLogin(true)}>Criar Conta</button>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="main-content">
        {activeTab === 'home' && <LandingPage onStartSearch={() => setActiveTab('vagas')} />}
        {activeTab === 'vagas' && <SearchPage />}
        {activeTab === 'docs' && <DocsPage />}
      </main>

      {/* FOOTER COMERCIAL */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Logo size={28} />
            <span>ZeroCunha</span>
            <p>O índice definitivo de vagas em Angola e no mundo.</p>
          </div>
          <div className="footer-links">
            <div>
              <h4>Produto</h4>
              <a href="#">Buscar Vagas</a>
              <a href="#">API para Developers</a>
              <a href="#">Planos e Preços</a>
            </div>
            <div>
              <h4>Empresas</h4>
              <a href="#">Publicar uma Vaga</a>
              <a href="#">Soluções de Recrutamento</a>
              <a href="#">Contactar Vendas</a>
            </div>
            <div>
              <h4>Legal</h4>
              <a href="#">Termos de Uso</a>
              <a href="#">Privacidade</a>
              <a href="#">Cookies</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ZeroCunha. Todos os direitos reservados.</span>
          <span>Feito com ❤️ em Angola</span>
        </div>
      </footer>

      {/* MODAL DE LOGIN (SIMULAÇÃO) */}
      {showLogin && (
        <div className="modal-overlay" onClick={() => setShowLogin(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>Bem-vindo de volta</h2>
            <p>O sistema de login estará disponível em breve.</p>
            <button className="btn-primary-header" onClick={() => setShowLogin(false)} style={{ width: '100%' }}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  );
}