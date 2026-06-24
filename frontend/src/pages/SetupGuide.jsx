import { useState } from 'react';
import { Terminal, Code2 } from 'lucide-react';

export default function SetupGuide() {
  const [activeTab, setActiveTab] = useState('js');

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
  };

  const snippets = {
    js: `// Node.js / JavaScript
const EE_API = 'http://localhost:3100/api/v1';
const API_KEY = 'ee_your_api_key_here';

// Encrypt Data
async function encryptData(plaintext, context) {
  const res = await fetch(\`\${EE_API}/encrypt\`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY
    },
    body: JSON.stringify({ plaintext, context })
  });
  return await res.json();
}

// Decrypt Data
async function decryptData(ciphertext, context) {
  const res = await fetch(\`\${EE_API}/decrypt\`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY
    },
    body: JSON.stringify({ ciphertext, context })
  });
  return await res.json();
}`,
    python: `# Python 3
import requests

EE_API = 'http://localhost:3100/api/v1'
API_KEY = 'ee_your_api_key_here'
HEADERS = {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY
}

def encrypt_data(plaintext, context):
    res = requests.post(
        f"{EE_API}/encrypt",
        headers=HEADERS,
        json={"plaintext": plaintext, "context": context}
    )
    return res.json()

def decrypt_data(ciphertext, context):
    res = requests.post(
        f"{EE_API}/decrypt",
        headers=HEADERS,
        json={"ciphertext": ciphertext, "context": context}
    )
    return res.json()`,
    php: `<?php
// PHP
$EE_API = 'http://localhost:3100/api/v1';
$API_KEY = 'ee_your_api_key_here';

function encrypt_data($plaintext, $context) {
    global $EE_API, $API_KEY;
    
    $ch = curl_init("$EE_API/encrypt");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        "X-API-Key: $API_KEY"
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
        'plaintext' => $plaintext,
        'context' => $context
    ]));
    
    $response = curl_exec($ch);
    curl_close($ch);
    return json_decode($response, true);
}
?>`
  };

  return (
    <div className="animate-fade-in">
      <h1>Integration Setup Guide</h1>
      <p>Follow these steps to integrate Encrypt Engine into any application.</p>

      <div className="glass-panel mb-8" style={{ padding: '2rem' }}>
        <div className="flex items-center gap-3 mb-4">
          <Terminal size={24} color="var(--primary)" />
          <h3 style={{ margin: 0 }}>Step 1: Understand the Context String</h3>
        </div>
        <p>
          Encrypt Engine requires a <code>context</code> string for every encryption operation (known as Additional Authenticated Data or AAD).
          This binds the ciphertext to a specific purpose. If an attacker copies ciphertext from a "user.bio" field and pastes it into "user.role", decryption will fail because the contexts do not match.
        </p>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
          <strong>Best Practice:</strong> Use strings like <code>users.email</code>, <code>billing.credit_card</code>, or include the database row ID like <code>user_123.ssn</code>.
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="flex items-center gap-3 mb-6">
          <Code2 size={24} color="var(--success)" />
          <h3 style={{ margin: 0 }}>Step 2: API Integration Snippets</h3>
        </div>

        <div className="flex gap-2 mb-4">
          {Object.keys(snippets).map(lang => (
            <button 
              key={lang}
              className={`btn ${activeTab === lang ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab(lang)}
              style={{ textTransform: 'capitalize', padding: '0.5rem 1.5rem' }}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="code-block" style={{ marginTop: '1rem' }}>
          <button className="copy-btn" onClick={() => copyCode(snippets[activeTab])}>Copy</button>
          <pre style={{ margin: 0 }}>
            <code>{snippets[activeTab]}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
