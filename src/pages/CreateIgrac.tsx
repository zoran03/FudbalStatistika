import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../api/apiService';

export default function CreateIgrac() {
  const navigate = useNavigate();

  // Izvlačimo naziv tima iz localStorage kako bismo znali za koji tim vezujemo igrača
  const ulogovaniTimNaziv = localStorage.getItem('nazivTima') || '';

  // State-ovi za formu
  const [ime, setIme] = useState('');
  const [prezime, setPrezime] = useState('');
  const [godine, setGodine] = useState('');
  const [pozicija, setPozicija] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validacija polja
    if (!ime || !prezime || !godine || !pozicija) {
      setError('Sva polja su obavezna.');
      return;
    }

    try {
      setLoading(true);
      
      // Pozivamo tvoju funkciju za kreiranje igrača
      await apiService.igraci.create({
        ime,
        prezime,
        godine: parseInt(godine),
        pozicija,
        timNaziv: ulogovaniTimNaziv // Automatski prosleđujemo naziv ulogovanog tima
      });

      alert('Igrač je uspešno dodat u sastav!');
      navigate('/home-tim'); // Vraćamo korisnika na početnu tabelu
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Greška pri dodavanju igrača.');
      } else {
        setError('Nije moguće uspostaviti vezu sa serverom.');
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
        backgroundColor: '#3b82f6', // Prepoznatljiva plava pozadina
        margin: 0,
        padding: '40px 24px',
        boxSizing: 'border-box'
      }}
      className="font-sans"
    >
      {/* Glavna bela karta - Identična stilu Login i Registracije */}
      <div 
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.18)',
          border: '1px solid #e2e8f0',
          padding: '56px 48px',
          textAlign: 'left',
          boxSizing: 'border-box'
        }}
      >
        {/* Naslovna sekcija */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#0f172a', margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
            Dodaj novog igrača
          </h2>
          <p style={{ fontSize: '15px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>
            Unesite lične podatke i poziciju člana u timu <strong style={{ color: '#007bff' }}>{ulogovaniTimNaziv}</strong>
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
          
          {/* Ime igrača */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
              Ime igrača
            </label>
            <input
              type="text"
              value={ime}
              onChange={(e) => setIme(e.target.value)}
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
              placeholder="Npr. Dušan"
            />
          </div>

          {/* Prezime igrača */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
              Prezime igrača
            </label>
            <input
              type="text"
              value={prezime}
              onChange={(e) => setPrezime(e.target.value)}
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
              placeholder="Npr. Tadić"
            />
          </div>

          {/* Godine i Pozicija u istom redu */}
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '24px' }}>
            
            {/* Godine */}
            <div style={{ flex: '1 1 120px' }}>
              <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
                Godine
              </label>
              <input
                type="number"
                value={godine}
                onChange={(e) => setGodine(e.target.value)}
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
                placeholder="Npr. 25"
              />
            </div>

            {/* Pozicija */}
            <div style={{ flex: '2 1 200px' }}>
              <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
                Pozicija u timu
              </label>
              <input
                type="text"
                value={pozicija}
                onChange={(e) => setPozicija(e.target.value)}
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
                placeholder="Npr. Napadač, Vezni, Golman"
              />
            </div>
          </div>

          {/* Zaključano polje za naziv tima - da korisnik vidi gde se dodaje */}
          <div style={{ marginBottom: '40px' }}>
            <label style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#94a3b8', marginBottom: '10px' }}>
              Naziv fudbalskog kluba (Automatski dodeljeno)
            </label>
            <input
              type="text"
              value={ulogovaniTimNaziv}
              disabled
              style={{ 
                width: '100%', 
                boxSizing: 'border-box',
                padding: '14px 16px',
                backgroundColor: '#f8fafc',
                border: '2px solid #e2e8f0',
                borderRadius: '10px',
                fontSize: '15px',
                color: '#64748b',
                cursor: 'not-allowed'
              }}
            />
          </div>

          {/* Dugme za čuvanje */}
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
            {loading ? 'Dodajem igrača...' : 'Potvrdi i dodaj'}
          </button>
        </form>

        {/* Link za odustajanje */}
        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px' }}>
          <Link to="/home-tim" style={{ color: '#94a3b8', textDecoration: 'none', fontWeight: '600' }} onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'} onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}>
            Stožer / Odustani i vrati se nazad
          </Link>
        </div>

      </div>
    </div>
  );
}