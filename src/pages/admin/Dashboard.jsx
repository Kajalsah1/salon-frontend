import { useNavigate, Link } from 'react-router-dom'
import { CalendarDays, Wallet, UserPlus, XCircle, Search, Bell } from 'lucide-react'
import Button from '../../components/Button'
import StatusBadge from '../../components/StatusBadge'
import { services, todaysAppointments, weeklyBookings, formatPrice, formatTime } from '../../data/mockData'

export default function Dashboard() {
  const navigate = useNavigate()
  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  // Stats calculated from the data
  const active = todaysAppointments.filter((a) => a.status !== 'Cancelled')
  const revenue = active.reduce((sum, a) => sum + services.find((s) => s.id === a.serviceId).price, 0)
  const cancelled = todaysAppointments.length - active.length
  const maxWeek = Math.max(...weeklyBookings.map((d) => d.count))
  const topServices = [...services].sort((a, b) => b.bookings30d - a.bookings30d).slice(0, 4)

  const kpis = [
    { label: 'Today’s appointments', value: todaysAppointments.length, note: '+3 vs last week', icon: CalendarDays, bg: 'bg-plum-soft' },
    { label: 'Revenue today', value: formatPrice(revenue), note: '+12% vs last week', icon: Wallet, bg: 'bg-[#FAE8DC]' },
    { label: 'New customers', value: 6, note: '+2 this week', icon: UserPlus, bg: 'bg-[#DEECDD]' },
    { label: 'Cancellations', value: cancelled, note: '1 fewer than usual', icon: XCircle, bg: 'bg-[#F3D9D6]' },
  ]

  return (
    <div className="space-y-7">
      {/* Topbar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">{greeting}, Rina</h1>
          <p className="text-[15px] text-muted">
            {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {todaysAppointments.length} appointments today
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex w-[260px] items-center gap-2.5 rounded-full border border-line bg-white px-4 py-3">
            <Search size={18} className="text-muted" />
            <input placeholder="Search customers…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
          </label>
          <button className="relative grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-white">
            <Bell size={20} />
            <span className="absolute top-2.5 right-3 size-2 rounded-full bg-clay" />
          </button>
          <Button onClick={() => navigate('/admin/appointments')}>+ New appointment</Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-5">
        {kpis.map(({ label, value, note, icon: Icon, bg }) => (
          <div key={label} className="space-y-3.5 rounded-[20px] border border-line bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted">{label}</span>
              <span className={`grid size-9 place-items-center rounded-[10px] text-plum ${bg}`}><Icon size={18} /></span>
            </div>
            <p className="font-display text-[32px] font-semibold">{value}</p>
            <p className="text-[13px] font-semibold text-[#3E6B45]">{note}</p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-5">
        {/* Today's schedule */}
        <div className="flex-1 overflow-hidden rounded-[20px] border border-line bg-white">
          <div className="flex items-center justify-between px-6 py-5">
            <h2 className="font-display text-xl font-semibold">Today’s schedule</h2>
            <Link to="/admin/appointments" className="text-sm font-semibold text-clay">View calendar →</Link>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-[11px] font-bold tracking-[0.08em] text-muted">
              <tr className="border-t border-line">
                <th className="px-6 py-2.5">TIME</th>
                <th>CUSTOMER</th>
                <th>SERVICE</th>
                <th>STYLIST</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {todaysAppointments.map((a) => (
                <tr key={a.id} className="border-t border-line">
                  <td className="px-6 py-3.5 font-semibold">{formatTime(a.time)}</td>
                  <td>
                    <span className="flex items-center gap-2.5 font-semibold">
                      <span className="grid size-[30px] place-items-center rounded-full bg-plum-soft text-[11px] font-bold text-plum">
                        {a.customer.split(' ').map((w) => w[0]).join('')}
                      </span>
                      {a.customer}
                    </span>
                  </td>
                  <td className="text-muted">{services.find((s) => s.id === a.serviceId).name}</td>
                  <td className="text-muted">{a.stylist}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right column */}
        <div className="w-[340px] space-y-5">
          <div className="space-y-4 rounded-[20px] border border-line bg-white p-6">
            <div>
              <h2 className="font-display text-lg font-semibold">Bookings this week</h2>
              <p className="text-[13px] text-muted">{weeklyBookings.reduce((s, d) => s + d.count, 0)} total · +9% vs last week</p>
            </div>
            <div className="flex h-[170px] items-end gap-2.5">
              {weeklyBookings.map(({ day, count }) => {
                const isToday = day === now.toLocaleDateString('en-GB', { weekday: 'short' })
                return (
                  <div key={day} className="flex flex-1 flex-col items-center justify-end gap-1.5 self-stretch">
                    <span className={`text-[11px] font-semibold ${isToday ? 'text-plum' : 'text-muted'}`}>{count || '—'}</span>
                    <div
                      className={`w-7 rounded-md ${isToday ? 'bg-plum' : count ? 'bg-[#D9C2D1]' : 'bg-line'}`}
                      style={{ height: `${Math.max(4, (count / maxWeek) * 110)}px` }}
                    />
                    <span className="text-xs text-muted">{day}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="space-y-4 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold">Top services this month</h2>
            {topServices.map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="font-semibold text-muted">{s.bookings30d}</span>
                </div>
                <div className="h-1.5 rounded-full bg-sand">
                  <div className="h-full rounded-full bg-clay" style={{ width: `${(s.bookings30d / topServices[0].bookings30d) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
