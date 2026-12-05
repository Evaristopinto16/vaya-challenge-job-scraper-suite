import { useState } from 'react';
import Logo from './components/Logo.jsx';
import LandingPage from './pages/LandingPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import DocsPage from './pages/DocsPage.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'vagas', 'docs'

  return (
    <div className="app-container">
      <header className="topbar">
        <div className="brand" onClick={() => setActiveTab('home')} style={{ cursor: 'pointer' }}>
          <Logo size={36} />
          <h1>ZeroCunha</h1>
        </div>
        
        <nav className="main-nav">
          <button className={activeTab === 'home' ? 'active' : ''} onClick={() => setActiveTab('home')}>Início</button>
          <button className={activeTab === 'vagas' ? 'active' : ''} onClick={() => setActiveTab('vagas')}>Buscar Vagas</button>
          <button className={activeTab === 'docs' ? 'active' : ''} onClick={() => setActiveTab('docs')}>API & Docs</button>
        </nav>

        <div className="header-actions">
          <a href="https://github.com" target="_blank" rel="noreferrer" className="btn-outline">GitHub</a>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'home' && <LandingPage onStartSearch={() => setActiveTab('vagas')} />}
        {activeTab === 'vagas' && <SearchPage />}
        {activeTab === 'docs' && <DocsPage />}
      </main>
    </div>
  );
}