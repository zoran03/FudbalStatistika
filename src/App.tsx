import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Registracija from './pages/Registracija';
import HomeTim from './pages/HomeTim';
import CreateIgrac from './pages/CreateIgrac';
import Timovi from './pages/Timovi';
import Utakmice from './pages/Utakmice';
function App() {
  return (
    <Router>
      <Routes>
        {/* Početna ruta odmah šalje na Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Rute za autentifikaciju */}
        <Route path="/login" element={<Login />} />
        <Route path="/registracija" element={<Registracija />} />
        
        {/* Glavni radni panel ulogovanog tima */}
        <Route path="/home-tim" element={<HomeTim />} />
        <Route path="/create-igrac" element={<CreateIgrac />} />
        <Route path="/timovi" element={<Timovi />} />
        <Route path="/utakmice" element={<Utakmice />} />

        {/* Bilo koja nepostojeća ruta vraća na Login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
