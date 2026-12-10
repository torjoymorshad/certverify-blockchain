# CertVerify User Guide

**v1.0.0 academic testnet pre-release — 3 December 2026 (KST)**

## 1. Access the application

- [Home](https://certverify-blockchain-frontend.vercel.app/)
- [Verify](https://certverify-blockchain-frontend.vercel.app/verify)
- [Register](https://certverify-blockchain-frontend.vercel.app/register)
- [Dashboard](https://certverify-blockchain-frontend.vercel.app/admin)

Public verification and the dashboard do not require MetaMask or test ETH. This is an educational demonstration; do not use real funds or sensitive student documents.

**Security notice:** An earlier MetaMask warning on the live domain remains unexplained. Do not bypass warnings or approve new live transactions until it is investigated and resolved. Use read-only live demonstrations; use the local application and a dedicated Sepolia test wallet for write demos only if no security warning appears.

## 2. Verify a certificate (no wallet required)

1. Open Verify.
2. Upload the original PDF (maximum 10 MB), or paste its SHA-256 hash. The PDF is hashed locally, not uploaded to the blockchain.
3. Click Verify Certificate.
4. Read the result and, when available, the issuer address and registration timestamp.

| Result | Meaning |
|---|---|
| Valid Certificate Record | Hash matches a registered, non-revoked record |
| Certificate Revoked | Record exists but has been revoked |
| Certificate Not Registered | No matching record exists |
| Error | Input or network failure; retry after resolving it |

An active record is not proof of accreditation or academic truth. Even a small change to PDF bytes can change its hash.

Read-only demonstration hash (previously active):

```text
0x1111111111111111111111111111111111111111111111111111111111111111
```

Revoked demonstration record:

```text
0xa9f7da77f318f20b904ea72c05d75243ee35b2006b894262ff5331496689dda2
```

Statuses reflect the registry at query time and may change. These records demonstrate the software, not authenticated qualifications.

## 3. Dashboard and issuer lookup

1. Open Dashboard. Check the total, active and revoked counters.
2. Choose Certificates to search by hash, issuer or status.
3. Choose Event History and open a transaction link on Sepolia Etherscan.
4. Choose Issuer Management. Enter an Ethereum address and select Check Authorization; this read-only check does not require a wallet.
5. Refresh Blockchain Data to retrieve the latest events.

## 4. Roles and write-operation workflow (local/test environment)

| Role | Permission |
|---|---|
| Verifier | Read certificate records, history and issuer authorization |
| Authorized issuer | Register unique hashes; revoke certificates originally issued by that wallet |
| Contract owner | Manage issuers, revoke any existing active certificate, transfer ownership through the contract |

For local use follow the [technical documentation](technical-documentation.md). Use a separate test wallet holding no real assets and Sepolia test ETH for gas. Never share the recovery phrase or private key.

### Register a synthetic certificate

1. Open Register; optional academic fields are not stored.
2. Select a synthetic PDF up to 10 MB and wait for the SHA-256 hash.
3. Click Register Certificate. Connect the authorized test wallet if asked and confirm Sepolia.
4. Read the wallet request and ensure it targets the expected registry `0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c` and the intended registration. Cancel any unexpected request or warning.
5. After a successful transaction receipt, open its explorer link and verify the PDF on the verification page.

### Revoke a synthetic record

In the local dashboard, connect the original issuer or owner wallet, select Certificates, locate the intended test record and choose Revoke. Confirm only the intended action and wait for the receipt. Re-check verification; revocation is permanent. Never revoke another team's records for demonstration.

### Manage issuers

Only the contract owner can authorize or remove an issuer. Connect the owner test wallet locally, choose Issuer Management and check the target address. Confirm the intended authorization/removal, wait for the receipt and re-check the address. The current owner cannot be removed. Owner-side UI write tests remain pending; do not borrow or share another person's private key. Ownership transfer is supported by the smart contract but not offered as a dedicated dashboard action.

## 5. Troubleshooting

| Issue | Action |
|---|---|
| MetaMask security warning | Cancel; keep security protection enabled and request official review |
| Unauthorized issuer | Ask the contract owner to check authorization for the correct address |
| Wrong network | Check Sepolia chain ID 11155111; do not use mainnet funds |
| Duplicate hash | Verify the existing record; the same hash cannot be registered again |
| Invalid file or hash | Use PDF up to 10 MB, or a valid 64-digit hexadecimal digest |
| RPC or transaction error | Check network, wait for receipt if already submitted, and refresh; do not blindly resubmit |
| Not registered | Check exact PDF bytes, hash, network and contract |

## 6. Safe demonstration sequence

Show the homepage, verify an active sample, verify a revoked sample, view dashboard/event history and check issuer authorization without initiating a write transaction. Show the source repository and [release](https://github.com/torjoymorshad/certverify-blockchain/releases/tag/v1.0.0). Use prior local test evidence for registration and revocation until live wallet safety is established.

## Application Screenshots

Visual references for the CertVerify application are available in the [screenshots folder](screenshots/).

- [Screenshot 1](screenshots/Screenshot%202026-12-10%20224828.png)
- [Screenshot 2](screenshots/Screenshot%202026-12-10%20224900.png)
- [Screenshot 3](screenshots/Screenshot%202026-12-10%20225130.png)
- [Screenshot 4](screenshots/Screenshot%202026-12-10%20225143.png)
