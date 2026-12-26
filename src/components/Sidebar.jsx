import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, Scissors, Users, User, SlidersHorizontal, LogOut } from 'lucide-react'
import { useAuth } from '../auth.jsx'

const items = [
  ['/admin', 'Dashboard', LayoutDashboard],
  ['/admin/appointments', 'Appointments', CalendarDays],
  ['/admin/services', 'Services', Scissors],
  ['/admin/staff', 'Staff', Users],
  ['/admin/customers', 'Customers', User],
  ['/admin/settings', 'Settings', SlidersHorizontal],
]

const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className="sticky top-0 flex h-screen w-66 shrink-0 flex-col gap-8 bg-plum px-5 py-7">
      <div className="flex items-center gap-2.5 px-2">
        <span className="grid size-9 place-items-center rounded-[10px] bg-clay">
          <Scissors size={18} className="text-white" />
        </span>
        <div>
          <p className="font-display text-[22px] font-semibold leading-tight text-white">Velvet</p>
          <p className="text-xs text-[#CCB8C7]">Admin panel</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {items.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[10px] px-3.5 py-3 text-[15px] font-medium ${isActive ? 'bg-white/12 text-white' : 'text-[#CCB8C7] hover:bg-white/5'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={20} className={isActive ? 'text-clay' : ''} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-xl bg-[#5A3050] p-3">
        <span className="grid size-9 place-items-center rounded-full bg-clay text-[13px] font-semibold text-white">
          {user ? initials(user.name) : '?'}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="text-xs text-[#CCB8C7]">Salon owner</p>
        </div>
        <button onClick={() => { logout(); navigate('/login') }} title="Log out" className="cursor-pointer text-[#CCB8C7] hover:text-white">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  )
}
