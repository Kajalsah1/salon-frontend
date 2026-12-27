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
    <section className="space-y-6 px-5 pt-8 pb-16 md:space-y-7 md:px-10 md:pt-14 md:pb-20 lg:px-32 xl:px-50">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="font-display text-4xl md:text-5xl">My bookings</h1>
          <p className="text-base text-muted md:text-[17px]">Manage, reschedule or cancel your appointments.</p>
        </div>
        <Button onClick={() => navigate('/book')}>+ New booking</Button>
      </div>

      <div className="flex gap-6 overflow-x-auto border-b border-line md:gap-8">
        {Object.keys(groups).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px flex shrink-0 cursor-pointer items-center gap-2 pb-3.5 text-base ${tab === t ? 'border-b-2 border-plum font-semibold text-plum' : 'font-medium text-muted'}`}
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
              <div key={b.id} className="flex flex-wrap items-center gap-4 rounded-[20px] border border-line bg-white p-4 md:flex-nowrap md:gap-6 md:p-5">
                <div className={`grid h-20 w-[72px] shrink-0 place-content-center rounded-[14px] text-center md:h-22 md:w-20 ${b.status === 'Cancelled' ? 'bg-sand' : 'bg-plum-soft'}`}>
                  <span className="text-xs font-bold tracking-widest text-clay">{d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}</span>
                  <span className="font-display text-[28px] leading-tight font-semibold text-plum md:text-3xl">{String(d.getDate()).padStart(2, '0')}</span>
                  <span className="text-xs text-muted">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 md:gap-3">
                    <h3 className="text-lg font-semibold md:text-xl">{b.serviceName}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    <span className="flex items-center gap-1.5"><Clock size={15} /> {formatTime(b.time)} · {formatDuration(b.duration)}</span>
                    <span className="flex items-center gap-1.5"><User size={15} /> {b.stylistName ?? 'Any stylist'}</span>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between gap-3 border-t border-line pt-3 md:w-auto md:gap-6 md:border-0 md:pt-0">
                  <span className="text-lg font-bold whitespace-nowrap text-plum md:text-xl">{formatPrice(b.price)}</span>
                  <div className="flex gap-2">
                    {tab === 'Upcoming' ? (
                      <>
                        <Button variant="ghost" className="px-4" onClick={() => handleCancel(b.id)}>Cancel</Button>
                        <Button variant="secondary" className="px-4" onClick={() => navigate(`/book?service=${b.serviceId}&stylist=${b.staffId ?? ''}&reschedule=${b.id}`)}>
                          Reschedule
                        </Button>
                      </>
                    ) : (
                      <Button variant="secondary" className="px-4" onClick={() => navigate(`/book?service=${b.serviceId}`)}>Book again</Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
