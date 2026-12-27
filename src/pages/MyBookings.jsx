import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, User } from 'lucide-react'
import Button from '../components/Button'
import StatusBadge from '../components/StatusBadge'
import { formatPrice, formatDuration, formatTime } from '../data/mockData'
import { api } from '../api'
import { useApi } from '../useApi'

const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export default function MyBookings() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useApi('/appointments/mine')
  const [tab, setTab] = useState('Upcoming')

  const bookings = data ?? []
  const today = todayKey()
  const groups = {
    Upcoming: bookings.filter((b) => ['Pending', 'Confirmed'].includes(b.status) && b.date >= today),
    Past: bookings.filter((b) => b.status === 'Completed' || (b.status !== 'Cancelled' && b.date < today)),
    Cancelled: bookings.filter((b) => b.status === 'Cancelled'),
  }
  const list = [...groups[tab]].sort((a, b) =>
    tab === 'Upcoming' ? (a.date + a.time).localeCompare(b.date + b.time) : (b.date + b.time).localeCompare(a.date + a.time)
  )

  async function handleCancel(id) {
    if (!window.confirm('Cancel this booking?')) return
    try {
      await api(`/appointments/${id}/cancel`, { method: 'PATCH' })
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <section className="space-y-7 px-50 pt-14 pb-20">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <h1 className="font-display text-5xl">My bookings</h1>
          <p className="text-[17px] text-muted">Manage, reschedule or cancel your appointments.</p>
        </div>
        <Button onClick={() => navigate('/book')}>+ New booking</Button>
      </div>

      <div className="flex gap-8 border-b border-line">
        {Object.keys(groups).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px flex cursor-pointer items-center gap-2 pb-3.5 text-base ${tab === t ? 'border-b-2 border-plum font-semibold text-plum' : 'font-medium text-muted'}`}
          >
            {t}
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tab === t ? 'bg-plum text-white' : 'bg-sand text-muted'}`}>{groups[t].length}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-16 text-center text-muted">Loading your bookings…</p>
      ) : error ? (
        <p className="py-16 text-center text-[#9A3B30]">{error}</p>
      ) : list.length === 0 ? (
        <p className="py-16 text-center text-muted">No {tab.toLowerCase()} bookings.</p>
      ) : (
        <div className="space-y-3.5">
          {list.map((b) => {
            const d = fromKey(b.date)
            return (
              <div key={b.id} className="flex items-center gap-6 rounded-[20px] border border-line bg-white p-5">
                <div className={`grid h-22 w-20 shrink-0 place-content-center rounded-[14px] text-center ${b.status === 'Cancelled' ? 'bg-sand' : 'bg-plum-soft'}`}>
                  <span className="text-xs font-bold tracking-widest text-clay">{d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}</span>
                  <span className="font-display text-3xl font-semibold text-plum">{String(d.getDate()).padStart(2, '0')}</span>
                  <span className="text-xs text-muted">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-semibold">{b.serviceName}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="flex gap-4.5 text-sm text-muted">
                    <span className="flex items-center gap-1.5"><Clock size={15} /> {formatTime(b.time)} · {formatDuration(b.duration)}</span>
                    <span className="flex items-center gap-1.5"><User size={15} /> {b.stylistName ?? 'Any stylist'}</span>
                  </div>
                </div>
                <span className="text-xl font-bold text-plum">{formatPrice(b.price)}</span>
                <div className="flex gap-2">
                  {tab === 'Upcoming' ? (
                    <>
                      <Button variant="ghost" onClick={() => handleCancel(b.id)}>Cancel</Button>
                      <Button variant="secondary" onClick={() => navigate(`/book?service=${b.serviceId}&stylist=${b.staffId ?? ''}&reschedule=${b.id}`)}>
                        Reschedule
                      </Button>
                    </>
                  ) : (
                    <Button variant="secondary" onClick={() => navigate(`/book?service=${b.serviceId}`)}>Book again</Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
