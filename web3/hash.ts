
/**
 * Generate a SHA-256 hash for certificate data or PDF files.
 */
export async function hashCertificate(
  data: string | File | ArrayBuffer,
): Promise<`0x${string}`> {
  let encodedData: Uint8Array;

  if (typeof data === "string") {
    encodedData = new TextEncoder().encode(data);
  } else if (data instanceof ArrayBuffer) {
    encodedData = new Uint8Array(data);
  } else {
    encodedData = new Uint8Array(await data.arrayBuffer());
  }

  const hashBuffer = await crypto.subtle.digest("SHA-256", encodedData);

  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `0x${hashHex}`;
}
