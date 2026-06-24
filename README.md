# Encrypt Engine

A universal Encryption-as-a-Service (EaaS) engine built with Node.js, Express, and a Vite-based frontend. It uses **Envelope Encryption** to secure data, providing a robust, scalable way to manage encryption keys and perform cryptographic operations safely.

## Features

- **Envelope Encryption**: Secures Data Encryption Keys (DEKs) using a Master Key (Key Encryption Key or KEK).
- **REST API**: Provides `/encrypt` and `/decrypt` endpoints for easy application integration.
- **Admin Management**: Dedicated endpoints to manage and issue API keys securely.
- **Frontend Dashboard**: A single-page application (SPA) fallback designed to interact directly with the engine.
- **Local Storage**: Uses `better-sqlite3` for fast, lightweight local persistence.
- **Security-First**: Uses `helmet`, `cors`, rate limiting, and `pino` request logging to ensure API and operational security.

## Architecture & Envelope Encryption

Envelope encryption is a cryptographic practice where you encrypt plaintext data with a data key, and then encrypt the data key under another "master" key. This is the core of the engine's security model.

```mermaid
sequenceDiagram
    participant App as Client Application
    participant Engine as Encrypt Engine
    participant DB as SQLite DB
    participant Master as Master Key (KEK)

    Note over App, Master: Encryption Flow
    App->>Engine: POST /api/v1/encrypt (plaintext)
    Engine->>Engine: Generate DEK (Data Encryption Key)
    Engine->>Engine: Encrypt plaintext with DEK
    Engine->>Master: Wrap (encrypt) DEK
    Master-->>Engine: Encrypted DEK
    Engine->>DB: Store (Encrypted DEK, Ciphertext, Metadata)
    Engine-->>App: Return Ciphertext / Identifier

    Note over App, Master: Decryption Flow
    App->>Engine: POST /api/v1/decrypt (Ciphertext / Identifier)
    Engine->>DB: Retrieve Encrypted DEK
    DB-->>Engine: Encrypted DEK
    Engine->>Master: Unwrap (decrypt) DEK
    Master-->>Engine: Plaintext DEK
    Engine->>Engine: Decrypt Ciphertext with DEK
    Engine-->>App: Return Plaintext
```

### Why Envelope Encryption?
- **Performance**: We generate a new DEK for each piece of data. Symmetric encryption with unique DEKs is incredibly fast.
- **Security Isolation**: The Master Key never touches the database. If the database is compromised, the payload and DEKs remain encrypted.

## API Reference

- `GET /health` : Health check endpoint to verify server status.
- `POST /api/v1/encrypt` : Encrypts incoming plaintext data.
- `POST /api/v1/decrypt` : Decrypts previously encrypted data.
- `POST /admin/api-keys` : Generate new API keys for clients to authenticate against the engine.

## Getting Started

### Prerequisites
- Node.js (>= 18)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/PoojanPatel7/encrypt-engine.git
   cd encrypt-engine
   ```

2. Install backend and frontend dependencies:
   ```bash
   npm install
   ```

3. Set up configuration:
   Create a `.env` file based on the provided `.env.example`. Ensure you set a strong Master Key and API configurations.

### Running the Application

To run the backend development server:
```bash
npm run dev
```

To build for production (compiles both frontend and backend):
```bash
npm run build
npm start
```

## Testing

Run unit tests across auth and cryptography modules:
```bash
npm run test:unit
```

Run comprehensive security tests:
```bash
npm run test:security
```
