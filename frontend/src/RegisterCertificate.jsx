
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './RegisterCertificate.css'

function RegisterCertificate() {
  const [fileName, setFileName] = useState('')
  const [certificateHash, setCertificateHash] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleFileChange = async (event) => {
    const file = event.target.files[0]

    setCertificateHash('')
    setFileName('')
    setError('')
    setCopied(false)

    if (!file) return

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file only.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10 MB.')
      event.target.value = ''
      return
    }

    setFileName(file.name)
    setCertificateHash('Generating hash...')

    try {
      const buffer = await file.arrayBuffer()

      const hashBuffer = await crypto.subtle.digest(
        'SHA-256',
        buffer
      )

      const hashArray = Array.from(new Uint8Array(hashBuffer))

      const hash = hashArray
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('')

      setCertificateHash(hash)
    } catch (err) {
      setCertificateHash('')
      setError('Unable to generate certificate hash.')
    }
  }

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(certificateHash)
      setCopied(true)
    } catch (err) {
      setError('Unable to copy hash.')
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!certificateHash || certificateHash === 'Generating hash...') {
      setError('Please upload a certificate and generate its hash.')
      return
    }

    alert('SHA-256 hash generated successfully! Blockchain registration is not connected yet.')
  }

  return (
    <div className="register-page">

      <nav className="register-navbar">
        <Link to="/" className="register-logo">
          <span className="register-logo-icon">C</span>
          Cert<span>Verify</span>
        </Link>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>
      </nav>

      <main className="register-container">

        <div className="register-heading">
          <span className="register-tag">
            BLOCKCHAIN CERTIFICATION
          </span>

          <h1>
            Register <span>Certificate</span>
          </h1>

          <p>
            Add a new academic certificate to the blockchain
            for secure and transparent verification.
          </p>
        </div>

        <form className="certificate-form" onSubmit={handleSubmit}>

          <div className="form-title">
            <div>
              <h2>Certificate Information</h2>
              <p>Enter the academic details below.</p>
            </div>

            <span className="form-icon">🎓</span>
          </div>

          <div className="form-grid">

            <div className="form-group">
              <label>Student Full Name *</label>
              <input
                type="text"
                placeholder="Enter student's full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Student ID *</label>
              <input
                type="text"
                placeholder="Enter student ID"
                required
              />
            </div>

            <div className="form-group">
              <label>Certificate ID *</label>
              <input
                type="text"
                placeholder="Enter unique certificate ID"
                required
              />
            </div>

            <div className="form-group">
              <label>Institution Name *</label>
              <input
                type="text"
                placeholder="Enter university name"
                required
              />
            </div>

            <div className="form-group">
              <label>Degree / Course *</label>
              <input
                type="text"
                placeholder="e.g. BSc in Computer Science"
                required
              />
            </div>

            <div className="form-group">
              <label>Issue Date *</label>
              <input
                type="date"
                required
              />
            </div>

          </div>

          <div className="form-group upload-group">

            <label>Upload Certificate (PDF) *</label>

            <label className="upload-area">

              <span className="upload-icon">↑</span>

              <strong>Click to upload certificate</strong>

              <small>PDF files only (Maximum 10 MB)</small>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                required
              />

            </label>

            {fileName && (
              <p className="file-name">
                <span>📄</span> {fileName}
              </p>
            )}

            {error && (
              <p className="hash-error">
                {error}
              </p>
            )}

            {certificateHash && (
              <div className="hash-result">

                <div className="hash-heading">
                  <strong>SHA-256 Certificate Hash</strong>
                  <span>✓ Generated</span>
                </div>

                <p>{certificateHash}</p>

                <button
                  type="button"
                  className="copy-hash-button"
                  onClick={handleCopyHash}
                >
                  {copied ? '✓ Copied' : 'Copy Hash'}
                </button>

              </div>
            )}

          </div>

          <div className="form-notice">
            <span>🔐</span>

            <p>
              Your certificate will be processed using SHA-256
              hashing. The generated digital fingerprint can
              later be used for blockchain verification.
            </p>
          </div>

          <button
            type="submit"
            className="register-submit"
            disabled={!certificateHash || certificateHash === 'Generating hash...'}
          >
            Register Certificate <span>→</span>
          </button>

          <p className="form-footer">
            Blockchain transaction integration is the next step.
          </p>

        </form>

        <p className="register-footer">
          © 2026 CertVerify. Secure Academic Verification.
        </p>

      </main>

    </div>
  )
}

export default RegisterCertificate
