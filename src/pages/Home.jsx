import { useNavigate } from 'react-router-dom'
import { MapPin, Star, CalendarDays, Clock } from 'lucide-react'
import Button from '../components/Button'
import ServiceImage from '../components/ServiceImage'
import { formatPrice, formatDuration } from '../data/mockData'
import { useServices } from '../useApi'

const shadow = 'shadow-[0_12px_32px_rgba(74,35,64,0.14)]'

const steps = [
  ['01', 'Pick a service', 'Choose from hair, skin, nails and bridal packages with clear prices.'],
  ['02', 'Choose stylist & time', 'See who is free and book a real-time slot that suits you.'],
  ['03', 'Show up & relax', 'Get an email reminder. Reschedule or cancel from My Bookings.'],
]

export default function Home() {
  const navigate = useNavigate()
  const { data: services, loading } = useServices()

  return (
    <>
      {/* HERO */}
      <section className="flex items-center gap-16 px-20 py-18">
        <div className="w-[600px] shrink-0 space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-plum-soft px-3.5 py-1.5 text-[13px] font-semibold text-plum">
            <MapPin size={14} /> Now booking in Jhamsikhel, Lalitpur
          </span>
          <h1 className="font-display text-[64px] leading-[70px]">Your next great hair day, booked in a minute.</h1>
          <p className="max-w-[520px] text-lg leading-7 text-muted">
            Browse services, pick a stylist you trust and grab a time that suits you.
            Velvet sends you a reminder so you never miss a visit.
          </p>
          <div className="flex gap-3">
            <Button onClick={() => navigate('/book')}>Book an appointment</Button>
            <Button variant="secondary" onClick={() => navigate('/services')}>Explore services</Button>
          </div>
          <div className="flex gap-10">
            {[['4.9', 'Average rating'], ['2,400+', 'Happy clients'], ['12', 'Expert stylists']].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-[32px] font-semibold text-plum">{n}</p>
                <p className="text-sm text-muted">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex-1">
          <ServiceImage className="h-[540px] rounded-[28px]" />
          <div className={`absolute -left-8 bottom-16 flex items-center gap-3.5 rounded-2xl bg-white p-4 ${shadow}`}>
            <span className="grid size-11 place-items-center rounded-xl bg-plum-soft text-plum"><CalendarDays size={22} /></span>
            <div>
              <p className="text-[13px] text-muted">Open today</p>
              <p className="text-[17px] font-semibold">9 AM – 7 PM</p>
            </div>
          </div>
          <div className={`absolute right-6 top-7 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold ${shadow}`}>
            <Star size={16} className="fill-clay text-clay" /> Top rated in Lalitpur
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="space-y-8 px-20 py-14">
        <div className="flex items-end justify-between">
          <div className="space-y-2">
            <p className="text-[13px] font-bold tracking-[0.12em] text-clay">POPULAR SERVICES</p>
            <h2 className="font-display text-[40px]">Treatments our clients love</h2>
          </div>
          <Button variant="ghost" onClick={() => navigate('/services')}>View all services →</Button>
        </div>
        {loading ? (
          <p className="text-muted">Loading services…</p>
        ) : (
          <div className="grid grid-cols-4 gap-6">
            {(services ?? []).slice(0, 4).map((s, i) => (
              <div key={s.id} className="space-y-3.5 rounded-[20px] border border-line bg-white p-3.5">
                <ServiceImage icon={s.icon} tone={i} className="h-[190px] rounded-[14px]" />
                <div className="space-y-1.5 px-1">
                  <h3 className="text-[19px] font-semibold">{s.name}</h3>
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <Clock size={14} /> {formatDuration(s.duration)} · from {formatPrice(s.price)}
                  </p>
                </div>
                <Button variant="secondary" full onClick={() => navigate(`/book?service=${s.id}`)}>Book this</Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="space-y-9 bg-plum px-20 py-16">
        <div className="space-y-2">
          <p className="text-[13px] font-bold tracking-[0.12em] text-clay">HOW IT WORKS</p>
          <h2 className="font-display text-[40px] text-white">Three steps to your chair</h2>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {steps.map(([n, t, d]) => (
            <div key={n} className="space-y-3 rounded-[20px] bg-[#5A3050] p-7">
              <p className="font-display text-4xl italic text-clay">{n}</p>
              <h3 className="text-xl font-semibold text-white">{t}</h3>
              <p className="text-[15px] leading-[23px] text-[#CCB8C7]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="flex items-center justify-between px-20 py-8 text-sm text-muted">
        <span className="font-display text-[22px] font-semibold text-plum">Velvet</span>
        <span>Jhamsikhel, Lalitpur · Sun–Fri, 9 AM – 7 PM · 01-5550123</span>
        <span>© 2026 Velvet Salon</span>
      </footer>
    </>
  )
}
