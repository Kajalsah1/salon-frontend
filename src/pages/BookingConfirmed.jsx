import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Check, Mail } from 'lucide-react'
import Button from '../components/Button'
import StatusBadge from '../components/StatusBadge'
import { formatPrice, formatTime } from '../data/mockData'
import { formatDate } from './Book'

const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }

export default function BookingConfirmed() {
  const { state } = useLocation()
  const navigate = useNavigate()

  if (!state) {
    return (
      <div className="px-5 py-32 text-center">
        <p className="text-muted">No booking found.</p>
        <Link to="/book" className="mt-4 inline-block font-semibold text-clay">Book an appointment →</Link>
      </div>
    )
  }

  return (
    <div className="grid place-items-center px-5 py-10 md:min-h-[calc(100vh-80px)] md:py-12">
      <div className="flex w-full max-w-[560px] flex-col items-center gap-6 rounded-[28px] border border-line bg-white p-6 shadow-[0_16px_40px_rgba(74,35,64,0.08)] md:gap-7 md:p-12">
        <span className="grid size-20 place-items-center rounded-full bg-[#DEECDD] md:size-24">
          <span className="grid size-14 place-items-center rounded-full bg-[#3E6B45] text-white md:size-16"><Check size={30} /></span>
        </span>
        <div className="space-y-2.5 text-center">
          <h1 className="font-display text-[30px] font-semibold md:text-[40px]">{state.rescheduled ? 'Booking rescheduled!' : 'You’re booked!'}</h1>
          <p className="mx-auto max-w-[420px] leading-6 text-muted">
            {state.rescheduled ? 'Your appointment has been moved to the new time.' : 'Your appointment is saved. See you soon!'}
          </p>
        </div>
        <div className="w-full space-y-3.5 rounded-[18px] bg-cream p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold tracking-[0.04em] text-plum">Booking #VLV-{String(state.id).padStart(4, '0')}</span>
            <StatusBadge status={state.status} />
          </div>
          {[
            ['Service', state.serviceName],
            ['Stylist', state.stylistName ?? 'Any stylist'],
            ['When', `${formatDate(fromKey(state.date))} · ${formatTime(state.time)}`],
            ['Where', 'Velvet, Jhamsikhel'],
            ['Total', `${formatPrice(state.price)} (pay at salon)`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 text-sm md:text-[15px]">
              <span className="text-muted">{k}</span>
              <span className="text-right font-semibold">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Button variant="secondary" full onClick={() => navigate('/')}>Back to home</Button>
          <Button full onClick={() => navigate('/my-bookings')}>View my bookings</Button>
        </div>
        <p className="flex items-center gap-2 text-center text-[13px] text-muted"><Mail size={16} className="shrink-0" /> Free cancellation up to 2 hours before</p>
      </div>
    </div>
  )
}
