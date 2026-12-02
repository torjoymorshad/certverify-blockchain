import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { connectWallet } from '../../web3/wallet.ts'
import './App.css'

import RegisterCertificate from './RegisterCertificate'
import VerifyCertificate from './VerifyCertificate'
import AdminDashboard from './AdminDashboard'

function Home() {
  const [walletAddress, setWalletAddress] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [walletError, setWalletError] = useState('')

  useEffect(() => {
    const provider = globalThis.ethereum

    if (!provider) return

    const resetWallet = () => setWalletAddress('')

    provider.on?.('accountsChanged', resetWallet)
    provider.on?.('chainChanged', resetWallet)

    return () => {
      provider.removeListener?.('accountsChanged', resetWallet)
      provider.removeListener?.('chainChanged', resetWallet)
    }
  }, [])

  const handleConnectWallet = async () => {
    setConnecting(true)
    setWalletError('')

    try {
      const { address } = await connectWallet()
      setWalletAddress(address)
    } catch (error) {
      setWalletError(
        error.message || 'Wallet connection failed.'
      )
    } finally {
      setConnecting(false)
    }
  }

  return (
    <div className="app">

      <nav className="navbar">

        <a href="#home" className="logo">
          <span className="logo-icon">C</span>
          <span>
            Cert<span className="logo-highlight">Verify</span>
          </span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <Link to="/register">Register</Link>
          <Link to="/verify">Verify</Link>
          <Link to="/admin">Dashboard</Link>
          <a href="#features">Features</a>
        </div>

        <button
          className="nav-button"
          onClick={handleConnectWallet}
          disabled={connecting}
          title={walletAddress || 'Connect MetaMask'}
        >
          <span>◈</span>

          {connecting
            ? 'Connecting...'
            : walletAddress
              ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
              : 'Connect Wallet'}
        </button>

      </nav>

      {walletError && (
        <div className="wallet-error" role="alert">
          {walletError}
          <button
            type="button"
            onClick={() => setWalletError('')}
            aria-label="Dismiss wallet error"
          >
            ×
          </button>
        </div>
      )}

      <main>

        <section className="hero-section" id="home">

          <div className="hero-content">

            <div className="tag">
              <span className="status-dot"></span>
              BLOCKCHAIN-BASED VERIFICATION
            </div>

            <h1>
              Verify Academic
              <br />
              Certificates
              <br />
              <span>Securely.</span>
            </h1>

            <p className="hero-description">
              Register and verify academic certificate records
              using Ethereum blockchain technology and
              SHA-256 cryptographic hashing.
            </p>

            <div className="hero-buttons">

              <Link
                to="/verify"
                className="primary-button"
              >
                Verify Certificate <span>→</span>
              </Link>

              <Link
                to="/register"
                className="secondary-button"
              >
                Register Certificate <span>↗</span>
              </Link>

            </div>

            <div className="dashboard-access">

              <Link
                to="/admin"
                className="secondary-button"
              >
                ▦ Blockchain Dashboard <span>→</span>
              </Link>

            </div>

            <div className="trust-info">
              <span className="trust-icon">✓</span>
              Secure · Decentralized · Transparent
            </div>

            <div className="network-indicator">
              <span className="status-dot"></span>
              Ethereum Sepolia Testnet
            </div>

          </div>

          <div className="hero-visual">

            <div className="glow glow-one"></div>
            <div className="glow glow-two"></div>

            <div className="floating-badge">
              <span>◈</span> Blockchain Protected
            </div>

            <div className="certificate-card">

              <div className="certificate-top">

                <div className="certificate-brand">
                  <div className="mini-logo">C</div>
                  <span>CERTVERIFY</span>
                </div>

                <span className="certificate-label">
                  SAMPLE RECORD
                </span>

              </div>

              <div className="certificate-content">

                <div className="graduation-icon">🎓</div>

                <span className="certificate-small">
                  ACADEMIC ACHIEVEMENT
                </span>

                <h2>
                  Certificate of<br />Achievement
                </h2>

                <p>Illustrative Academic Credential</p>

                <div className="certificate-line"></div>

                <div className="certificate-details">

                  <div>
                    <span>DEMONSTRATION</span>

                    <strong className="verified-text">
                      <span>✓</span> Blockchain Verification
                    </strong>
                  </div>

                  <div className="seal">✓</div>

                </div>

              </div>

              <div className="certificate-bottom">
                <span>SECURE DIGITAL CERTIFICATE</span>
                <span>2026</span>
              </div>

            </div>

            <div className="security-badge">

              <span className="security-check">✓</span>

              <div>
                <strong>Blockchain Protected</strong>
                <small>Secure Verification</small>
              </div>

            </div>

          </div>

        </section>

        <section className="features" id="features">

          <div className="section-tag">
            WHY CHOOSE US
          </div>

          <h2>Why <span>CertVerify?</span></h2>

          <p className="section-description">
            Making academic certificate verification simple,
            secure, and accessible for everyone.
          </p>

          <div className="feature-grid">

            <div className="feature-card">

              <div className="feature-icon purple">🔐</div>

              <h3>Cryptographic Security</h3>

              <p>
                SHA-256 digital fingerprints help detect
                unauthorized changes to registered certificates.
              </p>

              <span className="feature-number">01</span>

            </div>

            <div className="feature-card">

              <div className="feature-icon blue">⚡</div>

              <h3>Instant Verification</h3>

              <p>
                Verify registered certificate records without
                connecting a wallet or paying transaction fees.
              </p>

              <span className="feature-number">02</span>

            </div>

            <div className="feature-card">

              <div className="feature-icon green">🌐</div>

              <h3>Blockchain Transparency</h3>

              <p>
                View certificate registrations, revocations
                and transaction history on Ethereum Sepolia.
              </p>

              <span className="feature-number">03</span>

            </div>

          </div>

        </section>

        <section className="cta-section">

          <div className="cta-content">

            <span className="section-tag">
              TRUST THE TECHNOLOGY
            </span>

            <h2>
              Academic Verification,
              <br />
              <span>Reimagined.</span>
            </h2>

            <p>
              Building a more trustworthy future for academic
              credentials through blockchain.
            </p>

            <Link
              to="/verify"
              className="primary-button cta-button"
            >
              Verify a Certificate →
            </Link>

          </div>

          <div className="cta-symbol">◈</div>

        </section>

      </main>

      <footer id="about">

        <a href="#home" className="logo footer-logo">

          <span className="logo-icon">C</span>

          <span>
            Cert<span className="logo-highlight">Verify</span>
          </span>

        </a>

        <div className="footer-information">

          <p>
            © 2026 CertVerify.
            Blockchain-Based Academic Verification.
          </p>

          <a
            href="https://github.com/torjoymorshad/certverify-blockchain"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Repository ↗
          </a>

        </div>

        <span className="footer-status">
          <span className="status-dot"></span>
          Sepolia Testnet
        </span>

      </footer>

    </div>
  )
}

function NotFound() {
  return (
    <div
      className="app"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: '24px',
      }}
    >
      <div>
        <h1>404</h1>
        <h2>Page Not Found</h2>

        <p>
          The requested page does not exist.
        </p>

        <Link
          to="/"
          className="primary-button"
        >
          ← Back to CertVerify
        </Link>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/register"
          element={<RegisterCertificate />}
        />

        <Route
          path="/verify"
          element={<VerifyCertificate />}
        />

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App