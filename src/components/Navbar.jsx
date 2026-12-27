import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Scissors, LogOut, LayoutDashboard, Menu, X } from 'lucide-react'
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
  const [menuOpen, setMenuOpen] = useState(false)     // desktop user dropdown
  const [mobileOpen, setMobileOpen] = useState(false) // phone menu

  const go = (path) => { setMobileOpen(false); setMenuOpen(false); navigate(path) }
  const doLogout = () => { logout(); go('/') }

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-cream">
      <div className="flex h-16 items-center justify-between px-5 md:h-20 lg:px-20">
        <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[10px] bg-plum">
            <Scissors size={18} className="text-white" />
          </span>
          <span className="font-display text-2xl font-semibold text-plum">Velvet</span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden gap-8 md:flex lg:gap-10">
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

        <div className="flex items-center gap-3">
          <span className="hidden sm:block">
            <Button onClick={() => go('/book')}>Book now</Button>
          </span>

          {user ? (
            <div className="relative hidden md:block">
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
                    <button onClick={() => go('/admin')} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream">
                      <LayoutDashboard size={16} /> Admin panel
                    </button>
                  )}
                  <button onClick={doLogout} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#9A3B30] hover:bg-[#F3D9D6]">
                    <LogOut size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <span className="hidden md:block">
              <Button variant="secondary" onClick={() => go('/login')}>Log in</Button>
            </span>
          )}

          {/* Phone menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="grid size-10 cursor-pointer place-items-center rounded-full border border-line md:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Phone menu */}
      {mobileOpen && (
        <nav className="space-y-1 border-t border-line bg-cream px-5 py-4 md:hidden">
          {user && (
            <div className="mb-2 flex items-center gap-3 rounded-xl bg-white p-3">
              <span className="grid size-10 place-items-center rounded-full bg-clay text-sm font-semibold text-white">{initials(user.name)}</span>
              <div className="min-w-0">
                <p className="font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
            </div>
          )}
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `block rounded-xl px-3 py-3 text-base ${isActive ? 'bg-plum-soft font-bold text-plum' : 'font-medium text-ink'}`}
            >
              {label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <button onClick={() => go('/admin')} className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-3 font-medium">
              <LayoutDashboard size={18} /> Admin panel
            </button>
          )}
          <div className="flex gap-3 pt-3">
            <Button full onClick={() => go('/book')}>Book now</Button>
            {user
              ? <Button full variant="secondary" onClick={doLogout}>Log out</Button>
              : <Button full variant="secondary" onClick={() => go('/login')}>Log in</Button>}
          </div>
        </nav>
      )}
    </header>
  )
}
