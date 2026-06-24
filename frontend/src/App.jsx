import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { Shield, Key, BookOpen, Play, Code } from 'lucide-react';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import SetupGuide from './pages/SetupGuide';
import Playground from './pages/Playground';

function App() {
  return (
    <Router>
      <div className="app-container">
        {/* Sidebar */}
        <nav className="sidebar glass-panel" style={{ borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}>
          <div className="flex items-center gap-2 mb-8" style={{ padding: '0 0.5rem' }}>
            <Shield size={28} color="var(--primary)" />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Encrypt Engine</h2>
          </div>

          <div className="flex-col">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              <BookOpen size={20} />
              How it Works
            </NavLink>
            <NavLink to="/setup" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Code size={20} />
              Setup Guide
            </NavLink>
            <NavLink to="/playground" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Play size={20} />
              Playground
            </NavLink>
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Key size={20} />
              Admin Dashboard
            </NavLink>
          </div>
          
          <div style={{ marginTop: 'auto', padding: '1rem 0.5rem', opacity: 0.6, fontSize: '0.8rem' }}>
            v1.0.0 &bull; Secure Mode
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/setup" element={<SetupGuide />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
