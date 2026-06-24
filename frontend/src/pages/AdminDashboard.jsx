import { useState, useEffect } from 'react';
import { Key, Plus, Trash2, ShieldAlert, Activity, Calendar, Server, RefreshCw, FileText, Unlock, Lock } from 'lucide-react';

export default function AdminDashboard() {
  const [adminSecret, setAdminSecret] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('keys'); // 'keys' or 'logs'
  
  const [projectName, setProjectName] = useState('');
  const [newKey, setNewKey] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [apiKeys, setApiKeys] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [fetchingData, setFetchingData] = useState(false);

  const fetchKeys = async () => {
    try {
      const res = await fetch('/admin/api-keys', { headers: { 'X-Admin-Secret': adminSecret } });
      const data = await res.json();
      if (res.ok && data.success) {
        setApiKeys(data.data);
      } else {
        setError(data.error || 'Failed to fetch API keys');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch('/admin/audit-logs', { headers: { 'X-Admin-Secret': adminSecret } });
      const data = await res.json();
      if (res.ok && data.success) {
        setAuditLogs(data.data);
      } else {
        setError(data.error || 'Failed to fetch audit logs');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const refreshData = async () => {
    setFetchingData(true);
    setError(null);
    if (activeTab === 'keys') {
      await fetchKeys();
    } else {
      await fetchLogs();
    }
    setFetchingData(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated, activeTab]);

  const handleAuthenticate = (e) => {
    e.preventDefault();
    if (adminSecret.trim()) {
      setIsAuthenticated(true);
      setError(null);
    }
  };

  const handleCreateKey = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/admin/api-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Secret': adminSecret
        },
        body: JSON.stringify({ projectName })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNewKey(data.data);
        setProjectName('');
        fetchKeys();
      } else {
        setError(data.error || 'Failed to create API key');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (keyId) => {
    if (!confirm('Are you sure you want to block this key? Any requests using it will fail.')) return;
    try {
      const res = await fetch(`/admin/api-keys/${keyId}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Secret': adminSecret }
      });
      const data = await res.json();
      if (res.ok && data.success) fetchKeys();
      else setError(data.error || 'Failed to block key');
    } catch (err) { setError(err.message); }
  };

  const handleUnblock = async (keyId) => {
    if (!confirm('Are you sure you want to restore access to this key?')) return;
    try {
      const res = await fetch(`/admin/api-keys/${keyId}/unblock`, {
        method: 'POST',
        headers: { 'X-Admin-Secret': adminSecret }
      });
      const data = await res.json();
      if (res.ok && data.success) fetchKeys();
      else setError(data.error || 'Failed to unblock key');
    } catch (err) { setError(err.message); }
  };

  if (!isAuthenticated) {
    return (
      <div className="animate-fade-in flex-col items-center justify-center" style={{ minHeight: '60vh' }}>
        <div className="glass-panel" style={{ padding: '3rem', maxWidth: '400px', width: '100%', textAlign: 'center' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <ShieldAlert size={32} color="var(--danger)" />
          </div>
          <h2 style={{ marginTop: 0 }}>Admin Access</h2>
          <p>Please enter the Admin Secret configured in your `.env` file to access the dashboard.</p>
          
          <form onSubmit={handleAuthenticate}>
            <div className="input-group text-left">
              <label className="input-label">Admin Secret</label>
              <input 
                type="password" 
                className="input-field" 
                value={adminSecret} 
                onChange={(e) => setAdminSecret(e.target.value)}
                placeholder="Enter secret..."
                required
              />
            </div>
            <button type="submit" className="btn btn-primary w-full">Authenticate</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1>Admin Dashboard</h1>
          <p style={{ marginBottom: 0 }}>Monitor requests and manage API keys</p>
        </div>
        <button className="btn btn-secondary" onClick={() => { setIsAuthenticated(false); setAdminSecret(''); }}>
          Lock Dashboard
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <button 
          className={`btn ${activeTab === 'keys' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('keys')}
        >
          <Key size={18} /> API Keys
        </button>
        <button 
          className={`btn ${activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('logs')}
        >
          <FileText size={18} /> Audit Logs
        </button>
      </div>

      <div className="glass-panel mb-8" style={{ padding: '2rem' }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            {activeTab === 'keys' ? <Server size={24} color="var(--primary)" /> : <Activity size={24} color="var(--primary)" />}
            <h3 style={{ margin: 0 }}>{activeTab === 'keys' ? 'Connected Projects & Keys' : 'Recent Encryption Activity'}</h3>
          </div>
          <button className="btn btn-secondary" onClick={refreshData} disabled={fetchingData} style={{ padding: '0.5rem 1rem' }}>
            <RefreshCw size={16} className={fetchingData ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          {activeTab === 'keys' ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Project</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Key Prefix</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Status</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Usage</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Created</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {apiKeys.length === 0 ? (
                  <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No API keys found.</td></tr>
                ) : (
                  apiKeys.map(key => (
                    <tr key={key.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem', fontWeight: 500 }}>{key.projectName}</td>
                      <td style={{ padding: '1rem' }}><code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{key.prefix}••••••••</code></td>
                      <td style={{ padding: '1rem' }}>
                        <span className={`status-badge ${key.isActive ? 'active' : 'inactive'}`}>
                          {key.isActive ? 'Active' : 'Blocked'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{key.requestCount} reqs</td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(key.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}>
                        {key.isActive ? (
                          <button className="btn btn-danger" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }} onClick={() => handleRevoke(key.id)}>
                            <Lock size={16} /> Block
                          </button>
                        ) : (
                          <button className="btn btn-primary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', background: 'var(--success)', borderColor: 'var(--success)' }} onClick={() => handleUnblock(key.id)}>
                            <Unlock size={16} /> Unblock
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Timestamp</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Project (Prefix)</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Action</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>Context (AAD)</th>
                  <th style={{ padding: '1rem', fontWeight: 500 }}>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.length === 0 ? (
                  <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No audit logs available.</td></tr>
                ) : (
                  auditLogs.map(log => (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                      <td style={{ padding: '1rem' }}>
                        <div>{log.projectName || 'Unknown'}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{log.keyPrefix}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span className={`status-badge ${log.action === 'encrypt' ? 'active' : ''}`} style={{ background: log.action === 'decrypt' ? 'rgba(59,130,246,0.1)' : undefined, color: log.action === 'decrypt' ? '#3b82f6' : undefined, border: log.action === 'decrypt' ? '1px solid rgba(59,130,246,0.2)' : undefined }}>
                          {log.action.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {log.context ? <code style={{ fontSize: '0.85rem' }}>{log.context}</code> : <span style={{ color: 'var(--text-muted)' }}>N/A</span>}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{log.ipAddress || 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {activeTab === 'keys' && (
        <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div className="flex items-center gap-3 mb-6">
              <Key size={24} color="var(--primary)" />
              <h3 style={{ margin: 0 }}>Create New API Key</h3>
            </div>
            <form onSubmit={handleCreateKey}>
              <div className="input-group">
                <label className="input-label">Project Name</label>
                <input type="text" className="input-field" value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g., prod-billing-service" required />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}><Plus size={18} /> {loading ? 'Creating...' : 'Generate API Key'}</button>
            </form>

            {newKey && (
              <div className="mt-8 p-4" style={{ background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <ShieldAlert size={18} color="var(--warning)" />
                  <strong style={{ color: 'var(--success)' }}>Key Generated Successfully!</strong>
                </div>
                <p style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>Please copy this key immediately. You will not be able to see it again.</p>
                <div className="code-block" style={{ padding: '1rem' }}>
                  <code style={{ wordBreak: 'break-all' }}>{newKey.apiKey}</code>
                  <button className="copy-btn" onClick={() => navigator.clipboard.writeText(newKey.apiKey)} title="Copy to clipboard">Copy</button>
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3>API Key Security</h3>
            <p style={{ fontSize: '0.95rem' }}>Encrypt Engine uses a highly secure Key Encryption approach:</p>
            <ul style={{ color: 'var(--text-muted)', fontSize: '0.95rem', paddingLeft: '1.5rem', marginBottom: '1.5rem', lineHeight: 1.8 }}>
              <li>When you create a key, a 256-bit Data Encryption Key (DEK) is generated.</li>
              <li>The API Key acts as authentication to access this DEK.</li>
              <li>API Keys are hashed using bcrypt before storage. The plain key is never stored.</li>
              <li>DEKs are encrypted using the Master Key before storage.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
