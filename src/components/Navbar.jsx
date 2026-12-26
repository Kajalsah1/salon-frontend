import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Scissors } from 'lucide-react'
import Button from './Button'

const links = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/stylists', 'Stylists'],
  ['/my-bookings', 'My Bookings'],
]

export default function Navbar() {
  const navigate = useNavigate()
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
            className={({ isActive }) =>
              `text-[15px] ${isActive ? 'font-bold text-plum' : 'font-medium text-muted hover:text-plum'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <Button onClick={() => navigate('/book')}>Book now</Button>
        <span className="grid size-10 place-items-center rounded-full bg-clay text-sm font-semibold text-white">AS</span>
      </div>
    </header>
  )
}
