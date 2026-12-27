import { useState } from 'react'
import { ChevronLeft, ChevronRight, X, Clock, User, Scissors } from 'lucide-react'
import Button from '../../components/Button'
import StatusBadge from '../../components/StatusBadge'
import { formatTime } from '../../data/mockData'
import { api } from '../../api'
import { useApi } from '../../useApi'

const H0 = 9, HOURS = 10, HR = 64
const COLORS = ['#D99E8C', '#8C5C80', '#B89985', '#736B80', '#C7806F', '#998C99']
const STYLE = {
  Confirmed: 'bg-plum-soft border-plum text-plum',
  Pending: 'bg-[#FBF0DB] border-[#C78C33] text-[#A0701F]',
  Completed: 'bg-[#E6F0E6] border-[#4D8054] text-[#4D8054]',
  Cancelled: 'bg-[#F3D9D6] border-[#9A3B30] text-[#9A3B30] opacity-60',
}

const toHours = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60 }
const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function Appointments() {
  const [day, setDay] = useState(new Date())
  const [selected, setSelected] = useState(null)
  const { data: staff } = useApi('/staff')
  const { data: appts, reload } = useApi(`/appointments?date=${toKey(day)}`)

  const shiftDay = (n) => setDay(new Date(day.getFullYear(), day.getMonth(), day.getDate() + n))

  async function setStatus(id, status) {
    try {
      await api(`/appointments/${id}/status`, { method: 'PATCH', body: { status } })
      setSelected(null)
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  if (!staff || !appts) return <p className="text-muted">Loading calendar…</p>

  const active = appts.filter((a) => a.status !== 'Cancelled')
  const cols = `72px repeat(${staff.length}, minmax(0, 1fr))`

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">Appointments</h1>
          <p className="text-[15px] text-muted">{plural(active.length, 'booking')} · {plural(staff.length, 'stylist')}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => setDay(new Date())}>Today</Button>
          <div className="flex items-center gap-2 rounded-full border border-line bg-white px-2 py-1.5">
            <button onClick={() => shiftDay(-1)} className="grid size-[30px] cursor-pointer place-items-center rounded-full bg-cream"><ChevronLeft size={16} /></button>
            <span className="w-[130px] text-center text-sm font-semibold">
              {day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <button onClick={() => shiftDay(1)} className="grid size-[30px] cursor-pointer place-items-center rounded-full bg-cream"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      <div className="flex gap-5 text-[13px] text-muted">
        {Object.keys(STYLE).map((s) => (
          <span key={s} className="flex items-center gap-2"><span className={`size-3.5 rounded border-[1.5px] ${STYLE[s]}`} /> {s}</span>
        ))}
      </div>

      <div className="overflow-hidden rounded-[20px] border border-line bg-white">
        <div className="grid border-b border-line" style={{ gridTemplateColumns: cols }}>
          <div />
          {staff.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2.5 border-l border-line px-4 py-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: COLORS[i % COLORS.length] }}>{initials(s.name)}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{s.name}</p>
                <p className="text-xs text-muted">
                  {s.workingDays.includes(day.getDay()) ? plural(active.filter((a) => a.staffId === s.id).length, 'booking') : 'Off today'}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid py-2" style={{ gridTemplateColumns: cols }}>
          <div className="relative" style={{ height: HOURS * HR }}>
            {Array.from({ length: HOURS + 1 }, (_, h) => (
              <span key={h} className="absolute right-3 -translate-y-1/2 text-[11px] font-semibold text-muted" style={{ top: h * HR }}>
                {formatTime(`${H0 + h}:00`).replace(':00', '')}
              </span>
            ))}
          </div>
          {staff.map((s) => (
            <div
              key={s.id}
              className={`relative border-l border-line ${s.workingDays.includes(day.getDay()) ? '' : 'bg-sand/60'}`}
              style={{ height: HOURS * HR, backgroundImage: `repeating-linear-gradient(to bottom, #E8DFD6 0 1px, transparent 1px ${HR}px)` }}
            >
              {appts.filter((a) => a.staffId === s.id).map((a) => {
                const top = (toHours(a.start) - H0) * HR + 2
                const height = (toHours(a.end) - toHours(a.start)) * HR - 4
                return (
                  <button
                    key={a.id}
                    onClick={() => setSelected(a)}
                    className={`absolute inset-x-1.5 cursor-pointer overflow-hidden rounded-[10px] border-l-[3px] px-3 py-2 text-left ${STYLE[a.status]}`}
                    style={{ top, height }}
                  >
                    <p className={`text-[13px] font-bold ${a.status === 'Cancelled' ? 'line-through' : ''}`}>{a.serviceName}</p>
                    {height > 40 && <p className="text-xs text-ink">{a.customer}</p>}
                    {height > 62 && <p className="text-[11px] text-muted">{formatTime(a.start)} – {formatTime(a.end)}</p>}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40" onClick={() => setSelected(null)}>
          <div className="w-[420px] space-y-5 rounded-3xl bg-white p-7" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-semibold">{selected.serviceName}</h2>
                <StatusBadge status={selected.status} />
              </div>
              <button onClick={() => setSelected(null)} className="cursor-pointer text-muted"><X size={20} /></button>
            </div>
            <div className="space-y-3 rounded-2xl bg-cream p-5 text-sm">
              <p className="flex items-center gap-3"><User size={16} className="text-muted" /> {selected.customer}</p>
              <p className="flex items-center gap-3"><Scissors size={16} className="text-muted" /> {selected.stylistName}</p>
              <p className="flex items-center gap-3"><Clock size={16} className="text-muted" /> {formatTime(selected.start)} – {formatTime(selected.end)}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {selected.status === 'Pending' && <Button onClick={() => setStatus(selected.id, 'Confirmed')}>Confirm</Button>}
              {['Pending', 'Confirmed'].includes(selected.status) && (
                <>
                  <Button variant="secondary" onClick={() => setStatus(selected.id, 'Completed')}>Mark completed</Button>
                  <Button variant="ghost" className="text-[#9A3B30]" onClick={() => setStatus(selected.id, 'Cancelled')}>Cancel booking</Button>
                </>
              )}
              {['Completed', 'Cancelled'].includes(selected.status) && (
                <p className="text-sm text-muted">No actions for {selected.status.toLowerCase()} bookings.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
