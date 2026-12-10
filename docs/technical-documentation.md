# CertVerify Technical Documentation

**Version:** v1.0.0 academic testnet pre-release | **Updated:** 3 December 2026 (KST)

## 1. Introduction and scope

CertVerify is an integrated academic certificate registry using client-side SHA-256 hashing and an Ethereum smart contract. It records a document fingerprint, issuer address, registration timestamp and revocation status. It does not independently validate an institution or the academic claims in a document.

- [Live application](https://certverify-blockchain-frontend.vercel.app/)
- [Source repository](https://github.com/torjoymorshad/certverify-blockchain)
- [v1.0.0 pre-release](https://github.com/torjoymorshad/certverify-blockchain/releases/tag/v1.0.0)

The frontend, shared Web3 modules and Sepolia contract are integrated. Local registration and revocation were demonstrated; live verification, dashboard, wallet connection and issuer lookup were demonstrated. New live write transactions and owner-side UI write operations remain pending verification. An earlier MetaMask security warning remains unresolved.

## 2. Architecture

![System architecture](diagrams/system-architecture.png)

The browser hosts the React interface and computes the SHA-256 digest of the exact PDF bytes using Web Crypto. Viem communicates with the Sepolia RPC endpoint for reads and routes write requests through MetaMask. MetaMask controls private keys and approval of transactions. The Solidity contract enforces access control and emits events. The dashboard reconstructs records from those events, sorted by block number and log index; timestamps are obtained from the relevant blocks. Vercel serves the static frontend; no separate application database or backend API stores certificates.

| Layer | Implementation |
|---|---|
| Presentation | React 19, React Router, CSS, Vite 8 |
| Client integration | Viem, TypeScript, MetaMask, Web Crypto |
| Ledger | Solidity, Ethereum Sepolia (chain ID 11155111) |
| Development | Hardhat 3, Solidity compiler 0.8.34, Hardhat Toolbox Viem, Ignition |
| Hosting and collaboration | Vercel, GitHub, Git |

## 3. Deployment details

| Field | Value |
|---|---|
| Contract | CertificateRegistry |
| Address | `0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c` |
| Event scan start block | `12251707` |
| RPC | `https://ethereum-sepolia-rpc.publicnode.com` |
| Explorer | [Sepolia Etherscan](https://sepolia.etherscan.io/address/0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c) |
| Release integration commit | `ba26f03` (PR #10) |
| Release tag commit | `9b9622a` |

## 4. Repository modules

| Path | Responsibility |
|---|---|
| `contracts/CertificateRegistry.sol` | Certificate state, authorization, registration and revocation |
| `test/` and `contracts/*.t.sol` | Node.js and Solidity tests |
| `web3/hash.ts` | SHA-256 digest of strings, buffers or files; UI uses PDF bytes |
| `web3/wallet.ts` | Request wallet accounts, switch to and verify Sepolia |
| `web3/registry.ts` | Read contract; simulate, submit and confirm write transactions |
| `web3/history.ts` | Retrieve and sort contract events and timestamps |
| `frontend/src/` | Home, registration, verification and dashboard |
| `scripts/check-history.ts` | Read-only event history smoke test |
| `vercel.json` | Single-page application routing |

## 5. Contract state and permissions

The contract uses Solidity pragma `^0.8.28`. The constructor assigns the deployer as owner and authorizes that address as an issuer. `authorizedIssuers` maps addresses to booleans; `certificates` maps a `bytes32` hash to a record with `issuer`, `issuedAt`, `exists` and `revoked`. `issuedAt` represents the on-chain registration time, not necessarily the academic issue date.

| Function | Caller and behavior |
|---|---|
| `registerCertificate(bytes32)` | Authorized issuer; rejects zero or already registered hash |
| `verifyCertificate(bytes32)` | Public read; returns `exists && !revoked` |
| `getCertificate(bytes32)` | Public read; returns issuer, timestamp, existence, revocation |
| `revokeCertificate(bytes32)` | Original issuer or current owner; rejects nonexistent or already revoked records |
| `authorizeIssuer(address)` | Owner only; rejects zero or already authorized address |
| `removeIssuer(address)` | Owner only; cannot remove the current owner or an unauthorized address |
| `transferOwnership(address)` | Owner only; rejects zero/current owner; authorizes new owner; former owner retains issuer permission |
| `owner()` / `authorizedIssuers(address)` | Public permission lookups |

Removing an issuer does not revoke its existing records or remove its original-issuer revocation rights. Ownership transfer is a contract function, not a dedicated dashboard operation. No update or un-revoke function is implemented.

## 6. Registration workflow

![Certificate registration workflow](diagrams/certificate-registration-workflow.png)

1. Select a PDF of up to 10 MB. The browser validates the file type and size, then hashes the exact binary bytes using SHA-256; the digest is a 32-byte value displayed as a `0x`-prefixed hexadecimal string.
2. Optional academic fields are not stored or separately included in the hash.
3. Connect a dedicated Sepolia test wallet. The application checks issuer authorization and nonzero test ETH balance.
4. Viem checks chain ID, simulates the contract call and requests MetaMask approval. The contract independently enforces issuer permission and uniqueness.
5. Wait for a successful receipt; display the transaction hash and Etherscan link. The event history provides evidence of registration.

## 7. Verification workflow

![Certificate verification workflow](diagrams/certificate-verification-workflow.png)

The verifier uploads the original PDF or enters its hash. The interface validates the 64 hexadecimal digits (with optional `0x` prefix), then reads `getCertificate`. No wallet or transaction fee is required. `exists = false` means not registered; `exists = true` and `revoked = true` means revoked; an existing non-revoked record is active. A failed RPC request is a technical error, not a negative verification result. Changed PDF bytes normally produce a different hash, even if a document looks identical.

## 8. Dashboard and lifecycle events

The dashboard shows total, active and revoked certificate counts, searchable records and event history. Anyone can view records and check issuer authorization. Connected non-owner wallets cannot use owner-only issuer actions. Write actions recheck on-chain permissions and require a transaction confirmation. The original issuer or owner can permanently revoke a record.

Events: `OwnershipTransferred`, `IssuerAuthorized`, `IssuerRemoved`, `CertificateRegistered`, `CertificateRevoked`. History relies on the configured RPC, and the dashboard may need refreshing after a transaction. Public records remain visible after revocation.

## 9. Build, test and run

The recorded local environment used Node.js 26.13.1 and npm 11.20.0. Use compatible versions and the committed lockfiles. Run from repository root:

```bash
npm ci
npm --prefix frontend ci
npx hardhat compile
npx hardhat test
npx tsc --noEmit
npm --prefix frontend run lint
npm --prefix frontend run build
npx tsx scripts/check-history.ts
npm --prefix frontend run dev
```

Open `http://localhost:5173/` or the URL displayed by Vite. The existing Sepolia contract is already configured; no private key is needed for the frontend or read-only operation. The root `npm test` script is not configured to run the test suite; use `npx hardhat test`.

Vercel configuration: root `./`, Vite preset, install `npm ci && npm --prefix frontend ci`, build `npm --prefix frontend run build`, output `frontend/dist`. The SPA rewrite in `vercel.json` supports direct route refreshes. Never place private keys or recovery phrases in frontend configuration or version control. Hardhat network deployment configuration uses `SEPOLIA_RPC_URL` and `SEPOLIA_PRIVATE_KEY` configuration variables; a new contract deployment is not required for this release.

## 10. Validation evidence

| Check | Recorded result |
|---|---|
| Automated tests | 24 passed (3 Solidity, 21 Node.js) |
| TypeScript / ESLint / Vite build | Passed |
| Root and frontend production dependency audits | 0 reported vulnerabilities in both |
| Live event history | 5 events in recorded check: 3 registrations, 1 revocation, 1 issuer authorization |
| Live application | Homepage, active/revoked verification, dashboard, wallet connection, issuer lookup and non-owner UI restrictions demonstrated |
| Local write operations | Registration and revocation demonstrated on Sepolia |
| Remaining validation | New live writes; owner-side UI writes; confirm unregistered-case evidence; deployed bundle dependency review and MetaMask warning resolution |

Vite reported a browser-externalized `node:worker_threads` module and a chunk larger than 500 kB; the build passed. Hardhat reported a deprecation warning for `hre.network.connect()`.

## 11. Security, privacy and limitations

- The contract, not just the UI, enforces registration and administrative permissions. Ownership and issuer identities are trusted; the application cannot prove accreditation or detect a fraudulent document registered by an authorized issuer.
- Original PDFs stay in the browser; optional academic fields are not persisted. On-chain hashes, addresses, timestamps and events are public and persistent. A hash is not anonymous by default. Demonstrate with synthetic PDFs.
- `ws` and `cross-spawn` overrides were applied. Root full audit still reports 12 high-severity Zod-related findings in the development tree. Production-only audits reported zero; this is not proof of a vulnerability-free bundle. Shared root Web3 imports can resolve root dev dependencies during frontend build, so bundle verification remains necessary. Avoid a forced breaking Hardhat downgrade.
- An earlier MetaMask warning indicated potential phishing or wallet-draining activity. Subsequent connection succeeded but the warning's cause has not been established. Keep protections enabled, do not bypass warnings, and defer new live transactions until the issue is investigated and resolved. Use read-only live demonstrations or the local app with a dedicated test wallet where no warning occurs.
- The service depends on public RPC availability and Sepolia. It is an educational prototype, not a formally audited credential service.

See [security review](security-review.md) and [user guide](user-guide.md).

## 12. Team contributions

Golam Morshad Torjoy (project lead): core contract, planning, integration, review, final testing, UI polish and deployment; Sabuj: contract security tests and dependency remediation; Sazu: React frontend; Sajjad: wallet, Viem and hashing; Sumit: Sepolia deployment and event history; Rahul: original technical documentation, user guide and diagrams. This final revision integrates the team's work without replacing original authorship.

## Application Screenshots

Visual references for the CertVerify application are available in the [screenshots folder](screenshots/).

- [Screenshot 1](screenshots/Screenshot%202026-12-10%20224828.png)
- [Screenshot 2](screenshots/Screenshot%202026-12-10%20224900.png)
- [Screenshot 3](screenshots/Screenshot%202026-12-10%20224924.png)
- [Screenshot 4](screenshots/Screenshot%202026-12-10%20225130.png)
- [Screenshot 5](screenshots/Screenshot%202026-12-10%20225143.png)
