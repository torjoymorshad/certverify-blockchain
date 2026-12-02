import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getRegistryEventHistory } from '../../web3/history.ts'
import './AdminDashboard.css'

const CONTRACT_ADDRESS =
  '0xbc5729eaff9db5badb32f9d1830f875d4b4d5e1c'

const START_BLOCK = 12251707n

function formatDate(timestamp) {
  if (timestamp == null) return 'Unavailable'

  return new Date(
    Number(timestamp) * 1000
  ).toLocaleString()
}

function shorten(value) {
  if (!value) return '—'
  return `${value.slice(0, 10)}...${value.slice(-6)}`
}

function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadBlockchainData() {
      try {
        const history = await getRegistryEventHistory(
          CONTRACT_ADDRESS,
          START_BLOCK
        )

        if (!cancelled) {
          setEvents(history)
          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.shortMessage ||
            err.message ||
            'Unable to load blockchain history.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadBlockchainData()

    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const refreshData = () => {
    setLoading(true)
    setError('')
    setRefreshKey(previous => previous + 1)
  }

  // Reconstruct certificate records from blockchain events
  const certificateMap = new Map()

  for (const event of events) {
    const hash = event.args?.certificateHash

    if (!hash) continue

    if (event.eventName === 'CertificateRegistered') {
      certificateMap.set(hash.toLowerCase(), {
        hash,
        issuer: event.args.issuer,
        date: formatDate(
          event.args.timestamp ?? event.timestamp
        ),
        transactionHash: event.transactionHash,
        status: 'Active',
      })
    }

    if (event.eventName === 'CertificateRevoked') {
      const certificate = certificateMap.get(
        hash.toLowerCase()
      )

      if (certificate) {
        certificateMap.set(hash.toLowerCase(), {
          ...certificate,
          status: 'Revoked',
        })
      }
    }
  }

  const certificates = Array.from(
    certificateMap.values()
  ).reverse()

  const totalCertificates = certificates.length

  const activeCertificates = certificates.filter(
    certificate => certificate.status === 'Active'
  ).length

  const revokedCertificates = certificates.filter(
    certificate => certificate.status === 'Revoked'
  ).length

  const filteredCertificates = certificates.filter(
    certificate =>
      `${certificate.hash} ${certificate.issuer} ${certificate.status} ${certificate.transactionHash}`
        .toLowerCase()
        .includes(search.toLowerCase())
  )

  const recentEvents = [...events].reverse()

  const menuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Certificates', icon: '▤' },
    { name: 'Event History', icon: '◷' },
    { name: 'Verification', icon: '✓' },
    { name: 'Settings', icon: '⚙' },
  ]

  const displayCount = value =>
    loading || error ? '—' : value

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">

        <Link to="/" className="admin-logo">
          <span className="admin-logo-icon">C</span>
          <span>Cert<span>Verify</span></span>
        </Link>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>

          <div>
            <strong>Blockchain Dashboard</strong>
            <small>Public Read-Only Access</small>
          </div>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        <div className="admin-menu">
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`admin-menu-item ${
                activeMenu === item.name ? 'active' : ''
              }`}
              onClick={() => {
                setActiveMenu(item.name)
                setSearch('')
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div className="admin-sidebar-bottom">

          <Link to="/" className="admin-back-home">
            ← Back to Website
          </Link>

          <small>CertVerify Blockchain Panel</small>
          <small>Version 1.0.0</small>

        </div>

      </aside>

      <main className="admin-main">

        <header className="admin-header">

          <div>
            <h1>{activeMenu}</h1>
            <p>Monitor live blockchain certificate records.</p>
          </div>

          <div className="admin-header-right">

            {!loading && !error && (
              <span className="admin-live-dot"></span>
            )}

            <span>Sepolia Testnet</span>

            <div className="admin-header-avatar">A</div>

          </div>

        </header>

        <div style={{ marginBottom: '20px' }}>

          <button
            className="admin-action-button"
            onClick={refreshData}
            disabled={loading}
          >
            {loading
              ? 'Loading Blockchain Data...'
              : '↻ Refresh Blockchain Data'}
          </button>

        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: '16px',
              marginBottom: '20px',
              border: '1px solid #ef4444',
              borderRadius: '12px',
              color: '#f87171',
              overflowWrap: 'anywhere',
            }}
          >
            {error}
          </div>
        )}

        {activeMenu === 'Dashboard' && (
          <>

            <section className="admin-welcome">

              <div>
                <span>BLOCKCHAIN OVERVIEW</span>

                <h2>Manage Your Certificates.</h2>

                <p>
                  Monitor live certificate registrations,
                  revocations and blockchain activity.
                </p>
              </div>

              <div className="admin-welcome-icon">◈</div>

            </section>

            <section className="admin-stats">

              <div className="admin-stat-card">
                <div className="admin-stat-icon purple">▤</div>

                <p>Total Certificates</p>

                <h2>
                  {displayCount(totalCertificates)}
                </h2>

                <small>Registered records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon green">✓</div>

                <p>Active Certificates</p>

                <h2>
                  {displayCount(activeCertificates)}
                </h2>

                <small>Non-revoked records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon orange">✗</div>

                <p>Revoked Certificates</p>

                <h2>
                  {displayCount(revokedCertificates)}
                </h2>

                <small>Revoked records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon blue">◈</div>

                <p>Network Status</p>

                <h2 className="network-status">
                  {loading
                    ? 'Loading'
                    : error
                      ? 'Unavailable'
                      : 'Connected'}
                </h2>

                <small>Ethereum Sepolia</small>
              </div>

            </section>

          </>
        )}

        {(activeMenu === 'Dashboard' ||
          activeMenu === 'Certificates') && (
          <section className="admin-table-section">

            <div className="admin-table-header">

              <div>
                <h2>
                  {activeMenu === 'Dashboard'
                    ? 'Recent Certificates'
                    : 'Registered Certificates'}
                </h2>

                <p>
                  Certificate records retrieved from
                  Ethereum Sepolia.
                </p>
              </div>

              <Link
                to="/register"
                className="admin-view-all"
              >
                Register Certificate →
              </Link>

            </div>

            <div className="admin-search">

              <span>⌕</span>

              <input
                type="text"
                placeholder="Search by hash, issuer or status..."
                value={search}
                onChange={event =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <div className="admin-table-wrapper">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Certificate Hash</th>
                    <th>Issuer Wallet</th>
                    <th>Registration Date</th>
                    <th>Transaction</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {!loading &&
                    !error &&
                    filteredCertificates.map(certificate => (
                      <tr key={certificate.hash}>

                        <td title={certificate.hash}>
                          {shorten(certificate.hash)}
                        </td>

                        <td title={certificate.issuer}>
                          <a
                            href={`https://sepolia.etherscan.io/address/${certificate.issuer}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#818cf8' }}
                          >
                            {shorten(certificate.issuer)}
                          </a>
                        </td>

                        <td>{certificate.date}</td>

                        <td>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${certificate.transactionHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#818cf8' }}
                          >
                            View Transaction ↗
                          </a>
                        </td>

                        <td>
                          <span
                            className={`admin-status ${
                              certificate.status === 'Active'
                                ? 'verified'
                                : 'pending'
                            }`}
                          >
                            {certificate.status}
                          </span>
                        </td>

                      </tr>
                    ))}

                  {loading && (
                    <tr>
                      <td colSpan="5" className="admin-empty">
                        Loading blockchain records...
                      </td>
                    </tr>
                  )}

                  {!loading && error && (
                    <tr>
                      <td colSpan="5" className="admin-empty">
                        Blockchain data is unavailable.
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    !error &&
                    filteredCertificates.length === 0 && (
                      <tr>
                        <td colSpan="5" className="admin-empty">
                          No matching certificates found.
                        </td>
                      </tr>
                    )}

                </tbody>

              </table>

            </div>

          </section>
        )}

        {activeMenu === 'Event History' && (
          <section className="admin-table-section">

            <div className="admin-table-header">

              <div>
                <h2>Blockchain Event History</h2>
                <p>
                  Registration, revocation, issuer and
                  ownership events.
                </p>
              </div>

            </div>

            <div className="admin-table-wrapper">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Block</th>
                    <th>Date and Time</th>
                    <th>Transaction</th>
                  </tr>
                </thead>

                <tbody>

                  {!loading &&
                    !error &&
                    recentEvents.map(event => (
                      <tr
                        key={`${event.transactionHash}-${event.logIndex}`}
                      >

                        <td>{event.eventName}</td>

                        <td>
                          {event.blockNumber?.toString()}
                        </td>

                        <td>
                          {formatDate(event.timestamp)}
                        </td>

                        <td>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${event.transactionHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#818cf8' }}
                          >
                            View Transaction ↗
                          </a>
                        </td>

                      </tr>
                    ))}

                  {loading && (
                    <tr>
                      <td colSpan="4" className="admin-empty">
                        Loading event history...
                      </td>
                    </tr>
                  )}

                  {!loading && error && (
                    <tr>
                      <td colSpan="4" className="admin-empty">
                        Event history is unavailable.
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    !error &&
                    recentEvents.length === 0 && (
                      <tr>
                        <td colSpan="4" className="admin-empty">
                          No blockchain events found.
                        </td>
                      </tr>
                    )}

                </tbody>

              </table>

            </div>

          </section>
        )}

        {activeMenu === 'Verification' && (

          <section className="admin-placeholder">

            <div>✓</div>

            <h2>Certificate Verification</h2>

            <p>
              Verify academic certificate records using
              SHA-256 hashing and blockchain technology.
            </p>

            <Link
              to="/verify"
              className="admin-action-button"
            >
              Verify Certificate →
            </Link>

          </section>

        )}

        {activeMenu === 'Settings' && (

          <section className="admin-table-section">

            <h2>Blockchain Configuration</h2>

            <div
              style={{
                padding: '20px',
                lineHeight: '2',
                overflowWrap: 'anywhere',
              }}
            >

              <p>
                <strong>Network:</strong> Ethereum Sepolia
              </p>

              <p>
                <strong>Chain ID:</strong> 11155111
              </p>

              <p>
                <strong>Smart Contract:</strong>
              </p>

              <p>{CONTRACT_ADDRESS}</p>

              <p>
                <strong>RPC Provider:</strong> PublicNode
              </p>

              <p>
                <strong>History Start Block:</strong>{' '}
                {START_BLOCK.toString()}
              </p>

              <p>
                <strong>Hash Algorithm:</strong> SHA-256
              </p>

              <a
                href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-action-button"
              >
                View Smart Contract ↗
              </a>

            </div>

          </section>

        )}

        <footer className="admin-footer">
          © 2026 CertVerify. Blockchain-Based Academic Verification.
        </footer>

      </main>

    </div>
  )
}

export default AdminDashboard