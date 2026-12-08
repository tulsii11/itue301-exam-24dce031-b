import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function NavBar() {
  const { customer, token, role, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link')

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
          <span className="brand-mark">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          )}
          <Link to="/book" className={isActive('/book')}>
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={isActive('/my-parcels')}>
            My Parcels
          </Link>
          {role === 'agent' && (
            <Link to="/agent" className={isActive('/agent')}>
              Agent Panel
            </Link>
          )}
        </nav>

        <div className="navbar-user">
          {token ? (
            <>
              <span className="user-pill">
                {customer?.name || customer?.email || 'Signed in'} ({role})
              </span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="user-pill muted">Guest</span>
          )}
        </div>
      </div>
    </header>
  )
}
