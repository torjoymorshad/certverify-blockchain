
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashCertificate } from "../web3/hash.js";

describe("SHA-256 Certificate Hashing", () => {
  it("should generate the correct SHA-256 hash", async () => {
    const result = await hashCertificate("hello");

    assert.equal(
      result,
      "0x2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
    );
  });

  it("should generate a 32-byte hash", async () => {
    const result = await hashCertificate("Sample Certificate");

    assert.equal(result.length, 66);
  });

  it("should generate consistent hashes", async () => {
    const first = await hashCertificate("Certificate 123");
    const second = await hashCertificate("Certificate 123");

    assert.equal(first, second);
  });

  it("should hash actual PDF binary data", async () => {
    const pdfBytes = new TextEncoder().encode(
      "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF"
    );

    const result = await hashCertificate(pdfBytes.buffer);

    const expected = await crypto.subtle.digest("SHA-256", pdfBytes);

    const expectedHex = Array.from(new Uint8Array(expected))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    assert.equal(result, `0x${expectedHex}`);
  });
});
