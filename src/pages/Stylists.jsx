import { useNavigate } from 'react-router-dom'
import { Star, CalendarDays } from 'lucide-react'
import Button from '../components/Button'
import { useApi } from '../useApi'

const COLORS = ['#D99E8C', '#8C5C80', '#B89985', '#736B80', '#C7806F', '#998C99']
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

function daysText(days) {
  if (!days.length) return 'Not taking bookings'
  const sorted = [...days].sort((a, b) => a - b)
  const continuous = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1)
  if (continuous && sorted.length > 2) return `${DAY[sorted[0]]} – ${DAY[sorted.at(-1)]}`
  return sorted.map((d) => DAY[d]).join(', ')
}

export default function Stylists() {
  const navigate = useNavigate()
  const { data: staff, loading, error } = useApi('/staff')
  const todayIdx = new Date().getDay()

  return (
    <section className="space-y-6 px-5 pt-8 pb-16 md:space-y-8 md:px-10 md:pt-14 md:pb-20 lg:px-20">
      <div className="space-y-2.5">
        <p className="text-[13px] font-bold tracking-[0.12em] text-clay">OUR TEAM</p>
        <h1 className="font-display text-4xl md:text-5xl">Meet the stylists</h1>
        <p className="text-base text-muted md:text-[17px]">Pick someone you trust, or let us match you with whoever is free first.</p>
      </div>

      {loading ? (
        <p className="py-20 text-center text-muted">Loading stylists…</p>
      ) : error ? (
        <p className="py-20 text-center text-[#9A3B30]">{error}</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {staff.map((s, i) => {
            const isOn = s.workingDays.includes(todayIdx)
            return (
              <div key={s.id} className="flex flex-col items-center gap-4 rounded-[24px] border border-line bg-white p-6 text-center md:p-7">
                <span className="grid size-20 place-items-center rounded-full text-2xl font-semibold text-white md:size-24 md:text-3xl" style={{ background: COLORS[i % COLORS.length] }}>
                  {initials(s.name)}
                </span>
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-semibold">{s.name}</h2>
                  <p className="text-muted">{s.role}</p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  {s.rating && <span className="flex items-center gap-1 font-semibold"><Star size={15} className="fill-clay text-clay" /> {s.rating}</span>}
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isOn ? 'bg-[#DEECDD] text-[#3E6B45]' : 'bg-sand text-muted'}`}>
                    {isOn ? 'Working today' : 'Off today'}
                  </span>
                </div>
                <div className="flex min-h-7 flex-wrap justify-center gap-1.5">
                  {s.skills.map((k) => <span key={k} className="rounded-full bg-plum-soft px-2.5 py-1 text-xs font-semibold text-plum">{k}</span>)}
                </div>
                <p className="flex items-center gap-1.5 text-sm text-muted"><CalendarDays size={15} /> {daysText(s.workingDays)}</p>
                <Button full onClick={() => navigate(`/book?stylist=${s.id}`)}>Book with {s.name.split(' ')[0]}</Button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
