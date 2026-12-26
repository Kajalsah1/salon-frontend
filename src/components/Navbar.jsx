import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Scissors, LogOut, LayoutDashboard } from 'lucide-react'
import Button from './Button'
import { useAuth } from '../auth.jsx'

const links = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/stylists', 'Stylists'],
  ['/my-bookings', 'My Bookings'],
]

const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-line bg-cream px-20">
      <Link to="/" className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-[10px] bg-plum">
          <Scissors size={18} className="text-white" />
        </span>
        <span className="font-display text-2xl font-semibold text-plum">Velvet</span>
      </Link>

      <nav className="flex gap-10">
        {links.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `text-[15px] ${isActive ? 'font-bold text-plum' : 'font-medium text-muted hover:text-plum'}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <Button onClick={() => navigate('/book')}>Book now</Button>
        {user ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="grid size-10 cursor-pointer place-items-center rounded-full bg-clay text-sm font-semibold text-white"
            >
              {initials(user.name)}
            </button>
            {menuOpen && (
              <div className="absolute top-12 right-0 w-56 space-y-1 rounded-2xl border border-line bg-white p-2 shadow-lg">
                <div className="px-3 py-2">
                  <p className="font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                </div>
                {user.role === 'admin' && (
                  <button onClick={() => navigate('/admin')} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream">
                    <LayoutDashboard size={16} /> Admin panel
                  </button>
                )}
                <button
                  onClick={() => { logout(); setMenuOpen(false); navigate('/') }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#9A3B30] hover:bg-[#F3D9D6]"
                >
                  <LogOut size={16} /> Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Button variant="secondary" onClick={() => navigate('/login')}>Log in</Button>
        )}
      </div>
    </header>
  )
}
