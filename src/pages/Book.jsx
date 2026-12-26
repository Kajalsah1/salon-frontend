import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Check, Star, ChevronLeft, ChevronRight, Info } from 'lucide-react'
import Button from '../components/Button'
import ServiceImage from '../components/ServiceImage'
import { services, stylists, formatPrice, formatDuration } from '../data/mockData'
import { addBooking, toDateKey } from '../data/bookingsStore'

const SLOTS = ['10:00', '10:45', '11:30', '12:15', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30', '18:15']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const COLORS = ['#D99E8C', '#8C5C80', '#B89985']

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const label = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }
const initials = (n) => n.split(' ').map((w) => w[0]).join('')
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString()
export const formatDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export default function Book() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const service = services.find((s) => s.id === Number(params.get('service'))) ?? services[0]

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const [stylistId, setStylistId] = useState(0) // 0 = any stylist
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [date, setDate] = useState(null)
  const [time, setTime] = useState(null)

  const stylist = stylists.find((s) => s.id === stylistId)

  // Calendar cells
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [
    ...Array(month.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ]
  const isClosed = (d) => d < today || d.getDay() === 6 // past or Saturday
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1)
  const shiftMonth = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))

  // Fake "already booked" slots until the backend exists
  const isTaken = (slot, i) => {
    if (!date) return true
    const now = new Date()
    if (sameDay(date, now) && toMin(slot) <= now.getHours() * 60 + now.getMinutes()) return true
    return (i + date.getDate() + stylistId) % 4 === 0
  }

  const step = time ? 4 : date ? 3 : 2

  function confirm() {
    const booking = addBooking({
      serviceId: service.id,
      stylistName: stylist?.name ?? 'Any stylist',
      date: toDateKey(date),
      time,
    })
    navigate('/booking-confirmed', { state: booking })
  }

  return (
    <section className="space-y-8 px-20 pt-10 pb-20">
      {/* Stepper */}
      <div className="flex items-center gap-3">
        {['Service', 'Stylist', 'Date & time', 'Confirm'].map((s, i) => {
          const done = i + 1 < step, current = i + 1 === step
          return (
            <div key={s} className="flex items-center gap-3">
              <span className={`grid size-[30px] place-items-center rounded-full text-[13px] font-bold ${done ? 'bg-plum text-white' : current ? 'bg-clay text-white' : 'border border-line bg-white text-muted'}`}>
                {done ? <Check size={16} /> : i + 1}
              </span>
              <span className={`text-[15px] ${done || current ? 'font-semibold' : 'font-medium text-muted'}`}>{s}</span>
              {i < 3 && <span className={`h-0.5 w-15 rounded ${done ? 'bg-plum' : 'bg-line'}`} />}
            </div>
          )
        })}
      </div>

      <div className="flex items-start gap-8">
        <div className="flex-1 space-y-7">
          {/* Stylists */}
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-semibold">Choose your stylist</h2>
              <p className="text-sm text-muted">Or pick “Any stylist” for the earliest slot.</p>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {[{ id: 0, name: 'Any stylist', role: 'Earliest available' }, ...stylists].map((s, i) => {
                const sel = s.id === stylistId
                return (
                  <button
                    key={s.id}
                    onClick={() => { setStylistId(s.id); setTime(null) }}
                    className={`relative flex cursor-pointer flex-col items-center gap-3 rounded-[18px] bg-white p-4.5 ${sel ? 'border-2 border-plum' : 'border border-line hover:border-plum/40'}`}
                  >
                    <span className="grid size-16 place-items-center rounded-full text-xl font-semibold text-white" style={{ background: s.id ? COLORS[i - 1] : '#F3ECE3' }}>
                      {s.id ? initials(s.name) : <span className="text-plum">✦</span>}
                    </span>
                    <span className="text-center">
                      <span className="block font-semibold">{s.name}</span>
                      <span className="block text-[13px] text-muted">{s.role}</span>
                    </span>
                    <span className="flex items-center gap-1 text-[13px] font-semibold">
                      {s.rating ? <><Star size={14} className="fill-clay text-clay" /> {s.rating}</> : <span className="text-muted">—</span>}
                    </span>
                    {sel && <span className="absolute top-3 right-3 grid size-6 place-items-center rounded-full bg-plum text-white"><Check size={14} /></span>}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex gap-5">
            {/* Calendar */}
            <div className="flex-1 space-y-4 rounded-[20px] border border-line bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
                <div className="flex gap-2">
                  <button disabled={!canPrev} onClick={() => shiftMonth(-1)} className="grid size-8 cursor-pointer place-items-center rounded-full border border-line disabled:opacity-30"><ChevronLeft size={16} /></button>
                  <button onClick={() => shiftMonth(1)} className="grid size-8 cursor-pointer place-items-center rounded-full border border-line"><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-y-1.5 text-center">
                {WEEK.map((d) => <span key={d} className="py-1.5 text-xs font-semibold text-muted">{d}</span>)}
                {cells.map((d, i) => d ? (
                  <div key={i} className="grid place-items-center">
                    <button
                      disabled={isClosed(d)}
                      onClick={() => { setDate(d); setTime(null) }}
                      className={`size-10 cursor-pointer rounded-full text-sm font-medium disabled:cursor-not-allowed disabled:text-[#BFB5B8] ${
                        sameDay(d, date) ? 'bg-plum font-bold text-white' : sameDay(d, today) ? 'border-[1.5px] border-clay font-bold' : 'hover:bg-plum-soft'
                      } ${d.getDay() === 6 && d >= today ? 'line-through' : ''}`}
                    >
                      {d.getDate()}
                    </button>
                  </div>
                ) : <span key={i} />)}
              </div>
              <div className="flex gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-plum" />Selected</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-[1.5px] border-clay" />Today</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-line" />Closed (Saturday)</span>
              </div>
            </div>

            {/* Time slots */}
            <div className="w-[340px] space-y-4 rounded-[20px] border border-line bg-white p-6">
              <div>
                <h3 className="text-lg font-semibold">Available times</h3>
                <p className="text-[13px] text-muted">
                  {date ? `${formatDate(date)} · ${stylist ? 'with ' + stylist.name.split(' ')[0] : 'any stylist'}` : 'Pick a date first'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SLOTS.map((s, i) => {
                  const taken = isTaken(s, i), sel = s === time
                  return (
                    <button
                      key={s}
                      disabled={taken}
                      onClick={() => setTime(s)}
                      className={`cursor-pointer rounded-[10px] py-2.5 text-[13px] font-semibold disabled:cursor-not-allowed ${
                        sel ? 'bg-plum text-white' : taken ? 'bg-sand text-[#BFB5B8] line-through' : 'border border-line hover:border-plum'
                      }`}
                    >
                      {label(toMin(s))}
                    </button>
                  )
                })}
              </div>
              <p className="flex items-center gap-2 text-xs text-muted"><Info size={14} /> Crossed-out slots are already booked</p>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="sticky top-28 w-[380px] space-y-5 rounded-3xl border border-line bg-white p-7">
          <h2 className="font-display text-[22px] font-semibold">Booking summary</h2>
          <div className="flex items-center gap-3.5 rounded-[14px] bg-cream p-3">
            <ServiceImage icon={service.icon} className="size-13 rounded-[10px] [&_svg]:size-5" />
            <div className="flex-1">
              <p className="font-semibold">{service.name}</p>
              <p className="text-[13px] text-muted">{formatDuration(service.duration)}</p>
            </div>
            <Link to="/services" className="text-[13px] font-semibold text-clay">Change</Link>
          </div>
          <dl className="space-y-3 text-sm">
            {[
              ['Stylist', stylist?.name ?? 'Any stylist'],
              ['Date', date ? formatDate(date) : '—'],
              ['Time', time ? `${label(toMin(time))} – ${label(toMin(time) + service.duration)}` : '—'],
              ['Location', 'Jhamsikhel, Lalitpur'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <hr className="border-line" />
          <div className="flex items-center justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-display text-[26px] font-semibold text-plum">{formatPrice(service.price)}</span>
          </div>
          <p className="flex items-center gap-2 rounded-[10px] bg-plum-soft px-3 py-2.5 text-[13px] font-medium text-plum">
            <Info size={14} /> Pay at the salon after your service
          </p>
          <Button full disabled={!date || !time} onClick={confirm}>Confirm booking</Button>
          <p className="text-center text-xs text-muted">Free cancellation up to 2 hours before</p>
        </aside>
      </div>
    </section>
  )
}
