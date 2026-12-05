import { useState } from 'react';
import Logo from './components/Logo.jsx';
import SearchPage from './pages/SearchPage.jsx';
import DocsPage from './pages/DocsPage.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('search');

  return (
    <div className="app">
      <header>
        <div className="brand">
          <Logo size={48} />
          <div>
            <h1>ZeroCunha</h1>
            <p className="sub">O índice definitivo de vagas em ATS e Job Boards.</p>
          </div>
        </div>

        <nav className="tabs">
          <button 
            className={activeTab === 'search' ? 'active' : ''} 
            onClick={() => setActiveTab('search')}
          >
            Buscar Vagas
          </button>
          <button 
            className={activeTab === 'docs' ? 'active' : ''} 
            onClick={() => setActiveTab('docs')}
          >
            Documentação
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'search' ? <SearchPage /> : <DocsPage />}
      </main>
    </div>
  );
}