
/**
 * Generate a SHA-256 hash for certificate data.
 */
export async function hashCertificate(data: string): Promise<`0x${string}`> {
  const encoder = new TextEncoder();
  const encodedData = encoder.encode(data);

  const hashBuffer = await crypto.subtle.digest("SHA-256", encodedData);

  const hashArray = Array.from(new Uint8Array(hashBuffer));

  const hashHex = hashArray
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `0x${hashHex}`;
}
