import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Check, Star, ChevronLeft, ChevronRight, Info, RefreshCw } from 'lucide-react'
import Button from '../components/Button'
import ServiceImage from '../components/ServiceImage'
import { formatPrice, formatDuration } from '../data/mockData'
import { api } from '../api'
import { useApi, useServices } from '../useApi'
import { useAuth } from '../auth.jsx'

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const COLORS = ['#D99E8C', '#8C5C80', '#B89985', '#736B80', '#C7806F', '#998C99']

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const label = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }
const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString()
const toDateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const formatDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export default function Book() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { user } = useAuth()
  const { data: services } = useServices()
  const { data: staff } = useApi('/staff')

  const rescheduleId = Number(params.get('reschedule')) || null
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const [stylistId, setStylistId] = useState(Number(params.get('stylist')) || 0)
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [date, setDate] = useState(null)
  const [time, setTime] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const service = services?.find((s) => s.id === Number(params.get('service'))) ?? services?.[0]
  const stylist = staff?.find((s) => s.id === stylistId)

  const availPath = date && service
    ? `/appointments/availability?date=${toDateKey(date)}&serviceId=${service.id}${stylistId ? `&staffId=${stylistId}` : ''}${rescheduleId ? `&excludeId=${rescheduleId}` : ''}`
    : null
  const { data: avail, loading: slotsLoading } = useApi(availPath)
  const slots = avail?.slots ?? []
  const noneFree = date && !slotsLoading && slots.length > 0 && slots.every((s) => !s.available)

  if (!services || !staff) return <p className="px-5 py-20 text-muted lg:px-20">Loading…</p>

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [
    ...Array(month.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ]
  const isClosed = (d) => d < today || d.getDay() === 6
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1)
  const shiftMonth = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const step = time ? 4 : date ? 3 : 2

  async function confirm() {
    if (!user) return navigate(`/login?next=${encodeURIComponent(`/book?service=${service.id}${stylistId ? `&stylist=${stylistId}` : ''}`)}`)
    setSaving(true)
    setError('')
    try {
      const body = { serviceId: service.id, staffId: stylistId || null, date: toDateKey(date), time }
      const booking = rescheduleId
        ? await api(`/appointments/${rescheduleId}/reschedule`, { method: 'PATCH', body })
        : await api('/appointments', { method: 'POST', body })
      navigate('/booking-confirmed', { state: { ...booking, rescheduled: !!rescheduleId } })
    } catch (err) {
      setError(err.message)
      setTime(null)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="space-y-6 px-5 pt-6 pb-16 md:space-y-8 md:px-10 md:pt-10 md:pb-20 lg:px-20">
      {rescheduleId && (
        <div className="flex items-start gap-3 rounded-2xl bg-plum-soft px-4 py-3.5 text-plum md:items-center md:px-5 md:py-4">
          <RefreshCw size={18} className="mt-0.5 shrink-0 md:mt-0" />
          <p className="text-sm font-medium">
            Rescheduling booking <b>#VLV-{String(rescheduleId).padStart(4, '0')}</b>. Pick a new date and time; your old slot will be released.
          </p>
        </div>
      )}

      {/* Stepper */}
      <div className="flex items-center gap-2 overflow-x-auto md:gap-3">
        {['Service', 'Stylist', 'Date & time', 'Confirm'].map((s, i) => {
          const done = i + 1 < step, current = i + 1 === step
          return (
            <div key={s} className="flex shrink-0 items-center gap-2 md:gap-3">
              <span className={`grid size-7 place-items-center rounded-full text-xs font-bold md:size-[30px] md:text-[13px] ${done ? 'bg-plum text-white' : current ? 'bg-clay text-white' : 'border border-line bg-white text-muted'}`}>
                {done ? <Check size={14} /> : i + 1}
              </span>
              <span className={`text-sm md:text-[15px] ${done || current ? 'font-semibold' : 'font-medium text-muted'} ${current ? '' : 'hidden sm:inline'}`}>{s}</span>
              {i < 3 && <span className={`h-0.5 w-6 rounded md:w-15 ${done ? 'bg-plum' : 'bg-line'}`} />}
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <div className="min-w-0 flex-1 space-y-6 md:space-y-7">
          {/* Stylists */}
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold md:text-2xl">Choose your stylist</h2>
              <p className="text-sm text-muted">Or pick “Any stylist” for the earliest slot.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {[{ id: 0, name: 'Any stylist', role: 'Earliest available' }, ...staff].map((s, i) => {
                const sel = s.id === stylistId
                return (
                  <button
                    key={s.id}
                    onClick={() => { setStylistId(s.id); setTime(null) }}
                    className={`relative flex cursor-pointer flex-col items-center gap-2.5 rounded-[18px] bg-white p-3.5 md:gap-3 md:p-4.5 ${sel ? 'border-2 border-plum' : 'border border-line hover:border-plum/40'}`}
                  >
                    <span className="grid size-12 place-items-center rounded-full text-lg font-semibold text-white md:size-16 md:text-xl" style={{ background: s.id ? COLORS[(i - 1) % COLORS.length] : '#F3ECE3' }}>
                      {s.id ? initials(s.name) : <span className="text-plum">✦</span>}
                    </span>
                    <span className="text-center">
                      <span className="block text-sm font-semibold md:text-base">{s.name}</span>
                      <span className="block text-xs text-muted md:text-[13px]">{s.role}</span>
                    </span>
                    <span className="flex items-center gap-1 text-[13px] font-semibold">
                      {s.rating ? <><Star size={14} className="fill-clay text-clay" /> {s.rating}</> : <span className="text-muted">—</span>}
                    </span>
                    {sel && <span className="absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-full bg-plum text-white"><Check size={14} /></span>}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col gap-5 md:flex-row">
            {/* Calendar */}
            <div className="min-w-0 flex-1 space-y-4 rounded-[20px] border border-line bg-white p-4 md:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
                <div className="flex gap-2">
                  <button disabled={!canPrev} onClick={() => shiftMonth(-1)} className="grid size-8 cursor-pointer place-items-center rounded-full border border-line disabled:opacity-30"><ChevronLeft size={16} /></button>
                  <button onClick={() => shiftMonth(1)} className="grid size-8 cursor-pointer place-items-center rounded-full border border-line"><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-y-1 text-center md:gap-y-1.5">
                {WEEK.map((d) => <span key={d} className="py-1.5 text-[11px] font-semibold text-muted md:text-xs">{d}</span>)}
                {cells.map((d, i) => d ? (
                  <div key={i} className="grid place-items-center">
                    <button
                      disabled={isClosed(d)}
                      onClick={() => { setDate(d); setTime(null); setError('') }}
                      className={`size-9 cursor-pointer rounded-full text-sm font-medium disabled:cursor-not-allowed disabled:text-[#BFB5B8] md:size-10 ${
                        sameDay(d, date) ? 'bg-plum font-bold text-white' : sameDay(d, today) ? 'border-[1.5px] border-clay font-bold' : 'hover:bg-plum-soft'
                      } ${d.getDay() === 6 && d >= today ? 'line-through' : ''}`}
                    >
                      {d.getDate()}
                    </button>
                  </div>
                ) : <span key={i} />)}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-plum" />Selected</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-[1.5px] border-clay" />Today</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-line" />Closed (Saturday)</span>
              </div>
            </div>

            {/* Time slots */}
            <div className="w-full space-y-4 rounded-[20px] border border-line bg-white p-4 md:w-[300px] md:p-6 lg:w-[340px]">
              <div>
                <h3 className="text-lg font-semibold">Available times</h3>
                <p className="text-[13px] text-muted">
                  {date ? `${formatDate(date)} · ${stylist ? 'with ' + stylist.name.split(' ')[0] : 'any stylist'}` : 'Pick a date first'}
                </p>
              </div>
              {!date ? null : slotsLoading ? (
                <p className="py-6 text-center text-sm text-muted">Checking availability…</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((s) => {
                    const sel = s.time === time
                    return (
                      <button
                        key={s.time}
                        disabled={!s.available}
                        onClick={() => setTime(s.time)}
                        className={`cursor-pointer rounded-[10px] py-2.5 text-[13px] font-semibold disabled:cursor-not-allowed ${
                          sel ? 'bg-plum text-white' : !s.available ? 'bg-sand text-[#BFB5B8] line-through' : 'border border-line hover:border-plum'
                        }`}
                      >
                        {label(toMin(s.time))}
                      </button>
                    )
                  })}
                </div>
              )}
              {noneFree && <p className="text-sm text-[#9A3B30]">No free slots. Try another day or stylist.</p>}
              <p className="flex items-center gap-2 text-xs text-muted"><Info size={14} /> Crossed-out slots are already booked</p>
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="w-full space-y-5 rounded-3xl border border-line bg-white p-5 md:p-7 lg:sticky lg:top-28 lg:w-[380px] lg:shrink-0">
          <h2 className="font-display text-[22px] font-semibold">{rescheduleId ? 'New booking time' : 'Booking summary'}</h2>
          <div className="flex items-center gap-3.5 rounded-[14px] bg-cream p-3">
            <ServiceImage icon={service.icon} className="size-13 shrink-0 rounded-[10px] [&_svg]:size-5" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{service.name}</p>
              <p className="text-[13px] text-muted">{formatDuration(service.duration)}</p>
            </div>
            {!rescheduleId && <Link to="/services" className="text-[13px] font-semibold text-clay">Change</Link>}
          </div>
          <dl className="space-y-3 text-sm">
            {[
              ['Stylist', stylist?.name ?? 'Any stylist'],
              ['Date', date ? formatDate(date) : '—'],
              ['Time', time ? `${label(toMin(time))} – ${label(toMin(time) + service.duration)}` : '—'],
              ['Location', 'Jhamsikhel, Lalitpur'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <hr className="border-line" />
          <div className="flex items-center justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-display text-[26px] font-semibold text-plum">{formatPrice(service.price)}</span>
          </div>
          <p className="flex items-center gap-2 rounded-[10px] bg-plum-soft px-3 py-2.5 text-[13px] font-medium text-plum">
            <Info size={14} className="shrink-0" /> Pay at the salon after your service
          </p>
          {error && <p className="rounded-[10px] bg-[#F3D9D6] px-3 py-2.5 text-sm font-medium text-[#9A3B30]">{error}</p>}
          <Button full disabled={!date || !time || saving} onClick={confirm}>
            {saving ? 'Saving…' : !user ? 'Log in to book' : rescheduleId ? 'Confirm new time' : 'Confirm booking'}
          </Button>
          <p className="text-center text-xs text-muted">Free cancellation up to 2 hours before</p>
        </aside>
      </div>
    </section>
  )
}
