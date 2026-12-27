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
      <div className="py-32 text-center">
        <p className="text-muted">No booking found.</p>
        <Link to="/book" className="mt-4 inline-block font-semibold text-clay">Book an appointment →</Link>
      </div>
    )
  }

  return (
    <div className="grid min-h-[calc(100vh-80px)] place-items-center py-12">
      <div className="flex w-[560px] flex-col items-center gap-7 rounded-[28px] border border-line bg-white p-12 shadow-[0_16px_40px_rgba(74,35,64,0.08)]">
        <span className="grid size-24 place-items-center rounded-full bg-[#DEECDD]">
          <span className="grid size-16 place-items-center rounded-full bg-[#3E6B45] text-white"><Check size={32} /></span>
        </span>
        <div className="space-y-2.5 text-center">
          <h1 className="font-display text-[40px] font-semibold">{state.rescheduled ? 'Booking rescheduled!' : 'You’re booked!'}</h1>
          <p className="mx-auto max-w-[420px] leading-6 text-muted">
            {state.rescheduled ? 'Your appointment has been moved to the new time.' : 'Your appointment is saved. See you soon!'}
          </p>
        </div>
        <div className="w-full space-y-3.5 rounded-[18px] bg-cream p-6">
          <div className="flex items-center justify-between">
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
            <div key={k} className="flex justify-between text-[15px]">
              <span className="text-muted">{k}</span>
              <span className="font-semibold">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex w-full gap-3">
          <Button variant="secondary" full onClick={() => navigate('/')}>Back to home</Button>
          <Button full onClick={() => navigate('/my-bookings')}>View my bookings</Button>
        </div>
        <p className="flex items-center gap-2 text-[13px] text-muted"><Mail size={16} /> Free cancellation up to 2 hours before</p>
      </div>
    </div>
  )
}
