import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../api/apiService';

export default function Registracija() {
  const [naziv, setNaziv] = useState('');
  const [drzava, setDrzava] = useState('');
  const [godinaOsnivanja, setGodinaOsnivanja] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!naziv || !drzava || !godinaOsnivanja || !username || !password) {
      setError('Sva polja su obavezna.');
      return;
    }

    try {
      setLoading(true);
      await apiService.timovi.create({
        naziv,
        drzava,
        godinaOsnivanja: parseInt(godinaOsnivanja),
        username,
        password
      });

      alert('Registracija uspešna! Sada se možete ulogovati.');
      navigate('/login');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Greška pri registraciji.');
      } else {
        setError('Nije moguće povezati se sa serverom.');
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
        padding: '40px 24px', // Veći vertikalni padding za disanje na manjim ekranima
        boxSizing: 'border-box'
      }}
      className="font-sans"
    >
      
      {/* Glavna bela karta - Široka, izdužena i identična Login stranici */}
      <div 
        style={{
          width: '100%',
          maxWidth: '600px', // Malo proširena da bi dva polja u redu stajala komotno
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.18)',
          border: '1px solid #e2e8f0',
          padding: '56px 48px', // Povećan padding koji izdužuje karticu
          textAlign: 'left',
          boxSizing: 'border-box'
        }}
      >
        
        {/* Naslovna sekcija */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
            Registracija novog tima
          </h2>
          <p style={{ fontSize: '15px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>
            Kreirajte nalog i započnite vođenje kompletnih statistika kluba.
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

        <form onSubmit={handleSubmit}>
          
          {/* Naziv kluba */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
              Naziv Kluba
            </label>
            <input
              type="text"
              value={naziv}
              onChange={(e) => setNaziv(e.target.value)}
              style={{ 
                width: '100%', 
                boxSizing: 'border-box',
                padding: '14px 16px',
                backgroundColor: '#ffffff',
                border: '2px solid #cbd5e1',
                borderRadius: '10px',
                fontSize: '15px',
                color: '#334155',
                outline: 'none'
              }}
              placeholder="Npr. FK Crvena Zvezda"
            />
          </div>

          {/* Dva polja u redu - sa lepim razmakom */}
          <div 
            style={{ 
              display: 'flex', 
              gap: '20px', 
              flexWrap: 'wrap',
              marginBottom: '28px' 
            }}
          >
            {/* Država */}
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
                Država
              </label>
              <input
                type="text"
                value={drzava}
                onChange={(e) => setDrzava(e.target.value)}
                style={{ 
                  width: '100%', 
                  boxSizing: 'border-box',
                  padding: '14px 16px',
                  backgroundColor: '#ffffff',
                  border: '2px solid #cbd5e1',
                  borderRadius: '10px',
                  fontSize: '15px',
                  color: '#334155',
                  outline: 'none'
                }}
                placeholder="Npr. Srbija"
              />
            </div>

            {/* Godina osnivanja */}
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
                Godina Osnivanja
              </label>
              <input
                type="number"
                value={godinaOsnivanja}
                onChange={(e) => setGodinaOsnivanja(e.target.value)}
                style={{ 
                  width: '100%', 
                  boxSizing: 'border-box',
                  padding: '14px 16px',
                  backgroundColor: '#ffffff',
                  border: '2px solid #cbd5e1',
                  borderRadius: '10px',
                  fontSize: '15px',
                  color: '#334155',
                  outline: 'none'
                }}
                placeholder="Npr. 1945"
              />
            </div>
          </div>

          {/* Korisničko ime */}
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
                outline: 'none'
              }}
              placeholder="Korisničko ime za logovanje"
            />
          </div>

          {/* Lozinka */}
          <div style={{ marginBottom: '40px' }}> {/* Veći razmak pre glavnog dugmeta */}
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
                outline: 'none'
              }}
              placeholder="Unesite lozinku"
            />
          </div>

          {/* Dugme za registraciju */}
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
            {loading ? 'Registrujem...' : 'Registruj se'}
          </button>
        </form>

        {/* Donji link za povratak na login */}
        <div style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid #f1f5f9', textAlign: 'center', fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
          Već imate nalog?{' '}
          <Link to="/login" style={{ color: '#007bff', textDecoration: 'none', fontWeight: '700' }}>
            Prijavite se
          </Link>
        </div>

      </div>
    </div>
  );
}