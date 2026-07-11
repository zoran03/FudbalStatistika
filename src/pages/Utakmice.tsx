import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../api/apiService';
import { type UtakmicaDto, type IgracDto } from '../types'; // Prilagodi putanju do interfejsa

// Interfejsi koje si prosledio
export interface CreateStatistikaIgracaDto {
  golovi: number;
  asistencije: number;
  karton: string;
  igracUtakmice: boolean;
  igracId: number;
  utakmicaId: number;
}

export interface UpdateStatistikaIgracaDto {
  golovi?: number;
  asistencije?: number;
  karton?: string;
  igracUtakmice?: boolean;
}

// Lokalni interfejs koji mapira sačuvani ID statistike iz baze za svakog izabranog igrača
interface SelektovaneStatistike {
  [igracId: number]: {
    statistikaId: number;
    golovi: number;
    asistencije: number;
    karton: string;
    igracUtakmice: boolean;
  };
}

export default function Utakmice() {
  const [utakmice, setUtakmice] = useState<UtakmicaDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State-ovi za modal utakmice
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selektovanaUtakmica, setSelektovanaUtakmica] = useState<UtakmicaDto | null>(null);
  const [igraci, setIgraci] = useState<IgracDto[]>([]);
  const [loadingIgraci, setLoadingIgraci] = useState(false);
  
  // State koji prati kreirane statistike na modalu
  const [statistikeMap, setStatistikeMap] = useState<SelektovaneStatistike>({});

  const navigate = useNavigate();
  const nazivTima = localStorage.getItem('nazivTima') || 'Moj Tim';
  const timIdRaw = localStorage.getItem('timId');

  // Dobavljanje svih utakmica sa servera
  const fetchUtakmice = async () => {
    try {
      setLoading(true);
      const data = await apiService.utakmice.getAll();
      setUtakmice(data);
    } catch (err: any) {
      console.error(err);
      setError('Greška pri učitavanju spiska utakmica. Proverite vezu sa serverom.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUtakmice();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Otvaranje modala za igru i dovlačenje igrača ulogovanog tima
  const handleIgrajKlik = async (utakmica: UtakmicaDto) => {
    setSelektovanaUtakmica(utakmica);
    setIsModalOpen(true);
    setStatistikeMap({}); // Resetujemo mapu selektovanih za novu utakmicu
    
    if (!timIdRaw) return;
    try {
      setLoadingIgraci(true);
      const data = await apiService.igraci.getByTim(parseInt(timIdRaw));
      setIgraci(data);
    } catch (err) {
      console.error('Greška pri učitavanju igrača za tim:', err);
    } finally {
      setLoadingIgraci(false);
    }
  };

  // Klik na dugme "Biraj" -> Kreira se objekat statistike na serveru sa nulama
  const handleBirajIgraca = async (igracId: number) => {
    if (!selektovanaUtakmica) return;

    const pocetnaStatistika: CreateStatistikaIgracaDto = {
      golovi: 0,
      asistencije: 0,
      karton: 'Nema',
      igracUtakmice: false,
      igracId: igracId,
      utakmicaId: selektovanaUtakmica.utakmicaId
    };

    try {
      const kreiranaStatistika = await apiService.statistikeIgraca.create(pocetnaStatistika);
      
      setStatistikeMap(prev => ({
        ...prev,
        [igracId]: {
          statistikaId: kreiranaStatistika.statistikaIgracaId,
          golovi: 0,
          asistencije: 0,
          karton: 'Nema',
          igracUtakmice: false
        }
      }));
    } catch (err) {
      console.error('Greška pri kreiranju statistike igrača:', err);
      alert('Nije uspelu kreiranje statistike za igrača.');
    }
  };

  // Funkcija koja reaguje na promenu bilo kog polja i odmah okida update na serveru
  const handleUpdatePolja = async (igracId: number, polje: keyof UpdateStatistikaIgracaDto, vrednost: any) => {
    const trenutnaStatistika = statistikeMap[igracId];
    if (!trenutnaStatistika) return;

    const azuriraniPodaci: UpdateStatistikaIgracaDto = {
      [polje]: vrednost
    };

    try {
      await apiService.statistikeIgraca.update(trenutnaStatistika.statistikaId, azuriraniPodaci);

      setStatistikeMap(prev => ({
        ...prev,
        [igracId]: {
          ...prev[igracId],
          [polje]: vrednost
        }
      }));
    } catch (err) {
      console.error('Greška pri ažuriranju statistike:', err);
    }
  };

  // NOVA FUNKCIJA: Pokretanje utakmice iz modala (Trigger: Start -> prelazi u Live)
  const handlePokreniUtakmicu = async () => {
    if (!selektovanaUtakmica) return;

    try {
      await apiService.utakmice.update(selektovanaUtakmica.utakmicaId, {
        status: 'Start'
      });
      alert('Utakmica je uspešno počela! Status je promenjen u Live.');
      fetchUtakmice(); // Osvežavamo tabelu u pozadini
      
      // Ažuriramo i lokalni objekat selektovane utakmice da se UI u modalu svesno promeni ako zatreba
      setSelektovanaUtakmica(prev => prev ? { ...prev, status: 'Live' } : null);
    } catch (err: any) {
      console.error('Greška pri pokretanju utakmice:', err);
      const poruka = err.response?.data?.Error || 'Nije dozvoljeno pokretanje utakmice u ovom stanju.';
      alert(`Greška: ${poruka}`);
    }
  };

  // NOVA FUNKCIJA: Otkazivanje utakmice direktno iz tabele (Trigger: Cancel -> prelazi u Cancelled)
  const handleOtkaziUtakmicu = async (utakmicaId: number) => {
    if (!window.confirm('Da li ste sigurni da želite da otkažete ovu utakmicu?')) return;

    try {
      await apiService.utakmice.update(utakmicaId, {
        status: 'Cancel'
      });
      alert('Utakmica je otkazana.');
      fetchUtakmice();
    } catch (err: any) {
      console.error('Greška pri otkazivanju utakmice:', err);
      const poruka = err.response?.data?.Error || 'Nije dozvoljeno otkazivanje utakmice u ovom stanju.';
      alert(`Greška: ${poruka}`);
    }
  };

  // Funkcija za završetak utakmice klikom na dugme "Kraj" (Trigger: Finish -> prelazi u Finished)
  const handleZavrsiUtakmicu = async () => {
    if (!selektovanaUtakmica) return;

    let maksGolova = -1;
    let igracUtakmiceId: number | null = null;
    let imeIgracaUtakmice = 'Niko';

    Object.keys(statistikeMap).forEach(idStr => {
      const igracId = parseInt(idStr);
      const stat = statistikeMap[igracId];
      
      if (stat.golovi > maksGolova) {
        maksGolova = stat.golovi;
        igracUtakmiceId = igracId;
      }
    });

    if (igracUtakmiceId !== null) {
      const pronadjeniIgrac = igraci.find(i => i.igracId === igracUtakmiceId);
      if (pronadjeniIgrac) {
        imeIgracaUtakmice = `${pronadjeniIgrac.ime} ${pronadjeniIgrac.prezime}`;
      }

      try {
        const trenutnaStatistika = statistikeMap[igracUtakmiceId];
        await apiService.statistikeIgraca.update(trenutnaStatistika.statistikaId, { igracUtakmice: true });
      } catch (err) {
        console.error('Greška pri ažuriranju igrača utakmice na serveru:', err);
      }
    }

    try {
      // PROMENJENO: Šaljemo trigger 'Finish' umesto fiksnog stringa 'Odigrana'
      await apiService.utakmice.update(selektovanaUtakmica.utakmicaId, {
        status: 'Finish'
      });
      
      setIsModalOpen(false);
      setSelektovanaUtakmica(null);
      setStatistikeMap({});
      
      alert(`Utakmica je uspešno završena!\nIgrač utakmice: ${imeIgracaUtakmice} (${maksGolova} gol/a)`);
      fetchUtakmice();
    } catch (err: any) {
      console.error('Greška pri ažuriranju statusa utakmice:', err);
      const poruka = err.response?.data?.Error || 'Nije dozvoljen završetak utakmice u ovom stanju.';
      alert(`Greška: ${poruka}`);
    }
  };

  const formatirajDatum = (dateString: string) => {
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return dateString;
      return d.toLocaleDateString('sr-RS', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'finished' || s === 'zavrseno' || s === 'odigrana') {
      return { backgroundColor: '#e2fbe8', color: '#1e7e34' };
    }
    if (s === 'live' || s === 'u toku') {
      return { backgroundColor: '#fff3cd', color: '#856404' };
    }
    if (s === 'cancelled' || s === 'otkazano') {
      return { backgroundColor: '#fef2f2', color: '#dc2626' };
    }
    return { backgroundColor: '#eff6ff', color: '#2563eb' }; // Scheduled / Predstojeće
  };

  return (
    <div 
      style={{
        minHeight: '100vh',
        width: '100vw',
        backgroundColor: '#f8fafc',
        margin: 0,
        display: 'flex',
        boxSizing: 'border-box'
      }}
      className="font-sans"
    >
      
      {/* BOČNI NAVIGACIONI MENI (SIDEBAR) */}
      <div 
        style={{ 
          width: '260px', 
          backgroundColor: '#ffffff', 
          borderRight: '1px solid #e2e8f0', 
          padding: '40px 24px', 
          display: 'flex', 
          flexDirection: 'column', 
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '32px', letterSpacing: '-0.02em' }}>
          Navigacija
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button 
            onClick={() => navigate('/home-tim')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: '12px 16px', 
              borderRadius: '10px', 
              border: 'none', 
              backgroundColor: 'transparent', 
              color: '#475569', 
              fontWeight: '600', 
              fontSize: '15px', 
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            Igrači
          </button>

          <button 
            onClick={() => navigate('/utakmice')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: '12px 16px', 
              borderRadius: '10px', 
              border: 'none', 
              backgroundColor: '#eff6ff', 
              color: '#2563eb', 
              fontWeight: '700', 
              fontSize: '15px', 
              cursor: 'pointer' 
            }}
          >
            Utakmice
          </button>

          <button 
            onClick={() => navigate('/timovi')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: '12px 16px', 
              borderRadius: '10px', 
              border: 'none', 
              backgroundColor: 'transparent', 
              color: '#475569', 
              fontWeight: '600', 
              fontSize: '15px', 
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            Timovi
          </button>
        </nav>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: '#fef2f2',
            color: '#dc2626',
            fontWeight: '700',
            padding: '12px',
            borderRadius: '10px',
            border: '1px solid #fee2e2',
            cursor: 'pointer',
            fontSize: '14px',
            textAlign: 'center'
          }}
        >
          Odjavi se
        </button>
      </div>

      {/* DESNI DEO - GLAVNI SADRŽAJ */}
      <div 
        style={{ 
          flex: 1, 
          padding: '40px 48px', 
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <div 
          style={{
            width: '100%',
            maxWidth: '1100px',
            backgroundColor: '#ffffff',
            borderRadius: '24px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e2e8f0',
            padding: '48px',
            boxSizing: 'border-box'
          }}
        >
          <div 
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '40px',
              borderBottom: '2px solid #f1f5f9',
              paddingBottom: '24px'
            }}
          >
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.03em' }}>
                Raspored utakmica
              </h1>
              <p style={{ fontSize: '15px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>
                Pregled predstojećih mečeva za {nazivTima}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '750', color: '#1e293b', margin: 0 }}>
              Sve utakmice ({utakmice.length})
            </h3>
          </div>

          {error && (
            <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '16px', borderRadius: '12px', border: '1px solid #fee2e2', fontSize: '14px', fontWeight: '500', marginBottom: '24px' }}>
              {error}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', fontSize: '16px', color: '#64748b', fontWeight: '500' }}>
              Učitavanje rasporeda utakmica...
            </div>
          ) : utakmice.length === 0 && !error ? (
            <div style={{ textAlign: 'center', padding: '60px', fontSize: '16px', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '16px' }}>
              Trenutno nema unetih utakmica u sistemu.
            </div>
          ) : (
            <div style={{ width: '100%', overflowX: 'auto', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '15px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>ID</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Takmičenje</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Stadion</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Datum i vreme</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Status</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569', textAlign: 'center' }}>Akcija</th>
                  </tr>
                </thead>
                <tbody>
                  {utakmice.map((utakmica, index) => {
                    const statusLower = utakmica.status ? utakmica.status.toLowerCase() : '';
                    // Onemogućavamo akcije ako je meč završen (Finished) ili otkazan (Cancelled)
                    const onemoguceno = statusLower === 'finished' || statusLower === 'cancelled' || statusLower === 'odigrano';
                    
                    return (
                      <tr 
                        key={utakmica.utakmicaId} 
                        style={{ 
                          borderBottom: '1px solid #f1f5f9',
                          backgroundColor: index % 2 === 0 ? '#ffffff' : '#fcfdfe'
                        }}
                      >
                        <td style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600' }}>{utakmica.utakmicaId}</td>
                        <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '600' }}>{utakmica.takmicenje}</td>
                        <td style={{ padding: '16px 20px', color: '#334155' }}>{utakmica.stadion}</td>
                        <td style={{ padding: '16px 20px', color: '#334155' }}>{formatirajDatum(utakmica.datumIgranja)}</td>
                        <td style={{ padding: '16px 20px' }}>
                          <span 
                            style={{ 
                              padding: '6px 12px', 
                              borderRadius: '6px', 
                              fontSize: '13px', 
                              fontWeight: '700',
                              ...getStatusStyle(utakmica.status)
                            }}
                          >
                            {utakmica.status}
                          </span>
                        </td>
                        
                        <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button
                              onClick={() => handleIgrajKlik(utakmica)}
                              disabled={onemoguceno}
                              style={{
                                backgroundColor: onemoguceno ? '#94a3b8' : '#28a745',
                                color: '#ffffff',
                                fontWeight: '700',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                border: 'none',
                                cursor: onemoguceno ? 'not-allowed' : 'pointer',
                                fontSize: '13px',
                                boxShadow: onemoguceno ? 'none' : '0 2px 6px rgba(40, 167, 69, 0.15)'
                              }}
                            >
                              {statusLower === 'finished' || statusLower === 'odigrano' ? 'Odigrano' : statusLower === 'cancelled' ? 'Blokirano' : 'Igraj'}
                            </button>

                            <button
                              onClick={() => handleOtkaziUtakmicu(utakmica.utakmicaId)}
                              disabled={onemoguceno}
                              style={{
                                backgroundColor: onemoguceno ? '#cbd5e1' : '#dc2626',
                                color: onemoguceno ? '#94a3b8' : '#ffffff',
                                fontWeight: '700',
                                padding: '8px 12px',
                                borderRadius: '6px',
                                border: 'none',
                                cursor: onemoguceno ? 'not-allowed' : 'pointer',
                                fontSize: '13px'
                              }}
                            >
                              Otkaži
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* MODAL ZA UNOS STATISTIKE TOKOM UTAKMICE */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ width: '100%', maxWidth: '900px', maxHeight: '85vh', overflowY: 'auto', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0', padding: '40px', boxSizing: 'border-box' }}>
            
            <div style={{ marginBottom: '24px', textAlign: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0' }}>Uživo praćenje utakmice</h2>
              <p style={{ fontSize: '15px', color: '#4b5563', margin: 0, fontWeight: '600' }}>
                {selektovanaUtakmica?.takmicenje} ({selektovanaUtakmica?.stadion})
              </p>
              <div style={{ marginTop: '10px' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', padding: '4px 10px', borderRadius: '6px', ...getStatusStyle(selektovanaUtakmica?.status || '') }}>
                  Trenutni status: {selektovanaUtakmica?.status}
                </span>
              </div>
            </div>

            {loadingIgraci ? (
              <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>Učitavanje sastava tima...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#1e293b', fontSize: '16px', fontWeight: '700' }}>Izaberi igrače i vodi statistiku:</h4>
                
                {igraci.map((igrac) => {
                  const isSelected = !!statistikeMap[igrac.igracId];
                  const stat = statistikeMap[igrac.igracId];

                  return (
                    <div 
                      key={igrac.igracId} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        padding: '14px 20px', 
                        backgroundColor: isSelected ? '#f0fdf4' : '#f8fafc', 
                        borderRadius: '12px',
                        border: isSelected ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                        gap: '16px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ flex: '1', minWidth: '150px' }}>
                        <div style={{ fontWeight: '700', color: '#0f172a' }}>{igrac.ime} {igrac.prezime}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>{igrac.pozicija}</div>
                      </div>

                      {!isSelected ? (
                        <button
                          type="button"
                          onClick={() => handleBirajIgraca(igrac.igracId)}
                          style={{
                            backgroundColor: '#2563eb',
                            color: '#ffffff',
                            fontWeight: '700',
                            padding: '6px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                        >
                          Biraj
                        </button>
                      ) : (
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Golovi</span>
                            <input 
                              type="number" 
                              min="0"
                              value={stat.golovi} 
                              onChange={(e) => handleUpdatePolja(igrac.igracId, 'golovi', parseInt(e.target.value) || 0)}
                              style={{ width: '50px', padding: '4px', textAlign: 'center', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Asist</span>
                            <input 
                              type="number" 
                              min="0"
                              value={stat.asistencije} 
                              onChange={(e) => handleUpdatePolja(igrac.igracId, 'asistencije', parseInt(e.target.value) || 0)}
                              style={{ width: '50px', padding: '4px', textAlign: 'center', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Karton</span>
                            <select
                              value={stat.karton}
                              onChange={(e) => handleUpdatePolja(igrac.igracId, 'karton', e.target.value)}
                              style={{ padding: '4px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: '#fff' }}
                            >
                              <option value="Nema">Nema</option>
                              <option value="Zuti">Žuti</option>
                              <option value="Crveni">Crveni</option>
                            </select>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Igrac ut.</span>
                            <input 
                              type="checkbox" 
                              checked={stat.igracUtakmice} 
                              onChange={(e) => handleUpdatePolja(igrac.igracId, 'igracUtakmice', e.target.checked)}
                              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* AKCIONI DUGMIĆI NA MODALU */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
              <div>
                {/* Dugme Pokreni meč se prikazuje samo ako utakmica još uvek nije LIVE */}
                {selektovanaUtakmica?.status !== 'Live' && (
                  <button 
                    type="button" 
                    onClick={handlePokreniUtakmicu} 
                    style={{ 
                      backgroundColor: '#22c55e', 
                      color: '#ffffff', 
                      fontWeight: '700', 
                      padding: '12px 24px', 
                      borderRadius: '10px', 
                      border: 'none', 
                      fontSize: '15px', 
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(34, 197, 94, 0.2)',
                      marginRight: '10px'
                    }}
                  >
                    ▶️ Pokreni meč
                  </button>
                )}

                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  style={{ 
                    backgroundColor: '#cbd5e1', 
                    color: '#334155', 
                    fontWeight: '700', 
                    padding: '12px 24px', 
                    borderRadius: '10px', 
                    border: 'none', 
                    fontSize: '15px', 
                    cursor: 'pointer'
                  }}
                >
                  Zatvori
                </button>
              </div>

              <button 
                type="button" 
                onClick={handleZavrsiUtakmicu} 
                style={{ 
                  backgroundColor: '#dc2626', 
                  color: '#ffffff', 
                  fontWeight: '700', 
                  padding: '12px 30px', 
                  borderRadius: '10px', 
                  border: 'none', 
                  fontSize: '15px', 
                  cursor: 'pointer', 
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)' 
                }}
              >
                🏁 Kraj
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}