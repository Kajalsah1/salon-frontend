import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, User } from 'lucide-react'
import Button from '../components/Button'
import StatusBadge from '../components/StatusBadge'
import { services, formatPrice, formatDuration } from '../data/mockData'
import { getBookings, cancelBooking, fromDateKey } from '../data/bookingsStore'

const label = (t) => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }

export default function MyBookings() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState(getBookings)
  const [tab, setTab] = useState('Upcoming')

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const groups = {
    Upcoming: bookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'Completed' && fromDateKey(b.date) >= today),
    Past: bookings.filter((b) => b.status === 'Completed' || (b.status !== 'Cancelled' && fromDateKey(b.date) < today)),
    Cancelled: bookings.filter((b) => b.status === 'Cancelled'),
  }
  const list = [...groups[tab]].sort((a, b) =>
    tab === 'Upcoming' ? (a.date + a.time).localeCompare(b.date + b.time) : (b.date + b.time).localeCompare(a.date + a.time)
  )

  function handleCancel(id) {
    if (!window.confirm('Cancel this booking?')) return
    cancelBooking(id)
    setBookings(getBookings())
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

      {/* Tabs */}
      <div className="flex gap-8 border-b border-line">
        {Object.keys(groups).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px flex cursor-pointer items-center gap-2 pb-3.5 text-base ${
              tab === t ? 'border-b-2 border-plum font-semibold text-plum' : 'font-medium text-muted'
            }`}
          >
            {t}
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tab === t ? 'bg-plum text-white' : 'bg-sand text-muted'}`}>
              {groups[t].length}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      {list.length === 0 ? (
        <p className="py-16 text-center text-muted">No {tab.toLowerCase()} bookings.</p>
      ) : (
        <div className="space-y-3.5">
          {list.map((b) => {
            const s = services.find((x) => x.id === b.serviceId)
            const d = fromDateKey(b.date)
            return (
              <div key={b.id} className="flex items-center gap-6 rounded-[20px] border border-line bg-white p-5">
                <div className={`grid h-22 w-20 shrink-0 place-content-center rounded-[14px] text-center ${b.status === 'Cancelled' ? 'bg-sand' : 'bg-plum-soft'}`}>
                  <span className="text-xs font-bold tracking-widest text-clay">{d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}</span>
                  <span className="font-display text-3xl font-semibold text-plum">{String(d.getDate()).padStart(2, '0')}</span>
                  <span className="text-xs text-muted">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-semibold">{s.name}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="flex gap-4.5 text-sm text-muted">
                    <span className="flex items-center gap-1.5"><Clock size={15} /> {label(b.time)} · {formatDuration(s.duration)}</span>
                    <span className="flex items-center gap-1.5"><User size={15} /> {b.stylistName}</span>
                  </div>
                </div>
                <span className="text-xl font-bold text-plum">{formatPrice(s.price)}</span>
                <div className="flex gap-2">
                  {tab === 'Upcoming' ? (
                    <>
                      <Button variant="ghost" onClick={() => handleCancel(b.id)}>Cancel</Button>
                      <Button variant="secondary" onClick={() => navigate(`/book?service=${s.id}`)}>Reschedule</Button>
                    </>
                  ) : (
                    <Button variant="secondary" onClick={() => navigate(`/book?service=${s.id}`)}>Book again</Button>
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
