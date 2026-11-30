# CertVerify User Guide

## 1. About This Guide
This guide explains the intended certificate registration and verification process for CertVerify. In the repository snapshot used to prepare this guide, the smart contract is available but the integrated web interface and deployment are not confirmed as complete. The instructions below therefore describe contract behavior and the intended user workflow; UI-specific steps should be updated after the frontend is merged and deployed.

## 2. User Roles
- **Owner/Admin:** manages issuer authorization, can revoke certificates, and can transfer ownership.
- **Authorized Issuer:** registers certificate hashes and can revoke certificates they issued.
- **Verifier:** checks a certificate hash. Verification is a read-only contract operation.
## 3. Certificate Registration (Intended Workflow)
1. An issuer signs in/connects through the application once the wallet integration is available.
2. The issuer prepares certificate information in the application.
3. The application computes a certificate hash from the defined certificate input. The exact input format and hashing method must be documented by the integrated frontend team.
4. The issuer submits the hash to `registerCertificate`.
5. The contract checks that the caller is authorized, the hash is non-zero, and the hash has not previously been registered.
6. If checks pass, the contract stores the issuer, timestamp, existence flag, and revoked flag, then emits `CertificateRegistered`.
7. The transaction must be confirmed on the selected blockchain network before the registration can be treated as complete.
## 4. Certificate Verification (Intended Workflow)
1. Obtain the certificate's hash using the same hashing process used during registration.
2. Submit/query that hash using `verifyCertificate`.
3. If it returns `true`, the hash is registered and not revoked.
4. If it returns `false`, use `getCertificate` to determine whether the certificate is unregistered or revoked.
5. Report the result without exposing unnecessary personal information.
## 5. Verification Results
- **Valid:** a record exists and is not revoked.
- **Not found / Invalid:** no certificate record exists for that hash.
- **Revoked:** a record exists, but it has been revoked. A revoked certificate is not valid according to `verifyCertificate`.
## 6. Admin / Owner Actions
### Authorize an Issuer
Owner calls `authorizeIssuer(issuerAddress)`. The zero address and already-authorized addresses are rejected.
### Remove an Issuer
Owner calls `removeIssuer(issuerAddress)`. The current owner cannot be removed, and the target must currently be authorized.
### Transfer Ownership
Owner calls `transferOwnership(newOwnerAddress)`. The zero address is rejected. The new owner is automatically authorized as an issuer. Note: the former owner remains in the issuer mapping unless separately removed (the current owner cannot be removed).
## 7. Revoking a Certificate
The original issuer or current owner may call `revokeCertificate(hash)`. The certificate must exist and must not already be revoked. After revocation, `verifyCertificate` returns false for that hash.
## 8. Troubleshooting
- **Unauthorized issuer:** registration fails if the wallet address is not authorized. Ask the owner to authorize the correct address.
- **Invalid hash:** zero hash is rejected. Check that the certificate hash was generated correctly.
- **Duplicate registration:** the same hash cannot be registered twice.
- **Certificate not found:** verify that the hash is copied correctly and that the correct network/contract is queried.
- **Already revoked:** a revoked certificate cannot be revoked again.
- **Revocation denied:** only the original issuer or owner can revoke the certificate.
- **Transaction failure:** check wallet/network, available gas, and transaction confirmation status.
## 9. Privacy and Safe Use
Do not upload or store certificate documents or personal information directly on-chain. The blockchain record is public on a public network. Hashes of predictable information may be guessed, so a hash should not be assumed to make personal information anonymous. Follow your institution's rules for handling student information.
## 10. Current Availability Note
The integrated frontend, wallet connection, live contract address, and deployed network were not verified in this source snapshot. UI screenshots and precise click-by-click instructions should be added after those components are completed and tested.
