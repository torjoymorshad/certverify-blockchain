# CertVerify Technical Documentation

## 1. Introduction
CertVerify is a blockchain-based academic certificate verification project. The current repository includes a Solidity contract that records certificate hashes and verification metadata, with access control for certificate issuers.


## 2. Scope and Current Status
This document describes the `CertificateRegistry` contract in the provided repository snapshot. The frontend, wallet integration, client-side hash generation, and live Sepolia deployment are planned team components; verify their implementation and deployment status before describing them as operational.

## 3. Architecture Overview
The core on-chain component is `CertificateRegistry`. The expected application flow is for certificate data to be converted into a hash by the client/application, then that hash is submitted to the contract by an authorized issuer. A verifier queries the contract using a hash. The architecture diagram distinguishes the contract implementation from frontend and wallet integration components that are planned/in progress.

## 4. Technology Stack
- Solidity: contract source uses pragma `^0.8.28`.
- Hardhat: development, compilation, and testing environment (configured for compiler version `0.8.34`).
- TypeScript: test and configuration language.
- Viem: Ethereum interaction library included in project dependencies.
- Hardhat Toolbox Viem plugin.
- Hardhat Ignition: deployment tooling.

## 5. Contract Overview
Contract: `CertificateRegistry`.

### State Variables
- `owner`: address with administrative permissions.
- `authorizedIssuers`: mapping from address to authorization status.
- `certificates`: mapping from certificate hash (`bytes32`) to `Certificate` record.

### Certificate Structure
Each certificate record stores:
- `issuer`: address that registered the certificate.
- `issuedAt`: block timestamp when registration was recorded.
- `exists`: whether a record has been registered.
- `revoked`: whether the record has been revoked.

The contract does not store the original certificate file.

## 6. Access Control
### Owner
The owner is assigned in the constructor and is initially authorized as an issuer. Owner-only functions use the `onlyOwner` modifier.

### Issuers
The `onlyIssuer` modifier restricts certificate registration to addresses in `authorizedIssuers`.

### Ownership Transfer
`transferOwnership(newOwner)` rejects the zero address, updates the owner, authorizes the new owner as an issuer, and emits `OwnershipTransferred`. The previous owner is not automatically removed from the issuer mapping by this function.

### Issuer Management
- `authorizeIssuer(issuer)` rejects the zero address and already-authorized addresses, then adds authorization and emits `IssuerAuthorized`.
- `removeIssuer(issuer)` rejects removing the current owner and rejects addresses that are not currently authorized. It sets the issuer authorization to false and emits `IssuerRemoved`.
## 7. Certificate Registration
`registerCertificate(certificateHash)` is callable only by authorized issuers. It rejects a zero hash and an already registered hash. For an accepted hash, it records the caller as issuer, records `block.timestamp`, sets `exists` to true and `revoked` to false, and emits `CertificateRegistered`.

## 8. Certificate Verification
`verifyCertificate(certificateHash)` is a public view function. It returns true only when the record exists and has not been revoked (`exists && !revoked`). It does not return the full certificate metadata; callers may use `getCertificate` for details.

## 9. Certificate Revocation
`revokeCertificate(certificateHash)` requires that the record exists, has not already been revoked, and that the caller is either the recorded issuer or current owner. It marks the record revoked and emits `CertificateRevoked`.

## 10. Certificate Details
`getCertificate(certificateHash)` returns the issuer address, issue timestamp, existence flag, and revoked flag.

## 11. Events
- `OwnershipTransferred(previousOwner, newOwner)` — ownership changed.
- `IssuerAuthorized(issuer)` — issuer authorized.
- `IssuerRemoved(issuer)` — issuer removed.
- `CertificateRegistered(certificateHash, issuer, timestamp)` — certificate hash registered.
- `CertificateRevoked(certificateHash, revokedBy)` — certificate revoked.

Indexed event parameters are used for the contract's event declarations where specified.
## 12. Security and Validation Rules
The contract enforces these checks:
- Reject zero owner address on ownership transfer.
- Reject zero issuer address during issuer authorization.
- Reject duplicate issuer authorization.
- Prevent current owner from being removed as an issuer.
- Reject registration by unauthorized addresses.
- Reject zero certificate hashes.
- Reject duplicate certificate registration.
- Reject revocation of a nonexistent or already revoked certificate.
- Permit revocation only by the original issuer or owner.

Review the current test file to confirm which checks are covered by automated tests on the branch being documented.
## 13. Verification States
At contract level:
- **Valid:** hash exists and is not revoked.
- **Invalid / Not registered:** no record exists; `verifyCertificate` returns false.
- **Revoked:** record exists but is revoked; `verifyCertificate` returns false and `getCertificate` reports `revoked = true`.

A UI must distinguish invalid/not-registered from revoked by reading `getCertificate`; the boolean `verifyCertificate` alone cannot distinguish them.
## 14. Testing and Development Commands
Install dependencies with `npm install`. Compile with `npx hardhat compile`. Run the test suite with `npx hardhat test`. The package.json snapshot does not provide a configured npm test script, so use the Hardhat CLI command directly unless the team updates package scripts.
## 15. Limitations and Design Considerations
- The contract stores hashes, not original certificate files or personal details.
- A hash only works as a comparison if the application hashes the same input consistently (same format, normalization, and algorithm).
- `verifyCertificate` returns a boolean and cannot alone provide the reason for failure.
- The current contract has no certificate-update function; duplicate hashes are rejected.
- Ownership transfer authorizes the new owner but does not automatically deauthorize the previous owner.
- Current repository snapshot does not itself demonstrate an implemented frontend or deployed contract address.
- On-chain actions require gas and a suitable network/account when used on a public chain.
## 16. Future Integration Components
Frontend screens, MetaMask wallet connection, Viem contract interaction, client-side SHA-256 hashing, transaction/event history, Sepolia deployment, and block explorer verification are planned or assigned team components. Update this section after implementation and integration have been confirmed.
