import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { keccak256, toHex, zeroAddress } from "viem";

describe("CertificateRegistry - Security Tests", async function () {
  const { viem } = await network.connect();

  async function setup() {
    const [owner, issuer, outsider, newOwner] = await viem.getWalletClients();
    const registry = await viem.deployContract("CertificateRegistry");
    const hash = keccak256(toHex("Sample Certificate"));
    const hash2 = keccak256(toHex("Another Certificate"));

    return { registry, owner, issuer, outsider, newOwner, hash, hash2 };
  }

  // ========== Basic Tests ==========
  it("Should set owner as authorized issuer", async function () {
    const { registry, owner } = await setup();
    assert.equal(await registry.read.authorizedIssuers([owner.account.address]), true);
  });

  it("Should register and verify a certificate", async function () {
    const { registry, hash } = await setup();
    await registry.write.registerCertificate([hash]);
    assert.equal(await registry.read.verifyCertificate([hash]), true);
  });

  it("Should reject an unregistered certificate", async function () {
    const { registry, hash } = await setup();
    assert.equal(await registry.read.verifyCertificate([hash]), false);
  });

  // ========== Security Tests ==========
  it("Should prevent registering zero hash", async function () {
    const { registry } = await setup();
    await assert.rejects(
      registry.write.registerCertificate(["0x0000000000000000000000000000000000000000000000000000000000000000"]),
      /Invalid hash/
    );
  });

  it("Should prevent duplicate registration", async function () {
    const { registry, hash } = await setup();
    await registry.write.registerCertificate([hash]);
    await assert.rejects(
      registry.write.registerCertificate([hash]),
      /Certificate already registered/
    );
  });

  it("Should prevent re-registering a revoked certificate", async function () {
    const { registry, hash } = await setup();
    await registry.write.registerCertificate([hash]);
    await registry.write.revokeCertificate([hash]);

    await assert.rejects(
      registry.write.registerCertificate([hash]),
      /Certificate already registered/
    );
  });

  it("Should prevent unauthorized registration", async function () {
    const { registry, outsider, hash } = await setup();
    await assert.rejects(
      registry.write.registerCertificate([hash], { account: outsider.account }),
      /Unauthorized issuer/
    );
  });

  it("Should prevent authorizing zero address", async function () {
    const { registry } = await setup();
    await assert.rejects(
      registry.write.authorizeIssuer([zeroAddress]),
      /Invalid address/
    );
  });

  it("Should prevent removing the owner as issuer", async function () {
    const { registry, owner } = await setup();
    await assert.rejects(
      registry.write.removeIssuer([owner.account.address]),
      /Cannot remove owner/
    );
  });

  it("Should allow owner to authorize and remove issuer", async function () {
    const { registry, issuer, hash } = await setup();

    await registry.write.authorizeIssuer([issuer.account.address]);
    assert.equal(await registry.read.authorizedIssuers([issuer.account.address]), true);

    await registry.write.registerCertificate([hash], { account: issuer.account });
    assert.equal(await registry.read.verifyCertificate([hash]), true);

    await registry.write.removeIssuer([issuer.account.address]);
    assert.equal(await registry.read.authorizedIssuers([issuer.account.address]), false);
  });

  it("Should prevent unauthorized revocation", async function () {
    const { registry, outsider, hash } = await setup();
    await registry.write.registerCertificate([hash]);

    await assert.rejects(
      registry.write.revokeCertificate([hash], { account: outsider.account }),
      /Not authorized/
    );
  });

  it("Should allow issuer to revoke his own certificate", async function () {
    const { registry, issuer, hash } = await setup();
    await registry.write.authorizeIssuer([issuer.account.address]);
    await registry.write.registerCertificate([hash], { account: issuer.account });
    await registry.write.revokeCertificate([hash], { account: issuer.account });

    assert.equal(await registry.read.verifyCertificate([hash]), false);
  });

  it("Should allow owner to revoke any certificate", async function () {
    const { registry, issuer, hash } = await setup();
    await registry.write.authorizeIssuer([issuer.account.address]);
    await registry.write.registerCertificate([hash], { account: issuer.account });
    await registry.write.revokeCertificate([hash]); // owner revokes

    assert.equal(await registry.read.verifyCertificate([hash]), false);
  });

  it("Should transfer ownership correctly and keep previous owner as issuer", async function () {
    const { registry, owner, newOwner } = await setup();

    await registry.write.transferOwnership([newOwner.account.address]);

    const currentOwner = await registry.read.owner();
    assert.equal(currentOwner.toLowerCase(), newOwner.account.address.toLowerCase());

    // New owner is issuer
    assert.equal(await registry.read.authorizedIssuers([newOwner.account.address]), true);

    // Previous owner still remains as issuer
    assert.equal(await registry.read.authorizedIssuers([owner.account.address]), true);
  });

  it("Should prevent unauthorized ownership transfer", async function () {
    const { registry, outsider, newOwner } = await setup();

    await assert.rejects(
      registry.write.transferOwnership([newOwner.account.address], {
        account: outsider.account,
      }),
      /Only owner/
    );
  });
});