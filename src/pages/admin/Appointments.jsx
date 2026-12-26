import { useState } from 'react'
import { ChevronLeft, ChevronRight, X, Clock, User, Scissors } from 'lucide-react'
import Button from '../../components/Button'
import StatusBadge from '../../components/StatusBadge'
import { formatTime } from '../../data/mockData'

const H0 = 9          // calendar starts 9 AM
const HOURS = 10      // until 7 PM
const HR = 64         // pixels per hour

const STAFF = [
  { name: 'Sita Gurung', initials: 'SG', color: '#D99E8C' },
  { name: 'Anish Maharjan', initials: 'AM', color: '#8C5C80' },
  { name: 'Pooja Tamang', initials: 'PT', color: '#B89985' },
  { name: 'Rajan Thapa', initials: 'RT', color: '#736B80' },
]

const STYLE = {
  Confirmed: 'bg-plum-soft border-plum text-plum',
  Pending: 'bg-[#FBF0DB] border-[#C78C33] text-[#A0701F]',
  Completed: 'bg-[#E6F0E6] border-[#4D8054] text-[#4D8054]',
  Cancelled: 'bg-[#F3D9D6] border-[#9A3B30] text-[#9A3B30] opacity-60',
  Break: 'bg-sand border-muted text-muted',
}

const INITIAL = [
  { id: 1, col: 0, start: '10:00', end: '10:45', title: 'Haircut', customer: 'Sujan B.', status: 'Completed' },
  { id: 2, col: 0, start: '11:00', end: '13:00', title: 'Hair Colour', customer: 'Nisha Karki', status: 'Confirmed' },
  { id: 3, col: 0, start: '13:45', end: '14:30', title: 'Haircut', customer: 'Aarav Shrestha', status: 'Confirmed' },
  { id: 4, col: 0, start: '15:00', end: '16:00', title: 'Blow-dry', customer: 'Riya Pradhan', status: 'Pending' },
  { id: 5, col: 0, start: '16:30', end: '17:15', title: 'Haircut', customer: 'Manish T.', status: 'Confirmed' },
  { id: 6, col: 1, start: '09:30', end: '11:30', title: 'Hair Colour', customer: 'Bikash Lama', status: 'Completed' },
  { id: 7, col: 1, start: '12:00', end: '15:00', title: 'Keratin Treatment', customer: 'Sneha Maharjan', status: 'Confirmed' },
  { id: 8, col: 1, start: '16:00', end: '16:45', title: 'Haircut', customer: 'Rohan KC', status: 'Pending' },
  { id: 9, col: 2, start: '10:00', end: '11:15', title: 'Mani & Pedi', customer: 'Kriti Joshi', status: 'Completed' },
  { id: 10, col: 2, start: '12:30', end: '13:30', title: 'Glow Facial', customer: 'Anjali Rana', status: 'Pending' },
  { id: 11, col: 2, start: '14:00', end: '15:15', title: 'Mani & Pedi', customer: 'Samjhana G.', status: 'Confirmed' },
  { id: 12, col: 2, start: '17:00', end: '18:00', title: 'Glow Facial', customer: 'Prerana S.', status: 'Confirmed' },
  { id: 13, col: 3, start: '09:00', end: '09:45', title: 'Haircut', customer: 'Dipesh R.', status: 'Completed' },
  { id: 14, col: 3, start: '10:00', end: '10:45', title: 'Beard trim', customer: 'Kiran M.', status: 'Completed' },
  { id: 15, col: 3, start: '11:15', end: '12:00', title: 'Haircut', customer: 'Sagar P.', status: 'Confirmed' },
  { id: 16, col: 3, start: '13:00', end: '14:00', title: 'Lunch break', customer: '', status: 'Break' },
  { id: 17, col: 3, start: '14:00', end: '14:45', title: 'Haircut', customer: 'Nabin S.', status: 'Confirmed' },
  { id: 18, col: 3, start: '15:00', end: '15:45', title: 'Haircut & beard', customer: 'Amit K.', status: 'Pending' },
  { id: 19, col: 3, start: '16:30', end: '17:15', title: 'Kids haircut', customer: 'Aayush D.', status: 'Confirmed' },
]

const toHours = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60 }

