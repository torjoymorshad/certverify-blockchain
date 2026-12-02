import { useState } from 'react'
import { Link } from 'react-router-dom'
import './AdminDashboard.css'

function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [search, setSearch] = useState('')

  const certificates = [
    {
      id: 'CV-2026-001',
      name: 'Rahim Ahmed',
      institution: 'Dhaka University',
      degree: 'BSc Computer Science',
      date: '2026-11-20',
      status: 'Verified'
    },
    {
      id: 'CV-2026-002',
      name: 'Sadia Islam',
      institution: 'North South University',
      degree: 'BBA',
      date: '2026-11-22',
      status: 'Verified'
    },
    {
      id: 'CV-2026-003',
      name: 'Karim Hasan',
      institution: 'BRAC University',
      degree: 'MSc Data Science',
      date: '2026-11-25',
      status: 'Pending'
    },
    {
      id: 'CV-2026-004',
      name: 'Nusrat Jahan',
      institution: 'AIUB',
      degree: 'BSc Engineering',
      date: '2026-11-28',
      status: 'Verified'
    }
  ]

  const totalCertificates = certificates.length

  const verifiedCertificates = certificates.filter(
    certificate => certificate.status === 'Verified'
  ).length

  const pendingCertificates = certificates.filter(
    certificate => certificate.status === 'Pending'
  ).length

  const filteredCertificates = certificates.filter(certificate =>
    `${certificate.id} ${certificate.name} ${certificate.institution} ${certificate.degree}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const menuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Certificates', icon: '▤' },
    { name: 'Verification', icon: '✓' },
    { name: 'Settings', icon: '⚙' }
  ]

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
            <strong>Administrator</strong>
            <small>System Admin</small>
          </div>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        <div className="admin-menu">
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`admin-menu-item ${activeMenu === item.name ? 'active' : ''}`}
              onClick={() => setActiveMenu(item.name)}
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
          <small>CertVerify Admin Panel</small>
          <small>Version 1.0.0</small>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{activeMenu}</h1>
            <p>Welcome back, Administrator.</p>
          </div>

          <div className="admin-header-right">
            <span className="admin-live-dot"></span>
            <span>Sepolia Testnet</span>
            <div className="admin-header-avatar">A</div>
          </div>
        </header>

        {activeMenu === 'Dashboard' && (
          <>
            <section className="admin-welcome">
              <div>
                <span>ADMINISTRATION OVERVIEW</span>
                <h2>Manage Your Certificates.</h2>
                <p>
                  Monitor certificate registrations and blockchain verification activities.
                </p>
              </div>
              <div className="admin-welcome-icon">◈</div>
            </section>

            <section className="admin-stats">
              <div className="admin-stat-card">
                <div className="admin-stat-icon purple">▤</div>
                <p>Total Certificates</p>
                <h2>{totalCertificates}</h2>
                <small>Registered records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon green">✓</div>
                <p>Verified Certificates</p>
                <h2>{verifiedCertificates}</h2>
                <small>Verified records</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon orange">◷</div>
                <p>Pending Certificates</p>
                <h2>{pendingCertificates}</h2>
                <small>Awaiting verification</small>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon blue">◈</div>
                <p>Network Status</p>
                <h2 className="network-status">Connected</h2>
                <small>Sepolia Testnet</small>
              </div>
            </section>

            <section className="admin-table-section">
              <div className="admin-table-header">
                <div>
                  <h2>Recent Certificates</h2>
                  <p>Latest certificate registration records</p>
                </div>

                <button
                  className="admin-view-all"
                  onClick={() => setActiveMenu('Certificates')}
                >
                  View All →
                </button>
              </div>

              <div className="admin-search">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search by ID, student or institution..."
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                />
              </div>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Certificate ID</th>
                      <th>Student Name</th>
                      <th>Institution</th>
                      <th>Degree</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCertificates.map(certificate => (
                      <tr key={certificate.id}>
                        <td>{certificate.id}</td>
                        <td>{certificate.name}</td>
                        <td>{certificate.institution}</td>
                        <td>{certificate.degree}</td>
                        <td>{certificate.date}</td>
                        <td>
                          <span className={`admin-status ${certificate.status === 'Verified' ? 'verified' : 'pending'}`}>
                            {certificate.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {filteredCertificates.length === 0 && (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No certificates found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeMenu === 'Certificates' && (
          <section className="admin-placeholder">
            <div>▤</div>
            <h2>Certificate Management</h2>
            <p>Manage and monitor registered academic certificates.</p>
            <Link to="/register" className="admin-action-button">
              Register Certificate →
            </Link>
          </section>
        )}

        {activeMenu === 'Verification' && (
          <section className="admin-placeholder">
            <div>✓</div>
            <h2>Certificate Verification</h2>
            <p>Check certificate authenticity through the verification page.</p>
            <Link to="/verify" className="admin-action-button">
              Verify Certificate →
            </Link>
          </section>
        )}

        {activeMenu === 'Settings' && (
          <section className="admin-placeholder">
            <div>⚙</div>
            <h2>Admin Settings</h2>
            <p>Administrator settings and system configuration.</p>
            <Link to="/" className="admin-action-button">
              Back to Home →
            </Link>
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