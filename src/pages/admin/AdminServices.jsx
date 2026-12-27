import { useState } from 'react'
import { Search, Pencil, Trash2, X } from 'lucide-react'
import Button from '../../components/Button'
import Input from '../../components/Input'
import ServiceImage from '../../components/ServiceImage'
import { formatPrice, formatDuration } from '../../data/mockData'
import { api } from '../../api'
import { useServices } from '../../useApi'

const CATEGORIES = ['Hair', 'Skin', 'Nails', 'Bridal']
const EMPTY = { name: '', category: 'Hair', duration: '', price: '', description: '', active: true }

function Toggle({ on, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-5 w-9 cursor-pointer items-center rounded-full p-0.5 transition-colors ${on ? 'justify-end bg-[#3E6B45]' : 'justify-start bg-line'}`}>
      <span className="size-4 rounded-full bg-white shadow-sm" />
    </button>
  )
}

export default function AdminServices() {
  const { data: list, loading, reload } = useServices('/services/all')
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  if (loading && !list) return <p className="text-muted">Loading services…</p>
  const services = list ?? []

  const shown = services.filter((s) => (filter === 'All' || s.category === filter) && s.name.toLowerCase().includes(query.toLowerCase()))
  const count = (c) => (c === 'All' ? services.length : services.filter((s) => s.category === c).length)
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  function startEdit(s) {
    setEditingId(s.id)
    setForm({ name: s.name, category: s.category, duration: String(s.duration), price: String(s.price), description: s.description ?? '', active: s.active })
    setError('')
  }
  function resetForm() { setEditingId(null); setForm(EMPTY); setError('') }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const body = { ...form, duration: Number(form.duration), price: Number(form.price) }
      if (editingId) await api(`/services/${editingId}`, { method: 'PUT', body })
      else await api('/services', { method: 'POST', body })
      resetForm()
      reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(s) {
    if (!window.confirm(`Delete "${s.name}"? This cannot be undone.`)) return
    try {
      await api(`/services/${s.id}`, { method: 'DELETE' })
      if (editingId === s.id) resetForm()
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  async function toggleActive(s) {
    try {
      await api(`/services/${s.id}`, {
        method: 'PUT',
        body: { name: s.name, category: s.category, description: s.description, duration: s.duration, price: s.price, active: !s.active },
      })
      reload()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">Services</h1>
          <p className="text-[15px] text-muted">{services.length} services · {CATEGORIES.length} categories</p>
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
        <div className="flex-1 overflow-hidden rounded-[20px] border border-line bg-white">
          <div className="flex gap-2 px-5 py-4">
            {['All', ...CATEGORIES].map((c) => (
              <button key={c} onClick={() => setFilter(c)} className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${filter === c ? 'bg-plum text-white' : 'bg-cream text-muted'}`}>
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
                        <p className="whitespace-nowrap text-xs text-muted">{Number(s.bookings30d)} bookings · 30 days</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-muted">{s.category}</td>
                  <td className="whitespace-nowrap text-muted">{formatDuration(s.duration)}</td>
                  <td className="whitespace-nowrap font-semibold">{formatPrice(s.price)}</td>
                  <td><Toggle on={s.active} onClick={() => toggleActive(s)} /></td>
                  <td className="pr-4">
                    <div className="flex gap-1">
                      <button onClick={() => startEdit(s)} className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-cream" title="Edit"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(s)} className="grid size-8 cursor-pointer place-items-center rounded-lg text-[#9A3B30] hover:bg-[#F3D9D6]" title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={6} className="py-12 text-center text-muted">No services found.</td></tr>}
            </tbody>
          </table>
        </div>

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
            <Input label="Duration (min)" type="number" placeholder="60" value={form.duration} onChange={update('duration')} className="min-w-0 flex-1" />
            <Input label="Price (Rs.)" type="number" placeholder="2000" value={form.price} onChange={update('price')} className="min-w-0 flex-1" />
          </div>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">Description</span>
            <textarea rows={3} value={form.description} onChange={update('description')} placeholder="Short description shown to customers…" className="resize-none rounded-xl border border-line px-4 py-3 text-sm outline-none placeholder:text-muted focus:border-plum" />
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
            <Button type="submit" full disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Save service'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
