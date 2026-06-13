import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

interface Props {
  children: React.ReactNode
}

export default function Layout({ children }: Props) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-brand">
          <Link to={user?.admin ? '/admin' : '/cook'}>Knife Roll</Link>
        </div>
        <div className="nav-links">
          {user?.admin ? (
            <>
              <Link to="/admin">Schedules</Link>
              <Link to="/admin/stations">Stations</Link>
              <Link to="/admin/users">Users</Link>
            </>
          ) : (
            <Link to="/cook">Dashboard</Link>
          )}
        </div>
        <div className="nav-user">
          <span>{user?.name || user?.email}</span>
          <button onClick={handleLogout} className="btn-small">Logout</button>
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </div>
  )
}
