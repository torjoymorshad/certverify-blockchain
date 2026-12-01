
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './VerifyCertificate.css'

function VerifyCertificate() {
  const [certificateId, setCertificateId] = useState('')
  const [certificateHash, setCertificateHash] = useState('')
  const [result, setResult] = useState(null)

  const handleVerify = (event) => {
    event.preventDefault()

    if (!certificateId.trim() || !certificateHash.trim()) {
      return
    }

    // Blockchain verification will be connected later.
    setResult('pending')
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
          <span className="verify-tag">BLOCKCHAIN VERIFICATION</span>
          <h1>Verify <span>Certificate</span></h1>
          <p>
            Verify the authenticity of an academic certificate
            using its unique ID and digital fingerprint.
          </p>
        </div>

        <form className="verify-form" onSubmit={handleVerify}>
          <div className="verify-form-icon">🔍</div>

          <h2>Certificate Verification</h2>
          <p className="verify-description">
            Enter the certificate information below.
          </p>

          <div className="verify-field">
            <label>Certificate ID *</label>
            <input
              type="text"
              placeholder="Enter certificate ID"
              value={certificateId}
              onChange={(event) => {
                setCertificateId(event.target.value)
                setResult(null)
              }}
              required
            />
          </div>

          <div className="verify-field">
            <label>SHA-256 Certificate Hash *</label>
            <textarea
              placeholder="Paste the 64-character SHA-256 hash"
              value={certificateHash}
              onChange={(event) => {
                setCertificateHash(event.target.value)
                setResult(null)
              }}
              rows="3"
              required
            />
          </div>

          <div className="verify-notice">
            <span>🔐</span>
            <p>
              The certificate hash will be compared with the
              record stored on the blockchain.
            </p>
          </div>

          <button type="submit" className="verify-submit">
            Verify Certificate <span>→</span>
          </button>

          {result === 'pending' && (
            <div className="verify-pending">
              <strong>Verification UI Ready</strong>
              <p>
                Blockchain connection is not integrated yet.
                Verification will work after connecting the smart
                contract.
              </p>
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
