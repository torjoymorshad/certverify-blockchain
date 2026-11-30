# CertVerify – Blockchain-Based Academic Certificate Verification System

CertVerify is a blockchain-based academic certificate verification project. Its smart contract stores a certificate hash and related verification metadata on an Ethereum-compatible blockchain. A verifier can check whether a hash is registered and has not been revoked, without placing the original certificate document on-chain.

> **Project status:** This repository currently contains the Solidity certificate registry and Hardhat development/testing setup. The React frontend, MetaMask/Viem integration, SHA-256 UI flow, and Sepolia deployment are separate team tasks and should not be treated as completed until merged and verified.


## Problem Statement
Academic certificates can be difficult to authenticate quickly, and manual verification may be time-consuming. Fake or altered documents can also be presented as genuine. CertVerify explores using a blockchain record of a certificate hash to support tamper-evident verification.

## Objectives
- Register certificate hashes on-chain.
- Restrict registration to authorized issuers.
- Allow a certificate hash to be checked for existence and revocation.
- Allow the certificate's issuer or contract owner to revoke a certificate.
- Support owner-controlled issuer authorization and ownership transfer.

## Implemented Smart-Contract Features
- Contract owner is set at deployment; the owner is initially an authorized issuer.
- Owner can authorize and remove issuers.
- Owner can transfer ownership; the new owner is automatically authorized as an issuer.
- Authorized issuers can register a non-zero certificate hash only once.
- Anyone can call `verifyCertificate` to check whether a certificate exists and is not revoked.
- The original issuer or owner can revoke an existing certificate.
- `getCertificate` returns the issuer, issue timestamp, existence flag, and revoked flag.
- Contract emits events for ownership changes, issuer changes, registration, and revocation.

## Technology Stack (repository configuration)
- Solidity (contract pragma: `^0.8.28`; Hardhat compiler configuration: `0.8.34`)
- Hardhat 3
- TypeScript
- Viem
- Hardhat Toolbox Viem plugin
- Hardhat Ignition (deployment tooling)

## Repository Structure
```text
certverify-blockchain/
├── contracts/
│   ├── CertificateRegistry.sol
│   ├── Counter.sol
│   └── Counter.t.sol
├── test/
│   ├── CertificateRegistry.ts
│   └── Counter.ts
├── scripts/
├── ignition/
│   └── modules/
│       └── Counter.ts
├── docs/
│   ├── technical-documentation.md
│   ├── user-guide.md
│   └── diagrams/
│       ├── system-architecture.png
│       ├── certificate-registration-workflow.png
│       └── certificate-verification-workflow.png
├── hardhat.config.ts
├── package.json
└── README.md
```

## Prerequisites
- Node.js (compatible with the installed Hardhat 3 version)
- npm
- Git

## Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/torjoymorshad/certverify-blockchain.git
cd certverify-blockchain
npm install
```

## Compile and Test
Compile contracts:
```bash
npx hardhat compile
```
Run the Hardhat test suite:
```bash
npx hardhat test
```

The test command and test coverage may change as the team integrates additional tests. Check the current branch and test files for the latest test scope.

## Smart Contract Functions
| Function | Access / Purpose |
|---|---|
| `transferOwnership(address newOwner)` | Owner only; transfers contract ownership and authorizes the new owner as an issuer. |
| `authorizeIssuer(address issuer)` | Owner only; authorizes a new issuer address. |
| `removeIssuer(address issuer)` | Owner only; removes an authorized issuer, but cannot remove the current owner. |
| `registerCertificate(bytes32 certificateHash)` | Authorized issuers only; registers a non-zero, previously unregistered hash. |
| `verifyCertificate(bytes32 certificateHash)` | Public read; returns true if the certificate exists and is not revoked. |
| `revokeCertificate(bytes32 certificateHash)` | Original issuer or owner; revokes an existing, non-revoked certificate. |
| `getCertificate(bytes32 certificateHash)` | Public read; returns issuer, timestamp, existence, and revocation state. |

## On-chain Data and Privacy
CertVerify stores a hash and metadata on-chain rather than the original certificate file. A blockchain hash is not automatically anonymous: hashes of predictable or low-entropy data can potentially be guessed. Avoid placing personal data, certificate images, names, student IDs, or other sensitive information directly on-chain. The application should hash certificate data in a consistent way and clearly explain what information is included in the hash.

## Documentation
- [Technical Documentation](docs/technical-documentation.md)
- [User Guide](docs/user-guide.md)
- [System Architecture Diagram](docs/diagrams/system-architecture.png)
- [Certificate Registration Workflow](docs/diagrams/certificate-registration-workflow.png)
- [Certificate Verification Workflow](docs/diagrams/certificate-verification-workflow.png)

## Team Contributions
- **Sabuj:** Smart contract security review and additional tests
- **Sazu:** React frontend
- **Sajjad:** MetaMask, Viem, and SHA-256 integration
- **Sumit:** Sepolia deployment, transaction/event history, and contract verification
- **Rahul:** Project documentation, architecture, workflow diagrams, and user instructions
- **Project lead:** Project management, core smart contract development, integration, code review, and final testing


## License
See the repository's `LICENSE` file for the project license terms.

