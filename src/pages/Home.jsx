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
  ['03', 'Show up & relax', 'Reschedule or cancel any time from My Bookings.'],
]

export default function Home() {
  const navigate = useNavigate()
  const { data: services, loading } = useServices()

  return (
    <>
      {/* HERO */}
      <section className="flex flex-col gap-10 px-5 py-10 md:px-10 lg:flex-row lg:items-center lg:gap-16 lg:px-20 lg:py-18">
        <div className="space-y-6 lg:w-[600px] lg:shrink-0 lg:space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-plum-soft px-3.5 py-1.5 text-[13px] font-semibold text-plum">
            <MapPin size={14} /> Now booking in Jhamsikhel, Lalitpur
          </span>
          <h1 className="font-display text-[40px] leading-[46px] md:text-[52px] md:leading-[58px] lg:text-[64px] lg:leading-[70px]">
            Your next great hair day, booked in a minute.
          </h1>
          <p className="max-w-[520px] text-base leading-7 text-muted md:text-lg">
            Browse services, pick a stylist you trust and grab a time that suits you.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => navigate('/book')}>Book an appointment</Button>
            <Button variant="secondary" onClick={() => navigate('/services')}>Explore services</Button>
          </div>
          <div className="flex gap-8 md:gap-10">
            {[['4.9', 'Average rating'], ['2,400+', 'Happy clients'], ['12', 'Expert stylists']].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-2xl font-semibold text-plum md:text-[32px]">{n}</p>
                <p className="text-xs text-muted md:text-sm">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex-1">
          <ServiceImage className="h-[280px] rounded-[24px] md:h-[420px] lg:h-[540px] lg:rounded-[28px]" />
          <div className={`absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 md:p-4 lg:-left-8 lg:bottom-16 ${shadow}`}>
            <span className="grid size-10 place-items-center rounded-xl bg-plum-soft text-plum md:size-11"><CalendarDays size={20} /></span>
            <div>
              <p className="text-xs text-muted md:text-[13px]">Open Sun – Fri</p>
              <p className="text-[15px] font-semibold md:text-[17px]">9 AM – 7 PM</p>
            </div>
          </div>
          <div className={`absolute top-4 right-4 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold md:top-7 md:right-6 md:text-sm ${shadow}`}>
            <Star size={15} className="fill-clay text-clay" /> Top rated in Lalitpur
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section className="space-y-8 px-5 py-10 md:px-10 lg:px-20 lg:py-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[13px] font-bold tracking-[0.12em] text-clay">POPULAR SERVICES</p>
            <h2 className="font-display text-3xl md:text-[40px]">Treatments our clients love</h2>
          </div>
          <Button variant="ghost" className="self-start sm:self-auto" onClick={() => navigate('/services')}>View all services →</Button>
        </div>
        {loading ? (
          <p className="text-muted">Loading services…</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {(services ?? []).slice(0, 4).map((s, i) => (
              <div key={s.id} className="space-y-3.5 rounded-[20px] border border-line bg-white p-3.5">
                <ServiceImage icon={s.icon} tone={i} className="h-[180px] rounded-[14px] lg:h-[190px]" />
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
      <section className="space-y-8 bg-plum px-5 py-12 md:px-10 lg:space-y-9 lg:px-20 lg:py-16">
        <div className="space-y-2">
          <p className="text-[13px] font-bold tracking-[0.12em] text-clay">HOW IT WORKS</p>
          <h2 className="font-display text-3xl text-white md:text-[40px]">Three steps to your chair</h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {steps.map(([n, t, d]) => (
            <div key={n} className="space-y-3 rounded-[20px] bg-[#5A3050] p-6 lg:p-7">
              <p className="font-display text-4xl italic text-clay">{n}</p>
              <h3 className="text-xl font-semibold text-white">{t}</h3>
              <p className="text-[15px] leading-[23px] text-[#CCB8C7]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="flex flex-col gap-2 px-5 py-8 text-center text-sm text-muted md:flex-row md:items-center md:justify-between md:px-10 md:text-left lg:px-20">
        <span className="font-display text-[22px] font-semibold text-plum">Velvet</span>
        <span>Jhamsikhel, Lalitpur · Sun–Fri, 9 AM – 7 PM · 01-5550123</span>
        <span>© 2026 Velvet Salon</span>
      </footer>
    </>
  )
}