export default function Appointments() {
  const [events, setEvents] = useState(INITIAL)
  const [day, setDay] = useState(new Date())
  const [view, setView] = useState('Day')
  const [selected, setSelected] = useState(null)

  const bookings = events.filter((e) => e.status !== 'Break' && e.status !== 'Cancelled')
  const shiftDay = (n) => setDay(new Date(day.getFullYear(), day.getMonth(), day.getDate() + n))

  function setStatus(id, status) {
    setEvents(events.map((e) => (e.id === id ? { ...e, status } : e)))
    setSelected(null)
  }

  return (
    <div className="space-y-6">
      {/* Topbar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">Appointments</h1>
          <p className="text-[15px] text-muted">{bookings.length} bookings · {STAFF.length} stylists on duty</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-line bg-white px-2 py-1.5">
            <button onClick={() => shiftDay(-1)} className="grid size-[30px] cursor-pointer place-items-center rounded-full bg-cream"><ChevronLeft size={16} /></button>
            <span className="w-[130px] text-center text-sm font-semibold">
              {day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <button onClick={() => shiftDay(1)} className="grid size-[30px] cursor-pointer place-items-center rounded-full bg-cream"><ChevronRight size={16} /></button>
          </div>
          <div className="flex rounded-full bg-sand p-1">
            {['Day', 'Week', 'Month'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`cursor-pointer rounded-full px-4 py-2 text-[13px] ${view === v ? 'bg-white font-bold' : 'font-medium text-muted'}`}
              >
                {v}
              </button>
            ))}
          </div>
          <Button>+ New appointment</Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-5 text-[13px] text-muted">
        {['Confirmed', 'Pending', 'Completed', 'Break'].map((s) => (
          <span key={s} className="flex items-center gap-2">
            <span className={`size-3.5 rounded border-[1.5px] ${STYLE[s]}`} /> {s}
          </span>
        ))}
      </div>

      {/* Calendar */}
      <div className="overflow-hidden rounded-[20px] border border-line bg-white">
        {/* Stylist header */}
        <div className="grid grid-cols-[72px_repeat(4,1fr)] border-b border-line">
          <div />
          {STAFF.map((s, i) => (
            <div key={s.name} className="flex items-center gap-2.5 border-l border-line px-4 py-4">
              <span className="grid size-9 place-items-center rounded-full text-xs font-bold text-white" style={{ background: s.color }}>{s.initials}</span>
              <div>
                <p className="text-sm font-semibold">{s.name}</p>
                <p className="text-xs text-muted">{bookings.filter((e) => e.col === i).length} bookings</p>
              </div>
            </div>
          ))}
        </div>

        {/* Time grid */}
        <div className="grid grid-cols-[72px_repeat(4,1fr)] py-2">
          {/* Hour labels */}
          <div className="relative" style={{ height: HOURS * HR }}>
            {Array.from({ length: HOURS + 1 }, (_, h) => (
              <span key={h} className="absolute right-3 -translate-y-1/2 text-[11px] font-semibold text-muted" style={{ top: h * HR }}>
                {formatTime(`${H0 + h}:00`).replace(':00', '')}
              </span>
            ))}
          </div>

          {/* Stylist columns */}
          {STAFF.map((s, col) => (
            <div
              key={s.name}
              className="relative border-l border-line"
              style={{
                height: HOURS * HR,
                backgroundImage: `repeating-linear-gradient(to bottom, #E8DFD6 0 1px, transparent 1px ${HR}px)`,
              }}
            >
              {events.filter((e) => e.col === col).map((e) => {
                const top = (toHours(e.start) - H0) * HR + 2
                const height = (toHours(e.end) - toHours(e.start)) * HR - 4
                return (
                  <button
                    key={e.id}
                    onClick={() => e.status !== 'Break' && setSelected(e)}
                    className={`absolute inset-x-1.5 cursor-pointer overflow-hidden rounded-[10px] border-l-[3px] px-3 py-2 text-left ${STYLE[e.status]}`}
                    style={{ top, height }}
                  >
                    <p className={`text-[13px] font-bold ${e.status === 'Cancelled' ? 'line-through' : ''}`}>{e.title}</p>
                    {height > 40 && <p className="text-xs text-ink">{e.customer || '—'}</p>}
                    {height > 62 && <p className="text-[11px] text-muted">{formatTime(e.start)} – {formatTime(e.end)}</p>}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Appointment details modal */}
      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40" onClick={() => setSelected(null)}>
          <div className="w-[420px] space-y-5 rounded-3xl bg-white p-7" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-semibold">{selected.title}</h2>
                <StatusBadge status={selected.status} />
              </div>
              <button onClick={() => setSelected(null)} className="cursor-pointer text-muted"><X size={20} /></button>
            </div>
            <div className="space-y-3 rounded-2xl bg-cream p-5 text-sm">
              <p className="flex items-center gap-3"><User size={16} className="text-muted" /> {selected.customer}</p>
              <p className="flex items-center gap-3"><Scissors size={16} className="text-muted" /> {STAFF[selected.col].name}</p>
              <p className="flex items-center gap-3"><Clock size={16} className="text-muted" /> {formatTime(selected.start)} – {formatTime(selected.end)}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {selected.status === 'Pending' && <Button onClick={() => setStatus(selected.id, 'Confirmed')}>Confirm</Button>}
              {(selected.status === 'Confirmed' || selected.status === 'Pending') && (
                <>
                  <Button variant="secondary" onClick={() => setStatus(selected.id, 'Completed')}>Mark completed</Button>
                  <Button variant="ghost" className="text-[#9A3B30]" onClick={() => setStatus(selected.id, 'Cancelled')}>Cancel booking</Button>
                </>
              )}
              {(selected.status === 'Completed' || selected.status === 'Cancelled') && (
                <p className="text-sm text-muted">No actions available for {selected.status.toLowerCase()} bookings.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
