import { useState } from 'react';

export default function RegisterModal({ onClose }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [profileText, setProfileText] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name,
          profileText,
          plan: 'premium',
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Erro ${res.status}: ${res.statusText}`);
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {success ? (
          <div className="modal-success">
            <div className="success-icon">🎉</div>
            <h2>Bem-vindo ao Premium!</h2>
            <p>
              O teu perfil foi registado. A partir de amanhã, vais receber um email
              diário com as vagas mais compatíveis contigo.
            </p>
            <button className="btn-primary-header" onClick={onClose} style={{ width: '100%' }}>
              Fechar
            </button>
          </div>
        ) : (
          <>
            <h2>Obter Premium</h2>
            <p className="modal-subtitle">
              Recebe as melhores vagas no teu email, selecionadas pelo nosso agente RAG.
            </p>
            <form onSubmit={handleSubmit} className="modal-form">
              <label>
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                />
              </label>
              <label>
                Nome (opcional)
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="O teu nome"
                />
              </label>
              <label>
                O teu perfil (CV ou descrição)
                <textarea
                  required
                  rows={4}
                  value={profileText}
                  onChange={(e) => setProfileText(e.target.value)}
                  placeholder="Ex.: Sou engenheiro de software com experiência em React, Node.js e PostgreSQL. Procuro vagas remote."
                />
              </label>
              {error && <p className="modal-error">{error}</p>}
              <button type="submit" className="btn-primary-header" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'A registar...' : 'Ativar Premium (Grátis por agora)'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
