import { useState } from 'react'
import { Search, Pencil, Trash2, X } from 'lucide-react'
import Button from '../../components/Button'
import Input from '../../components/Input'
import ServiceImage from '../../components/ServiceImage'
import { services as initialServices, formatPrice, formatDuration } from '../../data/mockData'

const CATEGORIES = ['Hair', 'Skin', 'Nails', 'Bridal']
const EMPTY = { name: '', category: 'Hair', duration: '', price: '', description: '', active: true }

function Toggle({ on, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-5 w-9 cursor-pointer items-center rounded-full p-0.5 transition-colors ${on ? 'justify-end bg-[#3E6B45]' : 'justify-start bg-line'}`}
    >
      <span className="size-4 rounded-full bg-white shadow-sm" />
    </button>
  )
}

export default function AdminServices() {
  const [list, setList] = useState(initialServices)
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null) // null = adding new
  const [error, setError] = useState('')

  const shown = list.filter(
    (s) => (filter === 'All' || s.category === filter) && s.name.toLowerCase().includes(query.toLowerCase())
  )
  const count = (c) => (c === 'All' ? list.length : list.filter((s) => s.category === c).length)
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  function startEdit(s) {
    setEditingId(s.id)
    setForm({ ...s, duration: String(s.duration), price: String(s.price) })
    setError('')
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY)
    setError('')
  }

  function handleSave(e) {
    e.preventDefault()
    const duration = Number(form.duration), price = Number(String(form.price).replace(/,/g, ''))
    if (!form.name.trim()) return setError('Service name is required.')
    if (!duration || duration < 5) return setError('Enter a valid duration in minutes.')
    if (!price || price < 1) return setError('Enter a valid price.')

    const data = { ...form, name: form.name.trim(), duration, price }
    if (editingId) {
      setList(list.map((s) => (s.id === editingId ? { ...s, ...data } : s)))
    } else {
      const id = Math.max(0, ...list.map((s) => s.id)) + 1
      setList([...list, { ...data, id, icon: 'sparkle', bookings30d: 0 }])
    }
    resetForm()
  }

  function handleDelete(s) {
    if (!window.confirm(`Delete "${s.name}"? This cannot be undone.`)) return
    setList(list.filter((x) => x.id !== s.id))
    if (editingId === s.id) resetForm()
  }

  const toggleActive = (id) => setList(list.map((s) => (s.id === id ? { ...s, active: !s.active } : s)))

  return (
    <div className="space-y-6">
      {/* Topbar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">Services</h1>
          <p className="text-[15px] text-muted">{list.length} services · {CATEGORIES.length} categories</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex w-[260px] items-center gap-2.5 rounded-full border border-line bg-white px-4 py-3">
            <Search size={18} className="text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
          </label>
          <Button onClick={resetForm}>+ Add service</Button>
        </div>
      </div>

      <div className="flex items-start gap-5">
        {/* Table */}
        <div className="flex-1 overflow-hidden rounded-[20px] border border-line bg-white">
          <div className="flex gap-2 px-5 py-4">
            {['All', ...CATEGORIES].map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${filter === c ? 'bg-plum text-white' : 'bg-cream text-muted'}`}
              >
                {c} ({count(c)})
              </button>
            ))}
          </div>
          <table className="w-full text-sm">
            <thead className="bg-cream text-left text-[11px] font-bold tracking-[0.08em] text-muted">
              <tr className="border-t border-line">
                <th className="px-5 py-2.5">SERVICE</th>
                <th className="w-20">CATEGORY</th>
                <th className="w-24">DURATION</th>
                <th className="w-24">PRICE</th>
                <th className="w-16">ACTIVE</th>
                <th className="w-20" />
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id} className={`border-t border-line ${editingId === s.id ? 'bg-plum-soft/50' : ''}`}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <ServiceImage icon={s.icon} tone={s.id - 1} className="size-10 shrink-0 rounded-[10px] [&_svg]:size-4" />
                      <div>
                        <p className="whitespace-nowrap font-semibold">{s.name}</p>
                        <p className="whitespace-nowrap text-xs text-muted">{s.bookings30d} bookings · 30 days</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-muted">{s.category}</td>
                  <td className="whitespace-nowrap text-muted">{formatDuration(s.duration)}</td>
                  <td className="whitespace-nowrap font-semibold">{formatPrice(s.price)}</td>
                  <td><Toggle on={s.active} onClick={() => toggleActive(s.id)} /></td>
                  <td className="pr-4">
                    <div className="flex gap-1">
                      <button onClick={() => startEdit(s)} className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-cream" title="Edit"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(s)} className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#9A3B30] hover:bg-[#F3D9D6]" title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-muted">No services found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Add / edit form */}
        <form onSubmit={handleSave} className="w-[320px] shrink-0 space-y-4.5 rounded-[20px] border border-line bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">{editingId ? 'Edit service' : 'Add new service'}</h2>
            {editingId && <button type="button" onClick={resetForm} className="cursor-pointer text-muted"><X size={18} /></button>}
          </div>

          <Input label="Service name" placeholder="e.g. Hair Spa" value={form.name} onChange={update('name')} />

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Category</span>
            <select value={form.category} onChange={update('category')} className="cursor-pointer rounded-xl border border-line bg-white px-4 py-3.5 text-[15px] outline-none focus:border-plum">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>

          <div className="flex gap-3">
            <Input label="Duration (min)" type="number" placeholder="60" value={form.duration} onChange={update('duration')} className="flex-1 min-w-0" />
            <Input label="Price (Rs.)" type="number" placeholder="2000" value={form.price} onChange={update('price')} className="flex-1 min-w-0" />
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Description</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={update('description')}
              placeholder="Short description shown to customers…"
              className="resize-none rounded-xl border border-line px-4 py-3 text-sm outline-none placeholder:text-muted focus:border-plum"
            />
          </label>

          <div className="flex items-center justify-between rounded-xl bg-cream px-3.5 py-3">
            <div>
              <p className="text-sm font-semibold">Show on website</p>
              <p className="text-xs text-muted">Customers can book this service</p>
            </div>
            <Toggle on={form.active} onClick={() => setForm({ ...form, active: !form.active })} />
          </div>

          {error && <p className="rounded-[10px] bg-[#F3D9D6] px-3 py-2.5 text-sm font-medium text-[#9A3B30]">{error}</p>}

          <div className="flex gap-2.5">
            <Button type="button" variant="secondary" full onClick={resetForm}>Cancel</Button>
            <Button type="submit" full>{editingId ? 'Save changes' : 'Save service'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
