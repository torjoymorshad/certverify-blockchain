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

    try {
      const { address } = await connectWallet()
      setWalletAddress(address)
    } catch (error) {
      alert(error.message || 'Wallet connection failed.')
    } finally {
      setConnecting(false)
    }
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">C</span>
          <span>Cert<span className="logo-highlight">Verify</span></span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <button
          className="nav-button"
          onClick={handleConnectWallet}
          disabled={connecting}
        >
          <span>◈</span>
          {connecting
            ? 'Connecting...'
            : walletAddress
              ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
              : 'Connect Wallet'}
        </button>
      </nav>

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
              A trusted platform to verify academic certificates
              using blockchain technology. Secure, transparent,
              and tamper-proof verification.
            </p>

            <div className="hero-buttons">
              <Link to="/verify" className="primary-button">
                Verify Certificate <span>→</span>
              </Link>

              <Link to="/register" className="secondary-button">
                Register Certificate <span>↗</span>
              </Link>
            </div>

            <div className="trust-info">
              <span className="trust-icon">✓</span>
              Secure · Decentralized · Transparent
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
                <span className="certificate-label">DIGITAL RECORD</span>
              </div>

              <div className="certificate-content">
                <div className="graduation-icon">🎓</div>
                <span className="certificate-small">
                  ACADEMIC ACHIEVEMENT
                </span>
                <h2>Certificate of<br />Achievement</h2>
                <p>Verified Academic Credential</p>

                <div className="certificate-line"></div>

                <div className="certificate-details">
                  <div>
                    <span>VERIFICATION STATUS</span>
                    <strong className="verified-text">
                      <span>✓</span> Blockchain Secured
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
          <div className="section-tag">WHY CHOOSE US</div>
          <h2>Why <span>CertVerify?</span></h2>

          <p className="section-description">
            Making academic certificate verification simple,
            secure, and accessible for everyone.
          </p>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon purple">🔐</div>
              <h3>Highly Secure</h3>
              <p>
                Certificate records are protected using
                blockchain technology to prevent unauthorized changes.
              </p>
              <span className="feature-number">01</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon blue">⚡</div>
              <h3>Instant Verification</h3>
              <p>
                Verify academic certificate records quickly
                and easily without complicated procedures.
              </p>
              <span className="feature-number">02</span>
            </div>

            <div className="feature-card">
              <div className="feature-icon green">🌐</div>
              <h3>Full Transparency</h3>
              <p>
                Check registered certificate records with
                transparent and reliable blockchain verification.
              </p>
              <span className="feature-number">03</span>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-content">
            <span className="section-tag">TRUST THE TECHNOLOGY</span>
            <h2>Academic Verification,<br /><span>Reimagined.</span></h2>
            <p>
              Building a more trustworthy future for academic
              credentials through blockchain.
            </p>
          </div>

          <div className="cta-symbol">◈</div>
        </section>
      </main>

      <footer id="about">
        <a href="#home" className="logo footer-logo">
          <span className="logo-icon">C</span>
          <span>Cert<span className="logo-highlight">Verify</span></span>
        </a>

        <p>
          © 2026 CertVerify. Blockchain-Based Academic Verification.
        </p>

        <span className="footer-status">
          <span className="status-dot"></span> Built for trust
        </span>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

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
      </Routes>
    </BrowserRouter>
  )
}

export default App