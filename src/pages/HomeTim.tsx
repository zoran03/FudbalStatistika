import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../api/apiService';
import { type IgracDto } from '../types'; // Prilagodi putanju ako ti je interface negde drugde

export default function HomeTim() {
  const [igraci, setIgraci] = useState<IgracDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  
  // Čitamo podatke o ulogovanom timu iz localStorage-a
  const timIdRaw = localStorage.getItem('timId');
  const nazivTima = localStorage.getItem('nazivTima') || 'Moj Tim';

  // DODAT STATE ZA PRETRAGU NA FRONTENDU
  const [searchTerm, setSearchTerm] = useState('');

  // State-ovi za modal za izmenu
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIgracId, setSelectedIgracId] = useState<number | null>(null);
  const [modalIme, setModalIme] = useState('');
  const [modalPrezime, setModalPrezime] = useState('');
  const [modalGodine, setModalGodine] = useState('');
  const [modalPozicija, setModalPozicija] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // NOVI STATE-OVI ZA MODAL STATISTIKE
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [activeIgracIme, setActiveIgracIme] = useState('');
  const [ukupnoGolova, setUkupnoGolova] = useState(0);
  const [ukupnoAsistencija, setUkupnoAsistencija] = useState(0);

  // Funkcija za dobavljanje igrača sa servera
  const fetchIgraci = async () => {
    if (!timIdRaw) return;
    try {
      setLoading(true);
      const data = await apiService.igraci.getByTim(parseInt(timIdRaw));
      setIgraci(data);
    } catch (err: any) {
      console.error(err);
      setError('Greška pri učitavanju spiska igrača. Proverite vezu sa serverom.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!timIdRaw) {
      setError('Nije pronađen ID tima. Molimo ulogujte se ponovo.');
      setLoading(false);
      return;
    }

    fetchIgraci();
  }, [timIdRaw]);

  // Logout funkcija koja čisti skladište i vraća na login
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Funkcije za upravljanje modalom za izmenu
  const openEditModal = (igrac: IgracDto) => {
    setSelectedIgracId(igrac.igracId);
    setModalIme(igrac.ime);
    setModalPrezime(igrac.prezime);
    setModalGodine(igrac.godine.toString());
    setModalPozicija(igrac.pozicija);
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeEditModal = () => {
    setIsModalOpen(false);
    setSelectedIgracId(null);
    setModalIme('');
    setModalPrezime('');
    setModalGodine('');
    setModalPozicija('');
    setModalError(null);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!selectedIgracId) return;
    if (!modalIme || !modalPrezime || !modalGodine || !modalPozicija) {
      setModalError('Sva polja su obavezna.');
      return;
    }

    type apiService = any;
    try {
      setModalLoading(true);
      
      await apiService.igraci.update(selectedIgracId, {
        ime: modalIme,
        prezime: modalPrezime,
        godine: parseInt(modalGodine),
        pozicija: modalPozicija,
        timNaziv: nazivTima
      });

      alert('Podaci o igraču su uspešno ažurirani!');
      closeEditModal();
      fetchIgraci();
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data) {
        setModalError(err.response.data.message || 'Greška pri izmeni igrača.');
      } else {
        setModalError('Nije moguće sačuvati izmene na serveru.');
      }
    } finally {
      setModalLoading(false);
    }
  };

  // Funkcija za brisanje sa potvrdom
  const handleDeleteClick = async (igracId: number, ime: string, prezime: string) => {
    const potvrdjeno = window.confirm(`Da li ste sigurni da želite da obrišete igrača ${ime} ${prezime}?`);
    
    if (potvrdjeno) {
      try {
        await apiService.igraci.delete(igracId);
        alert('Igrač je uspešno obrisan!');
        fetchIgraci(); // Osveži tabelu nakon brisanja
      } catch (err: any) {
        console.error(err);
        alert('Greška pri brisanju igrača. Proverite vezu sa serverom.');
      }
    }
  };

  // NOVE FUNKCIJE ZA UPRAVLJANJE STATISTIKOM
  const openStatsModal = async (igrac: IgracDto) => {
    setActiveIgracIme(`${igrac.ime} ${igrac.prezime}`);
    setUkupnoGolova(0);
    setUkupnoAsistencija(0);
    setStatsError(null);
    setStatsLoading(true);
    setIsStatsModalOpen(true);

    try {
      // Povlačenje svih objekata statistike za selektovanog igrača preko apiService
      const sveStatistike = await apiService.statistikeIgraca.getByIgrac(igrac.igracId);
      
      if (Array.isArray(sveStatistike)) {
        const golovi = sveStatistike.reduce((sum: number, s: any) => sum + (s.golovi || 0), 0);
        const asistencije = sveStatistike.reduce((sum: number, s: any) => sum + (s.asistencije || 0), 0);
        
        setUkupnoGolova(golovi);
        setUkupnoAsistencija(asistencije);
      }
    } catch (err: any) {
      console.error(err);
      setStatsError('Greška pri učitavanju statistike za igrača.');
    } finally {
      setStatsLoading(false);
    }
  };

  const closeStatsModal = () => {
    setIsStatsModalOpen(false);
    setActiveIgracIme('');
    setUkupnoGolova(0);
    setUkupnoAsistencija(0);
    setStatsError(null);
  };

  // LOGIKA ZA FILTRIRANJE IGRAČA NA FRONTENDU KROZ SEARCH TERM
  const filtriraniIgraci = igraci.filter(igrac => {
    const punoIme = `${igrac.ime} ${igrac.prezime}`.toLowerCase();
    const query = searchTerm.toLowerCase();
    return punoIme.includes(query);
  });

  return (
    <div 
      style={{
        minHeight: '100vh',
        width: '100vw',
        backgroundColor: '#f8fafc',
        margin: 0,
        display: 'flex', // Promenjeno u flex-row kako bi meni išao levo, a sadržaj desno
        boxSizing: 'border-box'
      }}
      className="font-sans"
    >
      
      {/* BOČNI NAVIGACIONI MENI (SIDEBAR) - Izvan glavne karte */}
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
          {/* Aktivna stranica na kojoj se trenutno nalaziš */}
          <button 
            onClick={() => navigate('/home-tim')} 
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
            Igrači
          </button>

          {/* Polje/Dugme koje vodi na stranicu Timovi */}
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

          {/* Polje/Dugme koje vodi na stranicu Utakmice */}
          <button 
            onClick={() => navigate('/utakmice')} 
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
            Utakmice
          </button>
        </nav>

        {/* Logout dugme pozicionirano na dnu menija */}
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

      {/* DESNI DEO - GLAVNI SADRŽAJ SA TVOJOM KARTOM I TABELOM */}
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
        {/* Tvoj glavni kontejner (bela karta) */}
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
          
          {/* Gornja kontrolna linija */}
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
                {nazivTima}
              </h1>
              <p style={{ fontSize: '15px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>
                Pregled i upravljanje sastavom fudbalskog kluba
              </p>
            </div>
          </div>

          {/* Akciona linija iznad tabele */}
          <div 
            style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '24px' 
            }}
          >
            <h3 style={{ fontSize: '20px', fontWeight: '750', color: '#1e293b', margin: 0 }}>
              Spisak igrača ({filtriraniIgraci.length})
            </h3>
            
            <button
              onClick={() => navigate('/create-igrac')}
              style={{
                backgroundColor: '#007bff',
                color: '#ffffff',
                fontWeight: '700',
                padding: '12px 24px',
                borderRadius: '10px',
                border: 'none',
                fontSize: '15px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0, 123, 255, 0.15)'
              }}
            >
              + Dodaj igrača
            </button>
          </div>

          {/* DODATO INPUT POLJE ZA LIVE SEARCH PRETRAGU */}
          <div style={{ marginBottom: '24px' }}>
            <input 
              type="text"
              placeholder=" Pretraži igrača po imenu ili prezimenu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '14px 20px',
                border: '2px solid #e2e8f0',
                borderRadius: '12px',
                fontSize: '15px',
                color: '#334155',
                outline: 'none',
                backgroundColor: '#f8fafc',
                transition: 'all 0.2s',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#007bff';
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.boxShadow = '0 0 0 4px rgba(0, 123, 255, 0.1)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>

          {error && (
            <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '16px', borderRadius: '12px', border: '1px solid #fee2e2', fontSize: '14px', fontWeight: '500', marginBottom: '24px' }}>
              {error}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', fontSize: '16px', color: '#64748b', fontWeight: '500' }}>
              Učitavanje spiska igrača...
            </div>
          ) : igraci.length === 0 && !error ? (
            <div style={{ textAlign: 'center', padding: '60px', fontSize: '16px', color: '#94a3b8', border: '2px dashed #e2e8f0', borderRadius: '16px' }}>
              Trenutno nema registrovanih igrača u ovom timu. Kliknite na "+ Dodaj igrača" iznad da unesete prvog.
            </div>
          ) : filtriraniIgraci.length === 0 ? (
            /* AKO JE UKUCAN TERM ALI NEMA POKLAPANJA */
            <div style={{ textAlign: 'center', padding: '40px', fontSize: '15px', color: '#64748b', border: '1px dashed #cbd5e1', borderRadius: '14px' }}>
              Nema pronađenih igrača za pojam "{searchTerm}".
            </div>
          ) : (
            /* Velika tabela sa igračima - SADA MAPIRA filtriraniIgraci */
            <div style={{ width: '100%', overflowX: 'auto', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '15px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>ID</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Ime</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Prezime</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Godine</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Pozicija</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569' }}>Tim</th>
                    {/* DODATO NOVO ZAGLAVLJE ZA STATISTIKU */}
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569', textAlign: 'center' }}>Statistika</th>
                    <th style={{ padding: '16px 20px', fontWeight: '700', color: '#475569', textAlign: 'center' }}>Akcije</th>
                  </tr>
                </thead>
                <tbody>
                  {filtriraniIgraci.map((igrac, index) => (
                    <tr 
                      key={igrac.igracId} 
                      style={{ 
                        borderBottom: '1px solid #f1f5f9',
                        backgroundColor: index % 2 === 0 ? '#ffffff' : '#fcfdfe'
                      }}
                    >
                      <td style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600' }}>{igrac.igracId}</td>
                      <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '600' }}>{igrac.ime}</td>
                      <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '600' }}>{igrac.prezime}</td>
                      <td style={{ padding: '16px 20px', color: '#334155' }}>{igrac.godine}</td>
                      <td style={{ padding: '16px 20px' }}>
                        <span 
                          style={{ 
                            backgroundColor: '#eff6ff', 
                            color: '#2563eb', 
                            padding: '6px 12px', 
                            borderRadius: '6px', 
                            fontSize: '13px', 
                            fontWeight: '700' 
                          }}
                        >
                          {igrac.pozicija}
                        </span>
                      </td>
                      <td style={{ padding: '16px 20px', color: '#64748b' }}>{igrac.timNaziv}</td>
                      
                      {/* DODATO NOVO POLJE SA DUGMETOM NA SAMOM KRAJU REDA (PRE AKCIJA) */}
                      <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                        <button
                          onClick={() => openStatsModal(igrac)}
                          style={{
                            backgroundColor: '#f0fdf4',
                            color: '#16a34a',
                            fontWeight: '700',
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: '1px solid #bbf7d0',
                            cursor: 'pointer',
                            fontSize: '13px'
                          }}
                        >
                          Pogledaj
                        </button>
                      </td>

                      <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                          <button
                            onClick={() => openEditModal(igrac)}
                            style={{
                              backgroundColor: '#f1f5f9',
                              color: '#0f172a',
                              fontWeight: '700',
                              padding: '8px 14px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              cursor: 'pointer',
                              fontSize: '13px'
                            }}
                          >
                            Izmeni
                          </button>

                          <button
                            onClick={() => handleDeleteClick(igrac.igracId, igrac.ime, igrac.prezime)}
                            style={{
                              backgroundColor: '#fef2f2',
                              color: '#dc2626',
                              fontWeight: '700',
                              padding: '8px 14px',
                              borderRadius: '6px',
                              border: '1px solid #fee2e2',
                              cursor: 'pointer',
                              fontSize: '13px'
                            }}
                          >
                            Obriši
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal za izmenu */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ width: '100%', maxWidth: '540px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0', padding: '48px', boxSizing: 'border-box' }}>
            <div style={{ marginBottom: '32px', textAlign: 'center' }}>
              <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>Izmeni podatke o igraču</h2>
              <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0, fontWeight: '500' }}>Ažurirajte profil izabranog člana tima.</p>
            </div>

            {modalError && (
              <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '14px', borderRadius: '12px', border: '1px solid #fee2e2', fontSize: '14px', fontWeight: '500', marginBottom: '24px' }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleUpdateSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>Ime</label>
                <input type="text" value={modalIme} onChange={(e) => setModalIme(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '2px solid #cbd5e1', borderRadius: '10px', fontSize: '15px', color: '#334155', outline: 'none' }} />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>Prezime</label>
                <input type="text" value={modalPrezime} onChange={(e) => setModalPrezime(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '2px solid #cbd5e1', borderRadius: '10px', fontSize: '15px', color: '#334155', outline: 'none' }} />
              </div>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
                <div style={{ flex: '1' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>Godine</label>
                  <input type="number" value={modalGodine} onChange={(e) => setModalGodine(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '2px solid #cbd5e1', borderRadius: '10px', fontSize: '15px', color: '#334155', outline: 'none' }} />
                </div>
                <div style={{ flex: '2' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>Pozicija</label>
                  <input type="text" value={modalPozicija} onChange={(e) => setModalPozicija(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '12px 14px', border: '2px solid #cbd5e1', borderRadius: '10px', fontSize: '15px', color: '#334155', outline: 'none' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px' }}>
                <button type="button" onClick={closeEditModal} style={{ flex: '1', backgroundColor: '#f1f5f9', color: '#64748b', fontWeight: '700', padding: '14px', borderRadius: '10px', border: 'none', fontSize: '15px', cursor: 'pointer' }}>Otkaži</button>
                <button type="submit" disabled={modalLoading} style={{ flex: '2', backgroundColor: '#007bff', color: '#ffffff', fontWeight: '700', padding: '14px', borderRadius: '10px', border: 'none', fontSize: '15px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0, 123, 255, 0.2)' }}>{modalLoading ? 'Čuvanje...' : 'Sačuvaj izmene'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NOVI MODAL ZA PRIKAZ UKUPNE STATISTIKE IGRAČA */}
      {isStatsModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '24px', boxSizing: 'border-box' }}>
          <div style={{ width: '100%', maxWidth: '450px', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 25px 60px rgba(0, 0, 0, 0.3)', border: '1px solid #e2e8f0', padding: '40px', boxSizing: 'border-box' }}>
            <div style={{ marginBottom: '24px', textAlign: 'center' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>Ukupna statistika</h2>
              <p style={{ fontSize: '15px', color: '#2563eb', margin: 0, fontWeight: '700' }}>{activeIgracIme}</p>
            </div>

            {statsError && (
              <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '14px', borderRadius: '12px', border: '1px solid #fee2e2', fontSize: '14px', fontWeight: '500', marginBottom: '20px', textAlign: 'center' }}>
                {statsError}
              </div>
            )}

            {statsLoading ? (
              <div style={{ textAlign: 'center', padding: '30px 0', fontSize: '15px', color: '#64748b', fontWeight: '500' }}>
                Učitavanje i računanje statistike...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700', color: '#475569' }}>Postignuti golovi:</span>
                  <span style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>{ukupnoGolova}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700', color: '#475569' }}>Ostvarene asistencije:</span>
                  <span style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a' }}>{ukupnoAsistencija}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', backgroundColor: '#eff6ff', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700', color: '#1e40af' }}>Ukupno učinak (G+A):</span>
                  <span style={{ fontSize: '22px', fontWeight: '800', color: '#1d4ed8' }}>{ukupnoGolova + ukupnoAsistencija}</span>
                </div>
              </div>
            )}

            <div style={{ display: 'flex' }}>
              <button type="button" onClick={closeStatsModal} style={{ flex: '1', backgroundColor: '#0f172a', color: '#ffffff', fontWeight: '700', padding: '14px', borderRadius: '10px', border: 'none', fontSize: '15px', cursor: 'pointer', textAlign: 'center' }}>
                Zatvori
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}