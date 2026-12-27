import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Clock } from 'lucide-react'
import Button from '../components/Button'
import ServiceImage from '../components/ServiceImage'
import { formatPrice, formatDuration } from '../data/mockData'
import { useServices } from '../useApi'

const categories = ['All', 'Hair', 'Skin', 'Nails', 'Bridal']

export default function Services() {
  const navigate = useNavigate()
  const { data: services, loading, error } = useServices()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = (services ?? []).filter(
    (s) => (category === 'All' || s.category === category) && s.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <section className="space-y-6 px-5 pt-8 pb-16 md:space-y-8 md:px-10 md:pt-14 md:pb-20 lg:px-20">
      <div className="space-y-2.5">
        <p className="text-[13px] font-bold tracking-[0.12em] text-clay">OUR MENU</p>
        <h1 className="font-display text-4xl md:text-5xl">Services & prices</h1>
        <p className="text-base text-muted md:text-[17px]">Transparent pricing. Final price may vary slightly with hair length.</p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0 md:pb-0">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 cursor-pointer rounded-full px-4.5 py-2 text-sm font-semibold transition-colors ${category === c ? 'bg-plum text-white' : 'border border-line bg-white hover:border-plum'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2.5 rounded-full border border-line bg-white px-4 py-3 focus-within:border-plum md:w-[340px]">
          <Search size={18} className="text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services…" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
        </label>
      </div>

      {loading ? (
        <p className="py-20 text-center text-muted">Loading services…</p>
      ) : error ? (
        <p className="py-20 text-center text-[#9A3B30]">{error}</p>
      ) : filtered.length === 0 ? (
        <p className="py-20 text-center text-muted">No services match your search.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filtered.map((s) => (
            <div key={s.id} className="flex flex-col gap-4 rounded-[20px] border border-line bg-white p-4">
              <ServiceImage icon={s.icon} tone={s.id - 1} className="h-[180px] rounded-[14px] md:h-[200px]" />
              <div className="flex-1 space-y-2 px-1">
                <span className="inline-block rounded-full bg-plum-soft px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-plum">{s.category.toUpperCase()}</span>
                <h3 className="font-display text-[22px] font-semibold">{s.name}</h3>
                <p className="text-[15px] leading-[22px] text-muted">{s.description}</p>
              </div>
              <div className="flex items-center justify-between px-1">
                <div>
                  <p className="text-xl font-bold text-plum">{formatPrice(s.price)}</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted"><Clock size={14} /> {formatDuration(s.duration)}</p>
                </div>
                <Button onClick={() => navigate(`/book?service=${s.id}`)}>Select</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
