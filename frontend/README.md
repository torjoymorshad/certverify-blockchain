# CertVerify Frontend

The CertVerify frontend is a React-based web application for registering, verifying, and managing academic certificate records using Ethereum blockchain technology.

It provides a user interface for certificate registration, public certificate verification, wallet connection, and administrative operations on the Ethereum Sepolia testnet.

## Features

- **Home Page:** Introduces CertVerify and provides access to the main application features.
- **Certificate Registration:** Allows authorized issuers to register certificate records on the blockchain.
- **Certificate Verification:** Allows users to verify certificate records using a certificate file or its cryptographic hash.
- **Admin Dashboard:** Provides administrative functions for managing authorized issuers, viewing certificate records, and revoking certificates.
- **MetaMask Integration:** Connects users' wallets and checks the Ethereum Sepolia network.
- **Blockchain Event History:** Retrieves registry event history for dashboard information.
- **Responsive Interface:** Uses dedicated CSS styles for the application's pages and components.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite 8 | Development server and build tooling |
| React Router DOM 7 | Client-side routing |
| Viem 2 | Ethereum wallet and smart contract interaction |
| JavaScript / JSX | Frontend application logic |
| CSS | Page styling |
| ESLint | Code quality and linting |

## Application Routes

| Route | Page | Description |
|---|---|---|
| `/` | Home | Project introduction and wallet connection |
| `/register` | Register Certificate | Certificate registration interface |
| `/verify` | Verify Certificate | Certificate verification interface |
| `/admin` | Admin Dashboard | Issuer and certificate administration |
| `*` | Not Found | Displays a 404 page for unknown routes |

## Project Structure

The frontend is located in the `frontend/` directory. It also uses shared blockchain modules from the repository-level `web3/` directory.

```text
certverify-blockchain/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminDashboard.css
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── RegisterCertificate.jsx
│   │   ├── RegisterCertificate.css
│   │   ├── VerifyCertificate.jsx
│   │   ├── VerifyCertificate.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── README.md
│
└── web3/
    ├── wallet.ts
    ├── hash.ts
    ├── registry.ts
    └── history.ts
```

### Main Frontend Components

- `App.jsx`: Configures application routing and renders the home page.
- `RegisterCertificate.jsx`: Handles the certificate registration interface and registration workflow.
- `VerifyCertificate.jsx`: Handles certificate verification.
- `AdminDashboard.jsx`: Provides administrative dashboard functionality.
- `main.jsx`: Mounts the React application using React Strict Mode.

### Shared Web3 Modules

- `wallet.ts`: Connects MetaMask using Viem and checks or switches to the Sepolia network.
- `hash.ts`: Provides certificate hashing functionality.
- `registry.ts`: Provides registry client and smart contract interaction functions.
- `history.ts`: Retrieves certificate registry event history.

## Prerequisites

Before running the frontend, make sure you have:

- Node.js and npm installed.
- Git installed.
- MetaMask browser extension installed for wallet-based operations.
- Access to the Ethereum Sepolia testnet for blockchain transactions.
- A compatible browser.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/torjoymorshad/certverify-blockchain.git
```

### 2. Open the frontend directory

```bash
cd certverify-blockchain/frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Vite will display a local development URL in the terminal. Open that URL in your browser.

## Available Scripts

Run these commands from the `frontend/` directory.

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint checks |

### Create a Production Build

```bash
npm run build
```

The generated production files are placed in the `frontend/dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## Blockchain Integration

The frontend uses Viem and shared modules in the repository-level `web3/` directory to interact with the certificate registry smart contract.

### Wallet Connection

The wallet connection workflow is implemented in `web3/wallet.ts`.

1. The application checks whether a browser Ethereum provider is available.
2. MetaMask is used to request wallet access.
3. The connected network is checked.
4. If necessary, the application requests a switch to Ethereum Sepolia.
5. The application confirms that the selected network is Sepolia.

Wallet connection is required for wallet-based registration and administrative transactions. Public certificate verification does not require users to connect a wallet.

### Certificate Registration

The registration component uses:

- `hashCertificate()` to generate a certificate hash.
- `createRegistryClient()` to prepare registry interaction.
- `registerCertificate()` to submit a registration transaction.
- An issuer authorization check before registration.

Registration requires an authorized issuer and a compatible wallet.

### Certificate Verification

The verification component uses:

- `hashCertificate()` to calculate the certificate hash.
- `createRegistryClient()` to access the registry.
- The registry ABI to read certificate information.

Users can verify a certificate without connecting MetaMask.

### Administrative Operations

The admin dashboard imports registry functions for:

- Retrieving contract ownership information.
- Reading certificate records.
- Checking issuer authorization.
- Authorizing issuers.
- Removing authorized issuers.
- Revoking certificates.
- Retrieving registry event history.

Administrative write operations require the appropriate wallet permissions.

## Network and Security Notes

- The application is configured for the Ethereum Sepolia testnet.
- MetaMask is required for wallet-based operations.
- Use testnet funds for Sepolia transactions.
- Do not share your wallet's recovery phrase or private keys.
- Review wallet transaction details before approving them.
- The application is a blockchain-based academic verification prototype, not a substitute for an official institutional verification process.
- Do not bypass browser or wallet security warnings.

## Troubleshooting

| Problem | Possible Solution |
|---|---|
| MetaMask is not detected | Install or enable the MetaMask browser extension. |
| Wallet connection fails | Unlock MetaMask and approve the connection request. |
| Wrong network | Switch MetaMask to Ethereum Sepolia. |
| Registration is rejected | Confirm that the connected wallet is an authorized issuer and has sufficient testnet funds. |
| Administrative operation fails | Confirm that the connected wallet has the required permissions. |
| Development server does not start | Check the Node.js and npm installation, then run `npm install` again. |
| Build fails | Review the terminal output and resolve the reported dependency or compilation errors. |

## Related Documentation

For additional project information, see:

- [Main Project README](../README.md)
- [Technical Documentation](../docs/technical-documentation.md)
- [User Guide](../docs/user-guide.md)
- [Security Review](../docs/security-review.md)

## Repository

[CertVerify Blockchain on GitHub](https://github.com/torjoymorshad/certverify-blockchain)

---

**Project:** CertVerify Blockchain
**Frontend:** React + Vite
**Network:** Ethereum Sepolia Testnet
