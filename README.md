# CertVerify — Blockchain-Based Academic Certificate Verification System

![Status](https://img.shields.io/badge/status-academic%20testnet-blue)
![Network](https://img.shields.io/badge/network-Ethereum%20Sepolia-627EEA)
![Tests](https://img.shields.io/badge/tests-24%20passed-brightgreen)
![License](https://img.shields.io/badge/license-MIT-green)

CertVerify is an academic blockchain application for registering, verifying and revoking certificate records. It uses SHA-256 document hashing and an Ethereum smart contract to provide tamper-evident records without uploading the original certificate PDF to the blockchain.

**Live application:** [certverify-blockchain-frontend.vercel.app](https://certverify-blockchain-frontend.vercel.app/)  
**Network:** Ethereum Sepolia testnet  
**Source code:** [GitHub repository](https://github.com/torjoymorshad/certverify-blockchain)  
**Verified contract:** [0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c#code)

> **Project status:** Integrated and deployed academic prototype. The smart contract is verified on Sepolia Etherscan, and a test certificate registration has been recorded on Sepolia. Public verification, event history, wallet connection and issuer authorization checks have been demonstrated on the deployed site. Registration, verification and revocation are covered by automated tests and have been tested locally. An earlier MetaMask site-security warning remains under investigation; do not bypass it or use a wallet holding real assets.

## Problem Statement

Academic certificate verification can be slow and dependent on manual communication with issuing institutions. Altered or counterfeit documents may be presented as genuine. CertVerify explores a shared, tamper-evident registry that allows verifiers to check whether an exact document hash has been registered by an authorized issuer and has not been revoked.

A matching blockchain record is evidence of registration, not independent proof of an institution's accreditation or the truth of a certificate's contents.

## Features

| Feature | Description |
|---|---|
| Certificate registration | Authorized issuers register SHA-256 hashes through MetaMask. |
| Public verification | Upload a PDF or enter its hash to check for an active, revoked or unregistered record. No wallet or transaction fee is required. |
| Certificate revocation | The original issuer or contract owner can permanently revoke an existing record. |
| Issuer management | Anyone can check authorization; only the contract owner can authorize or remove issuers. |
| Blockchain dashboard | Displays registered, active and revoked certificates, searchable records and transaction history. |
| Local document hashing | Hashes the exact PDF bytes in the browser without uploading the file. |
| Responsive interface | React pages for desktop and mobile use. |
| Transaction confirmation | Write operations wait for transaction confirmation and provide Etherscan links. |

## Live Application

| Page | Link |
|---|---|
| Home | [Open homepage](https://certverify-blockchain-frontend.vercel.app/) |
| Register | [Register certificate](https://certverify-blockchain-frontend.vercel.app/register) |
| Verify | [Verify certificate](https://certverify-blockchain-frontend.vercel.app/verify) |
| Dashboard | [View blockchain dashboard](https://certverify-blockchain-frontend.vercel.app/admin) |

### Quick read-only demonstration

Open the verification page and paste the following sample hash:

```text
0x1111111111111111111111111111111111111111111111111111111111111111
```

This sample returned an active record during testing. Its current status depends on the on-chain registry and may change. The sample represents demonstration data, not an authenticated academic qualification.

## System Architecture

```mermaid
flowchart LR
    A[Certificate PDF] --> B[Browser SHA-256 hashing]
    B --> C[React frontend]
    C --> D[Shared Viem Web3 modules]
    D --> E[Sepolia RPC read operations]
    D --> F[MetaMask transaction approval]
    F --> G[CertificateRegistry smart contract]
    E --> G
    G --> H[Certificate records and events]
    H --> I[Verification results and dashboard]
```

The frontend is hosted on Vercel. The smart contract is deployed on Sepolia, and the application uses Viem to query records and submit transactions through an injected MetaMask wallet. There is no separate application database or backend server for certificate storage.

### Registration workflow

1. Select a sample PDF of up to 10 MB in the registration page.
2. Generate its SHA-256 hash locally from its binary contents.
3. Connect an authorized issuer's dedicated Sepolia test wallet.
4. Confirm the contract registration transaction and wait for its receipt.
5. Display the transaction link and update the blockchain dashboard.

Use the local application for write-operation demonstrations until the live site's MetaMask warning has been resolved. Optional academic fields are not persisted or included separately in the hash.

### Verification workflow

1. Upload the original PDF or enter its SHA-256 hash.
2. Read the record from the deployed contract.
3. Display its status: valid (registered and not revoked), revoked, or not registered.
4. Show issuer and registration timestamp when available.

Even a small change to the PDF bytes produces a different hash. Verification checks exact file identity against the registry.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, CSS |
| Blockchain | Ethereum Sepolia, Solidity |
| Web3 integration | Viem, MetaMask |
| Hashing | SHA-256, Web Crypto API |
| Development and testing | Hardhat 3, TypeScript, Hardhat Toolbox Viem |
| Deployment tooling | Hardhat Ignition, Vercel |
| Source control | Git, GitHub |

The Solidity contract uses pragma `^0.8.28`; Hardhat is configured for compiler `0.8.34`.

## Smart Contract Deployment

| Property | Value |
|---|---|
| Contract | `CertificateRegistry` |
| Network | Ethereum Sepolia |
| Chain ID | `11155111` |
| Address | `0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c` |
| Event history start block | `12251707` |
| Explorer | [View contract on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c) |

### Smart contract functions

| Function | Access and purpose |
|---|---|
| `registerCertificate(bytes32)` | Authorized issuer; register a unique non-zero hash. |
| `verifyCertificate(bytes32)` | Public read; check whether a record exists and is not revoked. |
| `getCertificate(bytes32)` | Public read; retrieve issuer, registration timestamp, existence and revocation state. |
| `revokeCertificate(bytes32)` | Original issuer or owner; permanently revoke an existing record. |
| `authorizeIssuer(address)` | Owner only; grant issuer authorization. |
| `removeIssuer(address)` | Owner only; remove issuer authorization, except for the current owner. |
| `transferOwnership(address)` | Owner only; transfer ownership and authorize the new owner. The previous owner's issuer authorization is retained until explicitly removed. |
| `authorizedIssuers(address)` | Public read; check issuer authorization. |
| `owner()` | Public read; retrieve the current owner address. |

Ownership transfer is exposed by the contract; it is not a dedicated dashboard action. Removing an issuer does not automatically revoke existing certificates, and the original issuer retains the contract's certificate-revocation permission.

### Events

- `CertificateRegistered`
- `CertificateRevoked`
- `IssuerAuthorized`
- `IssuerRemoved`
- `OwnershipTransferred`

## Repository Structure

```text
certverify-blockchain/
├── contracts/              # CertificateRegistry Solidity smart contract
├── test/                   # Automated TypeScript tests
├── web3/                   # Shared hashing, wallet, registry and event modules
│   ├── hash.ts
│   ├── wallet.ts
│   ├── registry.ts
│   └── history.ts
├── frontend/               # React / Vite application
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── scripts/                # Blockchain deployment and utility scripts
├── ignition/               # Hardhat Ignition modules
├── docs/                   # Technical documentation, guide and diagrams
├── hardhat.config.ts
├── package.json
├── vercel.json             # SPA routing configuration
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites

- Git, Node.js and npm compatible with the locked Hardhat and Vite versions.
- A modern browser with Web Crypto support.
- MetaMask and a dedicated Sepolia test wallet for authorized write operations only.
- Sepolia test ETH for transaction fees; real ETH is not needed.

The development environment used Node.js 26.13.1 and npm 11.20.0.

### Install dependencies

From a terminal:

```bash
git clone https://github.com/torjoymorshad/certverify-blockchain.git
cd certverify-blockchain
npm ci
npm --prefix frontend ci
```

Both dependency installations are required because the frontend imports the shared `web3/` modules from the repository root.

### Run locally

```bash
npm --prefix frontend run dev
```

Open [http://localhost:5173/](http://localhost:5173/) (or the local URL printed by Vite). Read-only features work without MetaMask. The application is configured for the existing Sepolia contract; deploying another contract is not required to run the frontend.

## Testing and Validation

Run these commands from the repository root:

```bash
npx hardhat compile
npx hardhat test
npx tsc --noEmit
npm --prefix frontend run lint
npm --prefix frontend run build
npx tsx scripts/check-history.ts
```

### Recorded release validation

| Check | Result |
|---|---|
| CertificateRegistry contract tests | 15 test cases |
| SHA-256 hashing tests | 4 test cases |
| Total automated tests | 19 test cases (`npx hardhat test`) |
| TypeScript | Passed |
| ESLint | Passed |
| Vite production build | Passed |
| Sepolia event history | Passed; five events retrieved during the recorded check |
| Root production dependency audit | 0 reported vulnerabilities |
| Frontend production dependency audit | 0 reported vulnerabilities |

The earlier recorded total of 24 included 5 tests from the unmodified Hardhat template `Counter` contract (3 Solidity, 2 Node.js). Those template files have been removed, so the 19 test cases above are the project's own; the counts come from the test sources, and `npx hardhat test` should be run to confirm the current result. A GitHub Actions workflow (`.github/workflows/ci.yml`) now runs compile, test, type check, lint and build on every push and pull request.

Live testing demonstrated the homepage, active and revoked certificate verification, dashboard data, wallet connection, issuer authorization lookup, and non-owner UI restrictions. Navigation, responsive layout and refresh checks were reported without errors. The live site is deployed, but write-operation testing and investigation of the wallet security warning remain open.

## Vercel Deployment

The frontend is deployed from the `main` branch with the following configuration:

| Setting | Value |
|---|---|
| Root directory | `./` |
| Framework preset | Vite |
| Install command | `npm ci && npm --prefix frontend ci` |
| Build command | `npm --prefix frontend run build` |
| Output directory | `frontend/dist` |

The root `vercel.json` configures SPA routing to support direct page navigation and refresh. No private keys or recovery phrases are needed for the frontend deployment. Never add wallet secrets to Vercel, source code, or client-side environment variables.

## Security, Privacy and Limitations

- Only certificate hashes, issuer addresses, registration timestamps and status metadata are recorded on-chain. Original PDFs and optional academic fields are not stored by CertVerify.
- Blockchain data is public and persistent. A hash does not guarantee anonymity; anyone who possesses or guesses the original document can compare its hash. Use synthetic certificate data for demonstrations.
- Registration and administrative permissions are enforced by the contract, not merely by disabled UI buttons.
- The project trusts the contract owner to authorize legitimate issuers. It does not independently establish institutional accreditation or prevent an authorized issuer from registering false documents.
- Dependency fixes for `ws` and `cross-spawn` were applied without a breaking Hardhat downgrade. Production dependency audits reported zero vulnerabilities at the release check.
- The root full audit retains 12 high-severity Zod-related findings in its development dependency tree. The frontend production dependency tree reported Zod `4.6.7`. Since shared Web3 imports can resolve root development dependencies during the frontend build, the production-only audits are not proof that the deployed JavaScript bundle is free of affected dependencies. Bundle dependency verification and compatible upstream remediation remain necessary.
- MetaMask previously displayed a possible phishing or wallet-draining warning on the deployed domain. Subsequent wallet connection succeeded, but the cause of the warning has not been established. Do not bypass warnings or approve live transactions until the warning is investigated and resolved.
- The app depends on public Sepolia RPC availability. Rate limits or network interruptions may affect data retrieval.
- This is an educational testnet prototype, not a formally audited or production-certified credential service.

For the dependency remediation history, see [Security Review](docs/security-review.md).

## Documentation

- [Technical documentation](docs/technical-documentation.md)
- [User guide](docs/user-guide.md)
- [System architecture diagram](docs/diagrams/system-architecture.png)
- [Certificate registration workflow](docs/diagrams/certificate-registration-workflow.png)
- [Certificate verification workflow](docs/diagrams/certificate-verification-workflow.png)
- [Security review](docs/security-review.md)

The technical documentation, user guide and workflow diagrams have been updated to reflect the deployed academic testnet release.

## Team Contributions

| Team member | Responsibilities and contributions |
|---|---|
| Torjoy Golam Morshad ([@torjoymorshad](https://github.com/torjoymorshad)) — Project Lead | Project management, core smart contract, code reviews, Web3/frontend integration, UI refinement, final testing, security review completion and Vercel deployment. |
| Sabuj ([@23120201-sabuj](https://github.com/23120201-sabuj)) — Security | Smart contract security review, additional security tests, dependency remediation and security documentation. |
| Sazu ([@shamsur681-cloud](https://github.com/shamsur681-cloud)) — Frontend | React frontend, page layouts and dashboard interface. |
| Sajjad ([@Islam-sajjadul](https://github.com/Islam-sajjadul)) — Web3 Integration | MetaMask connection, Viem integration and SHA-256 certificate hashing. |
| Sumit ([@23120202-ctrl](https://github.com/23120202-ctrl)) — Blockchain Deployment | Sepolia deployment, contract verification and blockchain transaction/event history (PR #7). |
| Rahul ([@chinmoyrahul](https://github.com/chinmoyrahul)) — Documentation | Technical documentation, user guide, architecture and workflow diagrams. |

Developed as a six-member academic blockchain project at Tongmyong University.

## Future Improvements

- Complete the wallet security warning investigation and verify bundled dependencies.
- Validate live registration, revocation and owner-side issuer administration with dedicated test accounts.

- Add browser-based automated end-to-end tests.
- Improve RPC resilience, event pagination and frontend bundle size.
- Explore institution identity verification and governance for real-world use.

## License

Distributed under the [MIT License](LICENSE).

## Application Screenshots

The following screenshots provide visual references for the CertVerify application.

![Register Certificate page](docs/screenshots/Screenshot%202026-12-10%20224828.png)
![Verify Certificate page](docs/screenshots/Screenshot%202026-12-10%20224924.png)
