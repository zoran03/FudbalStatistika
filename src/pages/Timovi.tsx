import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../api/apiService';
import { type TimDto, type IgracDto } from '../types'; // Prilagodi putanje

// Prošireni interfejs kako bismo uz svaki tim vezali i njegove igrače u state-u
interface TimSaIgracima extends TimDto {
  igraci: IgracDto[];
  loadingIgraci: boolean;
}

export default function Timovi() {
  const [timovi, setTimovi] = useState<TimSaIgracima[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const trenutniNazivTima = localStorage.getItem('nazivTima') || 'Moj Tim';

  useEffect(() => {
    const fetchTimoviIIgraci = async () => {
      try {
        setLoading(true);
        // 1. Povuci sve timove
        const sviTimovi = await apiService.timovi.getAll();
        
        // Mapiraj u strukturu koja podržava niz igrača
        const inicijalniTimovi = sviTimovi.map((t: TimDto) => ({
          ...t,
          igraci: [],
          loadingIgraci: true
        }));
        setTimovi(inicijalniTimovi);

        // 2. Za svaki tim asinhrono povuci njegove igrače
        for (const tim of inicijalniTimovi) {
          try {
            const igraciZaTim = await apiService.igraci.getByTim(tim.timId);
            setTimovi(prev => 
              prev.map(t => t.timId === tim.timId ? { ...t, igraci: igraciZaTim, loadingIgraci: false } : t)
            );
          } catch (err) {
            console.error(`Greška pri učitavanju igrača za tim ${tim.timId}`, err);
            setTimovi(prev => 
              prev.map(t => t.timId === tim.timId ? { ...t, loadingIgraci: false } : t)
            );
          }
        }

      } catch (err: any) {
        console.error(err);
        setError('Greška pri učitavanju timova sa servera.');
      } finally {
        setLoading(false);
      }
    };

    fetchTimoviIIgraci();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Filtriranje timova na osnovu unetog naziva tima
  const filtriraniTimovi = timovi.filter(tim =>
    tim.naziv.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', width: '100vw', backgroundColor: '#f8fafc', margin: 0, display: 'flex' }} className="font-sans">
      
      {/* LEVI MENI (SIDEBAR) */}
      <div style={{ width: '260px', backgroundColor: '#ffffff', borderRight: '1px solid #e2e8f0', padding: '40px 24px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
        <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '40px', letterSpacing: '-0.02em', borderBottom: '2px solid #f1f5f9', paddingBottom: '16px' }}>
           Panel Uprave
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button 
            onClick={() => navigate('/home-tim')}
            style={{ width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', color: '#64748b', fontWeight: '600', fontSize: '15px', cursor: 'pointer' }}
          >
             Moj Sastav ({trenutniNazivTima})
          </button>
          <button 
            onClick={() => navigate('/timovi')}
            style={{ width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: '10px', border: 'none', backgroundColor: '#eff6ff', color: '#2563eb', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}
          >
             Svi Timovi
          </button>
        </nav>

        <button onClick={handleLogout} style={{ backgroundColor: '#fef2f2', color: '#dc2626', fontWeight: '700', padding: '12px', borderRadius: '10px', border: '1px solid #fee2e2', cursor: 'pointer', fontSize: '14px' }}>
          Odjavi se
        </button>
      </div>

      {/* GLAVNI SADRŽAJ DESNO */}
      <div style={{ flex: 1, padding: '40px 48px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: '100%', maxWidth: '1100px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0', padding: '48px', boxSizing: 'border-box' }}>
          
          <div style={{ marginBottom: '40px', borderBottom: '2px solid #f1f5f9', paddingBottom: '24px' }}>
            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.03em' }}>
              Pregled svih timova
            </h1>
            <p style={{ fontSize: '15px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>
              
            </p>
          </div>

          {error && (
            <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '16px', borderRadius: '12px', border: '1px solid #fee2e2', fontSize: '14px', fontWeight: '500', marginBottom: '24px' }}>
              {error}
            </div>
          )}

          {/* INPUT POLJE ZA PRETRAGU */}
          {!loading && !error && timovi.length > 0 && (
            <div style={{ marginBottom: '24px', width: '100%' }}>
              <input
                type="text"
                placeholder=" Pretraži tim po nazivu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  fontSize: '15px',
                  fontWeight: '500',
                  color: '#334155',
                  backgroundColor: '#f8fafc',
                  border: '2px solid #e2e8f0',
                  borderRadius: '12px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'all 0.2s ease-in-out'
                }}
              />
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', fontSize: '16px', color: '#64748b', fontWeight: '500' }}>
              Učitavanje spiska timova...
            </div>
          ) : timovi.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', fontSize: '16px', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '16px' }}>
              Nema registrovanih timova u bazi podataka.
            </div>
          ) : filtriraniTimovi.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', fontSize: '16px', color: '#64748b', fontWeight: '500' }}>
              Nema timova koji se poklapaju sa terminom pretrage.
            </div>
          ) : (
            <div style={{ width: '100%', overflowX: 'auto', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '15px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>ID</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Naziv Tima</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Država</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Godina Osnivanja</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Korisničko Ime</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569', minWidth: '220px' }}>Igrači u timu (Sastav)</th>
                  </tr>
                </thead>
                <tbody>
                  {filtriraniTimovi.map((tim, index) => (
                    <tr key={tim.timId} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: index % 2 === 0 ? '#ffffff' : '#fcfdfe' }}>
                      <td style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600' }}>{tim.timId}</td>
                      <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '700' }}>{tim.naziv}</td>
                      <td style={{ padding: '16px 20px', color: '#334155', fontWeight: '500' }}>{tim.drzava}</td>
                      <td style={{ padding: '16px 20px', color: '#475569' }}>{tim.godinaOsnivanja}.</td>
                      <td style={{ padding: '16px 20px', color: '#64748b', fontFamily: 'monospace' }}>@{tim.username}</td>
                      <td style={{ padding: '16px 20px' }}>
                        
                        {/* COMBO BOX (PADAUĆI MENI) ZA IGRAČE TIMA */}
                        {tim.loadingIgraci ? (
                          <span style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>Učitavanje igrača...</span>
                        ) : tim.igraci.length === 0 ? (
                          <select disabled style={{ width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc', color: '#94a3b8', fontSize: '14px', outline: 'none' }}>
                            <option>Nema igrača u timu</option>
                          </select>
                        ) : (
                          <select 
                            style={{ 
                              width: '100%', 
                              padding: '10px 12px', 
                              border: '2px solid #cbd5e1', 
                              borderRadius: '8px', 
                              backgroundColor: '#ffffff', 
                              color: '#334155', 
                              fontSize: '14px', 
                              fontWeight: '600',
                              outline: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="">Prikaži igrače ({tim.igraci.length})</option>
                            {tim.igraci.map(igrac => (
                              <option key={igrac.igracId} value={igrac.igracId}>
                                {igrac.ime} {igrac.prezime}
                              </option>
                            ))}
                          </select>
                        )}

                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}