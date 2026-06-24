import { useState, useEffect, useRef } from 'react';
import { Shield, Lock, Database, Key, Code, ArrowRight, RefreshCw, EyeOff, FileDigit } from 'lucide-react';

// Helper to generate random hex strings
const randomHex = (len) => [...Array(len)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
// Helper to generate base64-looking strings
const randomB64 = (len) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  return [...Array(len)].map(() => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
};

export default function Home() {
  const [step, setStep] = useState(0);
  const [inputValue, setInputValue] = useState("");
  
  // Stored state for the visualization
  const [plaintext, setPlaintext] = useState("");
  const [dek, setDek] = useState("");
  const [ciphertext, setCiphertext] = useState("");
  const [wrappedDek, setWrappedDek] = useState("");
  const [isScrambling, setIsScrambling] = useState(false);

  // Scramble effect state
  const [displayDek, setDisplayDek] = useState("");
  const [displayCipher, setDisplayCipher] = useState("");
  const [displayWrappedDek, setDisplayWrappedDek] = useState("");

  const startVisualizer = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    setPlaintext(inputValue);
    setStep(1); // Move to transit step
  };

  const handleNextStep = () => {
    if (step === 1) {
      // Transition to Step 2: Generate DEK
      setStep(2);
      setIsScrambling(true);
      const finalDek = randomHex(32);
      setDek(finalDek);
      scrambleString(finalDek, setDisplayDek, () => setIsScrambling(false));
    } else if (step === 2) {
      // Transition to Step 3: Encrypt Data
      setStep(3);
      setIsScrambling(true);
      const finalCipher = `U2FsdGVkX1${randomB64(32)}==`;
      setCiphertext(finalCipher);
      scrambleString(finalCipher, setDisplayCipher, () => setIsScrambling(false));
    } else if (step === 3) {
      // Transition to Step 4: Wrap DEK
      setStep(4);
      setIsScrambling(true);
      const finalWrap = `wrap_${randomHex(48)}`;
      setWrappedDek(finalWrap);
      scrambleString(finalWrap, setDisplayWrappedDek, () => setIsScrambling(false));
    } else if (step === 4) {
      // Transition to Step 5: Store
      setStep(5);
    }
  };

  const reset = () => {
    setStep(0);
    setInputValue("");
    setPlaintext("");
    setDek("");
    setCiphertext("");
    setWrappedDek("");
    setDisplayDek("");
    setDisplayCipher("");
    setDisplayWrappedDek("");
  };

  // Matrix-style scramble animation
  const scrambleString = (finalStr, setter, onComplete) => {
    let iterations = 0;
    const maxIterations = 20;
    const interval = setInterval(() => {
      setter(
        finalStr.split('').map((char, idx) => {
          if (idx < (iterations / maxIterations) * finalStr.length) {
            return finalStr[idx];
          }
          return Math.random().toString(36).charAt(2);
        }).join('')
      );
      iterations++;
      if (iterations >= maxIterations) {
        clearInterval(interval);
        setter(finalStr);
        if (onComplete) onComplete();
      }
    }, 50);
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '4rem', height: '100%' }}>
      
      {/* Title Area */}
      <div className="text-center mb-8">
        <h1 style={{ fontSize: '3rem', background: 'linear-gradient(90deg, #3b82f6, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
          Interactive Encryption
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>
          See exactly how your data is secured, layer by layer.
        </p>
      </div>

      <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden', minHeight: '550px', display: 'flex', flexDirection: 'column' }}>
        
        {/* Top Info Bar */}
        <div style={{ padding: '2rem', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ flex: 1 }}>
            {step === 0 && <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Step 0: Provide Secret Data</h2>}
            {step === 1 && <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Step 1: Data in Transit (TLS)</h2>}
            {step === 2 && <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Step 2: DEK Generation</h2>}
            {step === 3 && <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Step 3: Data Encryption (AES-GCM)</h2>}
            {step === 4 && <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Step 4: Envelope Wrapping</h2>}
            {step === 5 && <h2 style={{ margin: 0, color: 'var(--text-main)' }}>Step 5: Secure Database Storage</h2>}
          </div>
          
          {step > 0 && (
            <div style={{ display: 'flex', gap: '1rem' }}>
               <button className="btn btn-secondary" onClick={reset}>
                <RefreshCw size={16} /> Reset
              </button>
              {step < 5 && (
                <button className="btn btn-primary" onClick={handleNextStep} disabled={isScrambling}>
                  Next Step <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* --- STEP 0: INPUT FORM --- */}
        {step === 0 && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem' }}>
             <form onSubmit={startVisualizer} style={{ width: '100%', maxWidth: '500px', textAlign: 'center' }}>
                <div style={{ marginBottom: '2rem' }}>
                  <EyeOff size={48} color="var(--primary)" style={{ margin: '0 auto', marginBottom: '1rem' }} />
                  <h3>What do you want to encrypt?</h3>
                  <p>Enter a password, API key, or personal message.</p>
                </div>
                <div className="input-group">
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. MySuperSecretPassword123" 
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    style={{ fontSize: '1.2rem', padding: '1rem', textAlign: 'center' }}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-full" style={{ padding: '1rem', fontSize: '1.1rem' }}>
                  Start Encryption <Lock size={18} style={{ marginLeft: '8px' }}/>
                </button>
             </form>
          </div>
        )}

        {/* --- STEP 1-5: VISUALIZATION --- */}
        {step > 0 && (
          <div style={{ flex: 1, padding: '4rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '1000px', justifyContent: 'space-between' }}>
              
              {/* Node 1: Your App */}
              <div className="flex-col items-center gap-2" style={{ zIndex: 2, width: '140px', textAlign: 'center' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', display: 'inline-flex' }}>
                  <Code size={32} />
                </div>
                <span style={{ fontWeight: 500, display: 'block', marginTop: '0.5rem' }}>Your App</span>
                <div style={{ marginTop: '1rem', background: 'rgba(0,0,0,0.5)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {plaintext}
                </div>
              </div>

              {/* Line 1 (App to Engine) */}
              <div style={{ flex: 1, height: '2px', background: 'var(--border-color)', position: 'relative', margin: '0 10px', top: '-30px' }}>
                {step === 1 && (
                  <div style={{ position: 'absolute', top: '50%', animation: 'move-across 2s linear forwards', color: 'var(--success)', transform: 'translateY(-50%)', zIndex: 10 }}>
                    <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap', fontSize: '0.85rem' }}>
                      <FileDigit size={16} /> "{plaintext}"
                    </div>
                  </div>
                )}
              </div>

              {/* Node 2: Encrypt Engine */}
              <div className="flex-col items-center gap-2" style={{ zIndex: 2, position: 'relative', width: '300px', textAlign: 'center' }}>
                <div style={{ 
                  background: 'var(--bg-dark)', 
                  padding: '1.5rem', 
                  borderRadius: '50%', 
                  border: `2px solid ${step >= 2 && step <= 4 ? 'var(--primary)' : 'rgba(255,255,255,0.1)'}`,
                  animation: step >= 2 && step <= 4 ? 'pulse-glow 2s infinite' : 'none',
                  transition: 'all 0.5s',
                  display: 'inline-flex'
                }}>
                  <Shield size={32} color={step >= 2 && step <= 4 ? "var(--primary)" : "var(--text-main)"} />
                </div>
                <span style={{ fontWeight: 500, display: 'block', marginTop: '0.5rem' }}>Encrypt Engine</span>

                {/* Master Key Dropdown */}
                <div style={{ 
                  position: 'absolute', 
                  top: '-90px', 
                  left: '50%', 
                  transform: 'translateX(-50%)',
                  opacity: step >= 4 ? 1 : 0,
                  transition: 'opacity 0.5s',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <div className="glass-panel" style={{ color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '8px', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                    <Key size={14} /> Master Key (.env)
                  </div>
                  <div style={{ height: '25px', width: '2px', background: 'var(--warning)', marginTop: '4px', animation: step === 4 && isScrambling ? 'float-down 0.5s infinite' : 'none' }} />
                </div>

                {/* Internal State Viewer */}
                <div className="glass-panel" style={{ marginTop: '1rem', width: '100%', padding: '1rem', textAlign: 'left', minHeight: '100px' }}>
                  
                  {step >= 2 && (
                    <div style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>DEK (Data Encryption Key)</span>
                      <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: step === 4 ? 'var(--text-muted)' : 'var(--text-main)', wordBreak: 'break-all', transition: 'color 0.5s' }}>
                        {displayDek || <span style={{ opacity: 0.5 }}>Generating...</span>}
                      </div>
                    </div>
                  )}

                  {step >= 3 && (
                    <div style={{ marginBottom: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '1px' }}>Ciphertext</span>
                      <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', wordBreak: 'break-all' }}>
                        {displayCipher || <span style={{ opacity: 0.5 }}>Encrypting...</span>}
                      </div>
                    </div>
                  )}

                  {step >= 4 && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '1px' }}>Wrapped DEK</span>
                      <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', wordBreak: 'break-all' }}>
                        {displayWrappedDek || <span style={{ opacity: 0.5 }}>Wrapping...</span>}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Line 2 (Engine to DB) */}
              <div style={{ flex: 1, height: '2px', background: 'var(--border-color)', position: 'relative', margin: '0 10px', top: '-30px' }}>
                 {step === 5 && (
                  <div style={{ position: 'absolute', top: '50%', animation: 'move-across 2s linear forwards', color: 'var(--primary)', transform: 'translateY(-50%)', zIndex: 10 }}>
                    <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--success)' }}><Lock size={12} style={{ display: 'inline', marginRight: '4px'}}/> Ciphertext</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--warning)' }}><Lock size={12} style={{ display: 'inline', marginRight: '4px'}}/> Wrapped DEK</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Node 3: Database */}
              <div className="flex-col items-center gap-2" style={{ zIndex: 2, width: '180px', textAlign: 'center' }}>
                <div style={{ 
                  background: 'rgba(255,255,255,0.05)', 
                  padding: '1.5rem', 
                  borderRadius: '50%', 
                  border: `2px solid ${step === 5 ? 'var(--success)' : 'rgba(255,255,255,0.1)'}`,
                  transition: 'all 0.5s',
                  display: 'inline-flex'
                }}>
                  <Database size={32} color={step === 5 ? "var(--success)" : "currentColor"} />
                </div>
                <span style={{ fontWeight: 500, display: 'block', marginTop: '0.5rem' }}>Your Database</span>

                {/* Final DB State */}
                <div style={{ marginTop: '1rem', background: 'rgba(0,0,0,0.5)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', textAlign: 'left', opacity: step === 5 ? 1 : 0.3, transition: 'opacity 1s' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>id: 1</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--success)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>data: {ciphertext || '...'}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--warning)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>dek: {wrappedDek || '...'}</div>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>

    </div>
  );
}
