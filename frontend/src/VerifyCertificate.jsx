import { useState } from 'react'
import { Link } from 'react-router-dom'
import { hashCertificate } from '../../web3/hash.ts'
import {
  createRegistryClient,
  registryAbi,
} from '../../web3/registry.ts'
import './VerifyCertificate.css'

const CONTRACT_ADDRESS =
  '0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c'

function VerifyCertificate() {
  const [certificateHash, setCertificateHash] = useState('')
  const [fileName, setFileName] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [hashing, setHashing] = useState(false)

  const handleFileChange = async (event) => {
    const file = event.target.files[0]

    setError('')
    setResult(null)
    setCertificateHash('')
    setFileName('')

    if (!file) return

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file only.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must not exceed 10 MB.')
      event.target.value = ''
      return
    }

    setHashing(true)
    setFileName(file.name)

    try {
      const hash = await hashCertificate(file)
      setCertificateHash(hash)
    } catch {
      setError('Unable to generate certificate hash.')
    } finally {
      setHashing(false)
    }
  }

  const handleVerify = async (event) => {
    event.preventDefault()

    if (loading || hashing) return

    setError('')
    setResult(null)

    let hash = certificateHash.trim()

    if (!hash.startsWith('0x')) {
      hash = `0x${hash}`
    }

    if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) {
      setError('Please enter a valid SHA-256 certificate hash.')
      return
    }

    setLoading(true)

    try {
      const client = createRegistryClient()

      const [issuer, issuedAt, exists, revoked] =
        await client.readContract({
          address: CONTRACT_ADDRESS,
          abi: registryAbi,
          functionName: 'getCertificate',
          args: [hash],
        })

      if (!exists) {
        setResult({
          status: 'unregistered',
          hash,
        })
      } else if (revoked) {
        setResult({
          status: 'revoked',
          issuer,
          issuedAt,
          hash,
        })
      } else {
        setResult({
          status: 'valid',
          issuer,
          issuedAt,
          hash,
        })
      }

    } catch (err) {
      setError(
        err.shortMessage ||
        err.message ||
        'Blockchain verification failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="verify-page">

      <nav className="verify-navbar">
        <Link to="/" className="verify-logo">
          <span className="verify-logo-icon">C</span>
          Cert<span>Verify</span>
        </Link>

        <Link to="/" className="verify-back-home">
          ← Back to Home
        </Link>
      </nav>

      <main className="verify-container">

        <div className="verify-heading">
          <span className="verify-tag">
            BLOCKCHAIN VERIFICATION
          </span>

          <h1>Verify <span>Certificate</span></h1>

          <p>
            Check academic certificate records using
            blockchain technology and SHA-256 hashing.
          </p>
        </div>

        <form
          className="verify-form"
          onSubmit={handleVerify}
        >

          <div className="verify-form-icon">🔍</div>

          <h2>Certificate Verification</h2>

          <p className="verify-description">
            Upload the original certificate PDF or enter
            its SHA-256 hash.
          </p>

          <div className="verify-field">

            <label htmlFor="certificate-pdf">
              Upload Certificate (PDF)
            </label>

            <input
              id="certificate-pdf"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              disabled={loading || hashing}
            />

            {fileName && (
              <p style={{ marginTop: '10px' }}>
                📄 {fileName}
              </p>
            )}

            {hashing && (
              <p>Generating SHA-256 hash...</p>
            )}

          </div>

          <div className="verify-field">

            <label htmlFor="certificate-hash">
              SHA-256 Certificate Hash *
            </label>

            <textarea
              id="certificate-hash"
              placeholder="Paste the certificate hash"
              value={certificateHash}
              onChange={(event) => {
                setCertificateHash(event.target.value)
                setResult(null)
                setError('')
                setFileName('')
              }}
              rows="3"
              disabled={loading || hashing}
              required
            />

          </div>

          <div className="verify-notice">
            <span>🔐</span>

            <p>
              Your certificate is hashed locally.
              Only its digital fingerprint is checked
              against the blockchain record.
              No wallet or transaction fee is required.
            </p>
          </div>

          <button
            type="submit"
            className="verify-submit"
            disabled={
              loading ||
              hashing ||
              !certificateHash.trim()
            }
          >
            {loading
              ? 'Verifying on Blockchain...'
              : 'Verify Certificate →'}
          </button>

          {error && (
            <div
              role="alert"
              style={{
                marginTop: '20px',
                padding: '16px',
                border: '1px solid #ef4444',
                borderRadius: '12px',
                color: '#f87171',
                overflowWrap: 'anywhere',
              }}
            >
              {error}
            </div>
          )}

          {result && (
            <div
              role="status"
              style={{
                marginTop: '24px',
                padding: '20px',
                borderRadius: '12px',
                border: `1px solid ${
                  result.status === 'valid'
                    ? '#22c55e'
                    : '#ef4444'
                }`,
                background:
                  result.status === 'valid'
                    ? 'rgba(34, 197, 94, 0.08)'
                    : 'rgba(239, 68, 68, 0.08)',
                overflowWrap: 'anywhere',
              }}
            >

              <h2
                style={{
                  color:
                    result.status === 'valid'
                      ? '#4ade80'
                      : '#f87171',
                }}
              >
                {result.status === 'valid' &&
                  '✓ Valid Certificate Record'}

                {result.status === 'unregistered' &&
                  '✗ Certificate Not Registered'}

                {result.status === 'revoked' &&
                  '✗ Certificate Revoked'}
              </h2>

              {result.status === 'valid' && (
                <p>
                  This certificate hash matches an
                  active blockchain record.
                </p>
              )}

              {result.status === 'unregistered' && (
                <p>
                  No matching certificate record was
                  found on the blockchain.
                </p>
              )}

              {result.status === 'revoked' && (
                <p>
                  This certificate was registered
                  but has since been revoked.
                </p>
              )}

              <p style={{ marginTop: '15px' }}>
                <strong>Certificate Hash:</strong>
              </p>

              <p>{result.hash}</p>

              {result.issuer && (
                <>
                  <p style={{ marginTop: '15px' }}>
                    <strong>Issuer Address:</strong>
                  </p>

                  <p>{result.issuer}</p>

                  <p style={{ marginTop: '15px' }}>
                    <strong>Registration Date:</strong>
                  </p>

                  <p>
                    {new Date(
                      Number(result.issuedAt) * 1000
                    ).toLocaleString()}
                  </p>
                </>
              )}

              <p style={{ marginTop: '15px' }}>
                <strong>Network:</strong> Ethereum Sepolia
              </p>

              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  marginTop: '15px',
                  color: '#818cf8',
                }}
              >
                View Smart Contract on Etherscan ↗
              </a>

            </div>
          )}

        </form>

        <p className="verify-footer">
          © 2026 CertVerify. Secure Academic Verification.
        </p>

      </main>

    </div>
  )
}

export default VerifyCertificate