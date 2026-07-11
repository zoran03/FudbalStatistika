import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../api/apiService';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username || !password) {
      setError('Molimo unesite korisničko ime i lozinku.');
      return;
    }

    try {
      setLoading(true);
      const res = await apiService.auth.login({ username, password });

      if (res && res.token) {
        localStorage.setItem('token', res.token);
        if (res.timId) localStorage.setItem('timId', res.timId.toString());
        if (res.nazivTima) localStorage.setItem('nazivTima', res.nazivTima);
        navigate('/home-tim');
      } else {
        setError('Neuspešna prijava. Server nije vratio token.');
      }
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Pogrešno korisničko ime ili lozinka.');
      } else {
        setError('Nije moguće uspostaviti vezu sa serverom. Proverite CORS.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        width: '100vw',
        backgroundColor: '#3b82f6',
        margin: 0,
        padding: '24px',
        boxSizing: 'border-box'
      }}
      className="font-sans"
    >
      
      {/* Glavna bela karta - Izdužena, prostrana i široka po uzoru na sliku */}
      <div 
        style={{
          width: '100%',
          maxWidth: '560px', 
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.18)',
          border: '1px solid #e2e8f0',
          padding: '56px 48px', // Povećan unutrašnji razmak (gore-dole) za efekat izduženosti
          textAlign: 'left',
          boxSizing: 'border-box'
        }}
      >
        
        {/* Naslovna sekcija sa lepim razmakom */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
            Prijava 
          </h2>
          <p style={{ fontSize: '15px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>
            Dobrodošli nazad! Unesite Vaše kredencijale za pristup aplikaciji.
          </p>
        </div>

        {error && (
          <div 
            style={{ 
              backgroundColor: '#fef2f2', 
              color: '#dc2626', 
              padding: '16px', 
              borderRadius: '12px', 
              border: '1px solid #fee2e2', 
              fontSize: '14px', 
              fontWeight: '500', 
              marginBottom: '32px' 
            }}
          >
            {error}
          </div>
        )}

        {/* Razmaknuta forma - space-y zamućen sa eksplicitnim marginama na elementima */}
        <form onSubmit={handleSubmit}>
          
          {/* Polje za Korisničko ime */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
              Korisničko ime
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ 
                width: '100%', 
                boxSizing: 'border-box',
                padding: '14px 16px',
                backgroundColor: '#ffffff',
                border: '2px solid #cbd5e1',
                borderRadius: '10px',
                fontSize: '15px',
                color: '#334155',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              placeholder="Unesite username"
            />
          </div>

          {/* Polje za Lozinku */}
          <div style={{ marginBottom: '40px' }}> {/* Veći razmak pre dugmeta */}
            <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
              Lozinka
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ 
                width: '100%', 
                boxSizing: 'border-box',
                padding: '14px 16px',
                backgroundColor: '#ffffff',
                border: '2px solid #cbd5e1',
                borderRadius: '10px',
                fontSize: '15px',
                color: '#334155',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              placeholder="Unesite lozinku"
            />
          </div>

          {/* Moćno, veliko plavo dugme iz tvoje prve specifikacije */}
          <button
            type="submit"
            disabled={loading}
            style={{ 
              width: '100%', 
              boxSizing: 'border-box',
              backgroundColor: '#007bff',
              color: '#ffffff',
              fontWeight: '700',
              padding: '16px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0, 123, 255, 0.2)',
              transition: 'background-color 0.2s'
            }}
          >
            {loading ? 'Ulogujem se...' : 'Uloguj se'}
          </button>
        </form>

        {/* Donji link sa finim odmakom */}
        <div style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid #f1f5f9', textAlign: 'center', fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
          Nemate nalog?{' '}
          <Link to="/registracija" style={{ color: '#007bff', textDecoration: 'none', fontWeight: '700' }}>
            Registrujte se
          </Link>
        </div>

      </div>
    </div>
  );
}