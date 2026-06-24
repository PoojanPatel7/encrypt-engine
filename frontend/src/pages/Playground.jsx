import { useState } from 'react';
import { Play, ArrowRightLeft, ShieldAlert } from 'lucide-react';

export default function Playground() {
  const [apiKey, setApiKey] = useState('');
  const [context, setContext] = useState('test.context');
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleEncrypt = async () => {
    if (!apiKey || !plaintext || !context) {
      setError('API Key, Plaintext, and Context are required.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/v1/encrypt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey
        },
        body: JSON.stringify({ plaintext, context })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResult(data);
        setCiphertext(data.ciphertext);
      } else {
        setError(data.error || 'Encryption failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecrypt = async () => {
    if (!apiKey || !ciphertext || !context) {
      setError('API Key, Ciphertext, and Context are required.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/v1/decrypt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey
        },
        body: JSON.stringify({ ciphertext, context })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResult(data);
        setPlaintext(data.plaintext);
      } else {
        setError(data.error || 'Decryption failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <Play size={28} color="var(--primary)" />
        <h1 style={{ margin: 0 }}>Interactive Playground</h1>
      </div>
      <p>Test your API keys and the encryption endpoints live from your browser.</p>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          
          {/* Settings */}
          <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '2rem' }}>
            <h3>Configuration</h3>
            <div className="input-group">
              <label className="input-label">API Key</label>
              <input 
                type="password" 
                className="input-field" 
                value={apiKey} 
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="ee_..."
              />
            </div>
            <div className="input-group">
              <label className="input-label">Context (AAD)</label>
              <input 
                type="text" 
                className="input-field" 
                value={context} 
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g., users.email"
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Must be identical for encryption and decryption.</span>
            </div>
          </div>

          {/* Actions */}
          <div>
            <h3>Data</h3>
            <div className="input-group">
              <label className="input-label">Plaintext</label>
              <textarea 
                className="input-field" 
                rows="3"
                value={plaintext} 
                onChange={(e) => setPlaintext(e.target.value)}
                placeholder="Enter text to encrypt..."
              />
            </div>
            
            <div className="flex items-center justify-center gap-4 my-4">
              <button className="btn btn-primary" onClick={handleEncrypt} disabled={loading}>
                Encrypt
              </button>
              <ArrowRightLeft size={20} color="var(--text-muted)" />
              <button className="btn btn-secondary" onClick={handleDecrypt} disabled={loading}>
                Decrypt
              </button>
            </div>

            <div className="input-group">
              <label className="input-label">Ciphertext</label>
              <textarea 
                className="input-field" 
                rows="3"
                value={ciphertext} 
                onChange={(e) => setCiphertext(e.target.value)}
                placeholder="EE.v1.aes256gcm..."
              />
            </div>
          </div>
        </div>

        {/* Results */}
        {(result || error) && (
          <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--border-color)' }}>
            <h3>Result</h3>
            {error && (
              <div className="flex items-center gap-2 p-4" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', color: 'var(--danger)' }}>
                <ShieldAlert size={20} />
                <span>{error}</span>
              </div>
            )}
            
            {result && (
              <div className="code-block" style={{ margin: 0 }}>
                <pre style={{ margin: 0 }}>
                  <code>{JSON.stringify(result, null, 2)}</code>
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
