import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Scissors, LogOut, ChevronLeft, ChevronRight, Clock, Mail } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../auth.jsx'

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const pad = (n) => String(n).padStart(2, '0')
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (key, n) => { const d = new Date(key + 'T00:00:00'); d.setDate(d.getDate() + n); return toKey(d) }
const niceDate = (key) => new Date(key + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const niceTime = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}` }

const BADGE = {
  Confirmed: 'bg-[#E3EFE2] text-[#3B6B40]',
  Pending: 'bg-[#F6EBD9] text-[#8A6420]',
  Completed: 'bg-plum-soft text-plum',
  Cancelled: 'bg-[#F3D9D6] text-[#9A3B30]',
  'No-show': 'bg-[#EDE7E3] text-muted',
}

export default function StaffPortal() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const today = toKey(new Date())
  const [me, setMe] = useState(null)
  const [date, setDate] = useState(today)
  const [appts, setAppts] = useState([])
  const [days, setDays] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')

  useEffect(() => {
    api('/staff-portal/me')
      .then((s) => { setMe(s); setDays(s.workingDays.split(',').map(Number)) })
      .catch((e) => setError(e.message))
  }, [])

  function loadAppts() {
    setLoading(true)
    api(`/staff-portal/appointments?date=${date}`)
      .then(setAppts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }
  useEffect(loadAppts, [date])

  async function setStatus(id, status) {
    setError('')
    try {
      await api(`/staff-portal/appointments/${id}/status`, { method: 'PATCH', body: { status } })
      loadAppts()
    } catch (e) { setError(e.message) }
  }

  const toggleDay = (d) => { setSaved(''); setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]) }

  async function saveDays() {
    setError(''); setSaved('')
    try {
      const r = await api('/staff-portal/days', { method: 'PUT', body: { days } })
      setDays(r.workingDays.split(',').map(Number))
      setSaved('Working days saved')
    } catch (e) { setError(e.message) }
  }

  const booked = appts.filter((a) => a.status !== 'Cancelled')
  const worksThisDay = days.includes(new Date(date + 'T00:00:00').getDay())

  return (
    <div className="min-h-screen bg-cream">
      {/* Top bar */}
      <header className="bg-plum">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[10px] bg-clay"><Scissors size={18} className="text-white" /></span>
            <div>
              <p className="font-display text-xl font-semibold leading-tight text-white">Velvet</p>
              <p className="text-xs text-[#CCB8C7]">Staff portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <p className="hidden text-sm text-white sm:block">{user?.name}</p>
            <button onClick={() => { logout(); navigate('/login') }} title="Log out"
              className="flex cursor-pointer items-center gap-1.5 text-sm text-[#CCB8C7] hover:text-white">
              <LogOut size={18} /> Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">Hello, {user?.name?.split(' ')[0]}</h1>
          <p className="text-muted">{me ? `${me.role} · your appointments and working days` : 'Loading…'}</p>
        </div>

        {error && <p className="rounded-[10px] bg-[#F3D9D6] px-3 py-2.5 text-sm font-medium text-[#9A3B30]">{error}</p>}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Schedule */}
          <section className="rounded-2xl border border-line bg-white p-5 lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">My schedule</h2>
              <div className="flex items-center gap-2">
                <button onClick={() => setDate(today)} className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-sm hover:bg-sand">Today</button>
                <button onClick={() => setDate(addDays(date, -1))} className="grid size-8 cursor-pointer place-items-center rounded-full border border-line hover:bg-sand" title="Previous day"><ChevronLeft size={16} /></button>
                <span className="min-w-36 text-center text-sm font-medium">{niceDate(date)}</span>
                <button onClick={() => setDate(addDays(date, 1))} className="grid size-8 cursor-pointer place-items-center rounded-full border border-line hover:bg-sand" title="Next day"><ChevronRight size={16} /></button>
              </div>
            </div>

            {loading ? (
              <p className="py-10 text-center text-muted">Loading…</p>
            ) : appts.length === 0 ? (
              <p className="py-10 text-center text-muted">
                {worksThisDay ? 'No appointments on this day.' : 'You are not working on this day.'}
              </p>
            ) : (
              <ul className="space-y-3">
                {appts.map((a) => (
                  <li key={a.id} className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{a.serviceName}</p>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE[a.status] || ''}`}>{a.status}</span>
                      </div>
                      <p className="flex items-center gap-1.5 text-sm text-muted"><Clock size={14} />{niceTime(a.start)} – {niceTime(a.end)} · #VLV-{String(a.id).padStart(4, '0')}</p>
                      <p className="text-sm">{a.customer}</p>
                      <p className="flex items-center gap-1.5 text-xs text-muted"><Mail size={12} />{a.customerEmail}</p>
                    </div>

                    {['Pending', 'Confirmed'].includes(a.status) && (
                      <div className="flex gap-2">
                        <button onClick={() => setStatus(a.id, 'Completed')} className="cursor-pointer whitespace-nowrap rounded-full bg-plum px-4 py-2 text-sm font-medium text-white hover:opacity-90">Mark completed</button>
                        <button onClick={() => setStatus(a.id, 'No-show')} className="cursor-pointer whitespace-nowrap rounded-full border border-plum px-4 py-2 text-sm font-medium text-plum hover:bg-plum-soft">No-show</button>
                      </div>
                    )}
                    {['Completed', 'No-show'].includes(a.status) && (
                      <button onClick={() => setStatus(a.id, 'Confirmed')} className="cursor-pointer self-start text-sm text-muted underline sm:self-center">Undo</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {!loading && booked.length > 0 && (
              <p className="mt-4 text-sm text-muted">{booked.length} {booked.length === 1 ? 'appointment' : 'appointments'} on this day</p>
            )}
          </section>

          {/* Working days */}
          <section className="h-fit space-y-4 rounded-2xl border border-line bg-white p-5">
            <h2 className="font-display text-xl font-semibold">My working days</h2>
            <p className="text-sm text-muted">Customers can only book you on the days you work.</p>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_LETTERS.map((letter, d) => (
                <button key={d} onClick={() => d !== 6 && toggleDay(d)} disabled={d === 6} title={d === 6 ? 'Salon closed on Saturday' : DAY_NAMES[d]}
                  className={`rounded-lg py-2 text-sm font-semibold ${d === 6 ? 'cursor-not-allowed bg-sand text-muted/50' : days.includes(d) ? 'cursor-pointer bg-plum text-white' : 'cursor-pointer bg-sand text-muted'}`}>
                  {letter}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted">Saturday: the salon is closed.</p>
            <button onClick={saveDays} className="w-full cursor-pointer rounded-full bg-plum py-2.5 text-sm font-medium text-white hover:opacity-90">Save working days</button>
            {saved && <p className="text-center text-sm font-medium text-[#3B6B40]">{saved}</p>}
          </section>
        </div>
      </main>
    </div>
  )
}
