import { useState } from 'react'
import { Search, X, Mail, CalendarDays } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { formatPrice, formatTime } from '../../data/mockData'
import { useApi } from '../../useApi'

const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
const fmtDate = (k) => {
  if (!k) return '—'
  const [y, m, d] = k.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Customers() {
  const { data, loading, error } = useApi('/admin/customers')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const { data: history, loading: historyLoading } = useApi(selected ? `/admin/customers/${selected.id}/bookings` : null)

  if (error) return <p className="text-[#9A3B30]">{error}</p>
  if (loading && !data) return <p className="text-muted">Loading customers…</p>

  const customers = data ?? []
  const shown = customers.filter((c) => (c.name + c.email).toLowerCase().includes(query.toLowerCase()))
  const totals = {
    customers: customers.length,
    bookings: customers.reduce((s, c) => s + c.bookings, 0),
    spent: customers.reduce((s, c) => s + c.spent, 0),
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">Customers</h1>
          <p className="text-[15px] text-muted">Everyone who has registered on the website</p>
        </div>
        <label className="flex w-[280px] items-center gap-2.5 rounded-full border border-line bg-white px-4 py-3">
          <Search size={18} className="text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or email…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {[
          ['Total customers', totals.customers],
          ['Total bookings', totals.bookings],
          ['Revenue from completed visits', formatPrice(totals.spent)],
        ].map(([label, value]) => (
          <div key={label} className="space-y-2 rounded-[20px] border border-line bg-white p-6">
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="font-display text-[30px] font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[20px] border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-cream text-left text-[11px] font-bold tracking-[0.08em] text-muted">
            <tr>
              <th className="px-6 py-3">CUSTOMER</th>
              <th>JOINED</th>
              <th className="text-center">BOOKINGS</th>
              <th className="text-center">COMPLETED</th>
              <th className="text-center">CANCELLED</th>
              <th>SPENT</th>
              <th className="pr-6">LAST VISIT</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr
                key={c.id}
                onClick={() => setSelected(c)}
                className={`cursor-pointer border-t border-line hover:bg-cream ${selected?.id === c.id ? 'bg-plum-soft/50' : ''}`}
              >
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-plum-soft text-xs font-bold text-plum">{initials(c.name)}</span>
                    <div className="min-w-0">
                      <p className="font-semibold">{c.name}</p>
                      <p className="truncate text-xs text-muted">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap text-muted">{fmtDate(c.joined)}</td>
                <td className="text-center font-semibold">{c.bookings}</td>
                <td className="text-center text-[#3E6B45]">{c.completed}</td>
                <td className="text-center text-[#9A3B30]">{c.cancelled}</td>
                <td className="whitespace-nowrap font-semibold">{formatPrice(c.spent)}</td>
                <td className="whitespace-nowrap pr-6 text-muted">{fmtDate(c.lastVisit)}</td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={7} className="py-12 text-center text-muted">No customers found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Customer details drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={() => setSelected(null)}>
          <div className="h-full w-[440px] space-y-6 overflow-y-auto bg-white p-7" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <span className="grid size-14 place-items-center rounded-full bg-clay text-lg font-bold text-white">{initials(selected.name)}</span>
                <div>
                  <h2 className="font-display text-2xl font-semibold">{selected.name}</h2>
                  <p className="flex items-center gap-1.5 text-sm text-muted"><Mail size={14} /> {selected.email}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="cursor-pointer text-muted"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-3 rounded-2xl bg-cream py-4 text-center">
              <div><p className="text-xl font-bold">{selected.bookings}</p><p className="text-xs text-muted">Bookings</p></div>
              <div><p className="text-xl font-bold">{selected.completed}</p><p className="text-xs text-muted">Completed</p></div>
              <div><p className="text-xl font-bold">{formatPrice(selected.spent)}</p><p className="text-xs text-muted">Spent</p></div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-semibold">Booking history</h3>
              {historyLoading ? (
                <p className="text-sm text-muted">Loading…</p>
              ) : !history?.length ? (
                <p className="text-sm text-muted">No bookings yet.</p>
              ) : (
                history.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3.5">
                    <div className="min-w-0">
                      <p className="font-semibold">{b.serviceName}</p>
                      <p className="flex items-center gap-1.5 text-xs text-muted">
                        <CalendarDays size={13} /> {fmtDate(b.date)} · {formatTime(b.time)} · {b.stylistName ?? '—'}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
