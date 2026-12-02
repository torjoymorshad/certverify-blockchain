import { useState } from 'react'
import { Link } from 'react-router-dom'
import { parseAbi } from 'viem'
import { connectWallet } from '../../web3/wallet.ts'
import { hashCertificate } from '../../web3/hash.ts'
import {
  createRegistryClient,
  registerCertificate,
} from '../../web3/registry.ts'
import './RegisterCertificate.css'

const CONTRACT_ADDRESS =
  '0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c'

const issuerAbi = parseAbi([
  'function authorizedIssuers(address issuer) view returns (bool)',
])

function RegisterCertificate() {
  const [fileName, setFileName] = useState('')
  const [certificateHash, setCertificateHash] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [hashing, setHashing] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [transactionHash, setTransactionHash] = useState('')
  const [walletAddress, setWalletAddress] = useState('')
  const [status, setStatus] = useState('')

  const handleFileChange = async (event) => {
    const file = event.target.files[0]

    setCertificateHash('')
    setFileName('')
    setError('')
    setCopied(false)
    setTransactionHash('')
    setStatus('')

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
    setHashing(true)

    try {
      const hash = await hashCertificate(file)
      setCertificateHash(hash)
    } catch {
      setCertificateHash('')
      setError('Unable to generate certificate hash.')
    } finally {
      setHashing(false)
    }
  }

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(certificateHash)
      setCopied(true)
    } catch {
      setError('Unable to copy hash.')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (registering || transactionHash) return

    setError('')
    setStatus('')

    if (!certificateHash || hashing) {
      setError('Please upload a certificate first.')
      return
    }

    setRegistering(true)

    try {
      setStatus('Connecting MetaMask...')

      const { address, walletClient } =
        await connectWallet()

      setWalletAddress(address)

      setStatus('Checking issuer authorization...')

      const client = createRegistryClient()

      const authorized = await client.readContract({
        address: CONTRACT_ADDRESS,
        abi: issuerAbi,
        functionName: 'authorizedIssuers',
        args: [address],
      })

      if (!authorized) {
        throw new Error(
          'Your wallet is not an authorized issuer. Please contact the contract owner.'
        )
      }

      const balance = await client.getBalance({
        address,
      })

      if (balance === 0n) {
        throw new Error(
          'Your wallet needs Sepolia test ETH.'
        )
      }

      setStatus(
        'Confirm the transaction in MetaMask and wait for blockchain confirmation...'
      )

      const result = await registerCertificate(
        walletClient,
        CONTRACT_ADDRESS,
        certificateHash
      )

      setTransactionHash(result.hash)
      setStatus('Certificate registered successfully!')

    } catch (err) {
      setStatus('')
      setError(
        err.shortMessage ||
        err.message ||
        'Certificate registration failed.'
      )
    } finally {
      setRegistering(false)
    }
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

        <form
          className="certificate-form"
          onSubmit={handleSubmit}
        >

          <div className="form-title">
            <div>
              <h2>Certificate Information</h2>
              <p>Academic details are optional and are not stored.</p>
            </div>

            <span className="form-icon">🎓</span>
          </div>

          <div className="form-grid">

            <div className="form-group">
              <label>Student Full Name</label>
              <input
                type="text"
                placeholder="Enter student's full name"
              />
            </div>

            <div className="form-group">
              <label>Student ID</label>
              <input
                type="text"
                placeholder="Enter student ID"
              />
            </div>

            <div className="form-group">
              <label>Certificate ID</label>
              <input
                type="text"
                placeholder="Enter certificate ID"
              />
            </div>

            <div className="form-group">
              <label>Institution Name</label>
              <input
                type="text"
                placeholder="Enter university name"
              />
            </div>

            <div className="form-group">
              <label>Degree / Course</label>
              <input
                type="text"
                placeholder="e.g. BSc in Computer Science"
              />
            </div>

            <div className="form-group">
              <label>Issue Date</label>
              <input type="date" />
            </div>

          </div>

          <div className="form-group upload-group">

            <label>Upload Certificate (PDF) *</label>

            <label className="upload-area">

              <span className="upload-icon">↑</span>

              <strong>
                Click to upload certificate
              </strong>

              <small>
                PDF files only (Maximum 10 MB)
              </small>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                disabled={hashing || registering}
                required
              />

            </label>

            {fileName && (
              <p className="file-name">
                <span>📄</span> {fileName}
              </p>
            )}

            {hashing && (
              <p>Generating SHA-256 hash...</p>
            )}

            {error && (
              <p className="hash-error" role="alert">
                {error}
              </p>
            )}

            {certificateHash && (
              <div className="hash-result">

                <div className="hash-heading">
                  <strong>
                    SHA-256 Certificate Hash
                  </strong>
                  <span>✓ Generated</span>
                </div>

                <p style={{ overflowWrap: 'anywhere' }}>
                  {certificateHash}
                </p>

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
              Only the certificate's digital fingerprint is
              submitted to the Ethereum Sepolia blockchain.
              Your PDF and personal details are not uploaded
              or stored on-chain.
            </p>
          </div>

          {walletAddress && (
            <div className="hash-result">
              <strong>Connected Wallet</strong>

              <p style={{ overflowWrap: 'anywhere' }}>
                {walletAddress}
              </p>
            </div>
          )}

          {status && (
            <div className="form-notice" role="status">
              <span>◈</span>
              <p>{status}</p>
            </div>
          )}

          {transactionHash && (
            <div className="hash-result">

              <div className="hash-heading">
                <strong>
                  Certificate Successfully Registered
                </strong>
                <span>✓ Confirmed</span>
              </div>

              <p>Network: Ethereum Sepolia</p>

              <p style={{ overflowWrap: 'anywhere' }}>
                Transaction: {transactionHash}
              </p>

              <a
                href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="copy-hash-button"
              >
                View Transaction on Etherscan ↗
              </a>

            </div>
          )}

          <button
            type="submit"
            className="register-submit"
            disabled={
              !certificateHash ||
              hashing ||
              registering ||
              Boolean(transactionHash)
            }
          >
            {registering
              ? 'Registering Certificate...'
              : transactionHash
                ? '✓ Certificate Registered'
                : 'Register Certificate →'}
          </button>

          <p className="form-footer">
            Powered by Ethereum Sepolia Testnet.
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