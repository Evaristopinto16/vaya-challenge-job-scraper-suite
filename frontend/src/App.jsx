import { useState, useEffect } from 'react';
import Logo from './components/Logo.jsx';
import LandingPage from './pages/LandingPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import DocsPage from './pages/DocsPage.jsx';
import RegisterModal from './components/RegisterModal.jsx';
import { fetchStats } from './api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [totalJobs, setTotalJobs] = useState(null);
  const [lang, setLang] = useState('PT');
  const [showRegister, setShowRegister] = useState(false);
  const [searchLocation, setSearchLocation] = useState(null);

  useEffect(() => {
    fetchStats().then(data => {
      const total = data.byStatus.reduce((acc, s) => acc + s.count, 0);
      setTotalJobs(total);
    }).catch(() => setTotalJobs(null));
  }, []);

  return (
    <div className="app-container">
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
            <button className="btn-ghost" onClick={() => setShowRegister(true)}>Entrar</button>
            <button className="btn-primary-header" onClick={() => setShowRegister(true)}>Obter Premium</button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'home' && (
          <LandingPage 
            onStartSearch={() => setActiveTab('vagas')} 
            onGetPremium={() => setShowRegister(true)} 
            onFilterLocation={(country) => {
              setSearchLocation(country);
              setActiveTab('vagas');
            }}
          />
        )}
        {activeTab === 'vagas' && <SearchPage initialLocation={searchLocation} />}
        {activeTab === 'docs' && <DocsPage />}
      </main>

      {showRegister && <RegisterModal onClose={() => setShowRegister(false)} />}
    </div>
  );
}