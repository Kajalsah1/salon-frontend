import { useNavigate, Link } from 'react-router-dom'
import { CalendarDays, Wallet, UserPlus, XCircle } from 'lucide-react'
import Button from '../../components/Button'
import StatusBadge from '../../components/StatusBadge'
import { formatPrice, formatTime } from '../../data/mockData'
import { useApi } from '../../useApi'
import { useAuth } from '../../auth.jsx'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: stats, error } = useApi('/admin/stats')
  const { data: appts } = useApi('/appointments')

  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  if (error) return <p className="text-[#9A3B30]">{error}</p>
  if (!stats || !appts) return <p className="text-muted">Loading dashboard…</p>

  const maxWeek = Math.max(1, ...stats.weekly.map((d) => d.count))
  const maxTop = Math.max(1, ...stats.topServices.map((s) => s.count))
  const todayName = now.toLocaleDateString('en-GB', { weekday: 'short' })

  const kpis = [
    { label: 'Today’s appointments', value: stats.todayTotal, note: 'Booked for today', icon: CalendarDays, bg: 'bg-plum-soft' },
    { label: 'Revenue today', value: formatPrice(stats.todayRevenue), note: 'Excluding cancellations', icon: Wallet, bg: 'bg-[#FAE8DC]' },
    { label: 'New customers', value: stats.newCustomers, note: 'Joined in the last 7 days', icon: UserPlus, bg: 'bg-[#DEECDD]' },
    { label: 'Cancellations', value: stats.todayCancelled, note: 'Cancelled today', icon: XCircle, bg: 'bg-[#F3D9D6]' },
  ]

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">{greeting}, {user?.name.split(' ')[0]}</h1>
          <p className="text-[15px] text-muted">
            {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {plural(stats.todayTotal, 'appointment')} today
          </p>
        </div>
        <Button onClick={() => navigate('/admin/appointments')}>Open calendar</Button>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {kpis.map(({ label, value, note, icon: Icon, bg }) => (
          <div key={label} className="space-y-3.5 rounded-[20px] border border-line bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted">{label}</span>
              <span className={`grid size-9 place-items-center rounded-[10px] text-plum ${bg}`}><Icon size={18} /></span>
            </div>
            <p className="font-display text-[32px] font-semibold">{value}</p>
            <p className="text-[13px] font-medium text-muted">{note}</p>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-5">
        <div className="flex-1 overflow-hidden rounded-[20px] border border-line bg-white">
          <div className="flex items-center justify-between px-6 py-5">
            <h2 className="font-display text-xl font-semibold">Today’s schedule</h2>
            <Link to="/admin/appointments" className="text-sm font-semibold text-clay">View calendar →</Link>
          </div>
          {appts.length === 0 ? (
            <p className="border-t border-line px-6 py-12 text-center text-muted">No appointments today.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-cream text-left text-[11px] font-bold tracking-[0.08em] text-muted">
                <tr className="border-t border-line">
                  <th className="px-6 py-2.5">TIME</th><th>CUSTOMER</th><th>SERVICE</th><th>STYLIST</th><th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {appts.map((a) => (
                  <tr key={a.id} className="border-t border-line">
                    <td className="whitespace-nowrap px-6 py-3.5 font-semibold">{formatTime(a.start)}</td>
                    <td>
                      <span className="flex items-center gap-2.5 font-semibold">
                        <span className="grid size-[30px] place-items-center rounded-full bg-plum-soft text-[11px] font-bold text-plum">
                          {a.customer.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                        </span>
                        {a.customer}
                      </span>
                    </td>
                    <td className="text-muted">{a.serviceName}</td>
                    <td className="text-muted">{a.stylistName?.split(' ')[0] ?? '—'}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="w-[340px] space-y-5">
          <div className="space-y-4 rounded-[20px] border border-line bg-white p-6">
            <div>
              <h2 className="font-display text-lg font-semibold">Bookings this week</h2>
              <p className="text-[13px] text-muted">{stats.weekly.reduce((s, d) => s + d.count, 0)} total (excluding cancellations)</p>
            </div>
            <div className="flex h-[170px] items-end gap-2.5">
              {stats.weekly.map(({ day, count }) => (
                <div key={day} className="flex flex-1 flex-col items-center justify-end gap-1.5 self-stretch">
                  <span className={`text-[11px] font-semibold ${day === todayName ? 'text-plum' : 'text-muted'}`}>{count || '—'}</span>
                  <div
                    className={`w-7 rounded-md ${day === todayName ? 'bg-plum' : count ? 'bg-[#D9C2D1]' : 'bg-line'}`}
                    style={{ height: `${Math.max(4, (count / maxWeek) * 110)}px` }}
                  />
                  <span className="text-xs text-muted">{day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold">Top services (30 days)</h2>
            {stats.topServices.map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="font-semibold text-muted">{s.count}</span>
                </div>
                <div className="h-1.5 rounded-full bg-sand">
                  <div className="h-full rounded-full bg-clay" style={{ width: `${(s.count / maxTop) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
