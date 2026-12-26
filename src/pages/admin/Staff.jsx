import { useState } from 'react'
import { Star, Search, X } from 'lucide-react'
import Button from '../../components/Button'
import Input from '../../components/Input'

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const COLORS = ['#D99E8C', '#8C5C80', '#B89985', '#736B80', '#C7806F', '#998C99']

const INITIAL = [
  { id: 1, name: 'Sita Gurung', role: 'Senior stylist', rating: 4.9, today: 5, month: 118, days: [0, 1, 2, 3, 4, 5], skills: ['Cuts', 'Styling', 'Bridal hair'] },
  { id: 2, name: 'Anish Maharjan', role: 'Colour expert', rating: 4.8, today: 3, month: 86, days: [0, 1, 2, 4, 5], skills: ['Colour', 'Keratin', 'Highlights'] },
  { id: 3, name: 'Pooja Tamang', role: 'Nail & skin specialist', rating: 4.7, today: 4, month: 102, days: [0, 1, 3, 4, 5], skills: ['Facials', 'Mani & Pedi'] },
  { id: 4, name: 'Rajan Thapa', role: 'Barber', rating: 4.8, today: 6, month: 154, days: [0, 1, 2, 3, 4, 5], skills: ['Cuts', 'Beard', 'Kids'] },
  { id: 5, name: 'Mina Rai', role: 'Makeup artist', rating: 4.9, today: 2, month: 41, days: [0, 2, 4, 5], skills: ['Bridal makeup', 'Party makeup'] },
  { id: 6, name: 'Kabita Shrestha', role: 'Junior stylist', rating: 4.5, today: 0, month: 63, days: [1, 2, 3, 4], skills: ['Blow-dry', 'Cuts'] },
]

const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

export default function Staff() {
  const [staff, setStaff] = useState(INITIAL)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // id of card in schedule-edit mode
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', role: '', skills: '' })
  const [error, setError] = useState('')

  const todayIdx = new Date().getDay()
  const onDuty = staff.filter((s) => s.days.includes(todayIdx)).length
  const shown = staff.filter((s) => (s.name + s.role).toLowerCase().includes(query.toLowerCase()))

  function toggleDay(id, d) {
    setStaff(staff.map((s) =>
      s.id === id ? { ...s, days: s.days.includes(d) ? s.days.filter((x) => x !== d) : [...s.days, d].sort() } : s
    ))
  }

  function addStaff(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.role.trim()) return setError('Name and role are required.')
    const id = Math.max(0, ...staff.map((s) => s.id)) + 1
    setStaff([...staff, {
      id, name: form.name.trim(), role: form.role.trim(), rating: 0, today: 0, month: 0,
      days: [0, 1, 2, 3, 4, 5],
      skills: form.skills.split(',').map((x) => x.trim()).filter(Boolean),
    }])
    setForm({ name: '', role: '', skills: '' })
    setError('')
    setShowAdd(false)
  }

  return (
    <div className="space-y-6">
      {/* Topbar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold">Staff</h1>
          <p className="text-[15px] text-muted">{staff.length} team members · {onDuty} on duty today</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex w-[260px] items-center gap-2.5 rounded-full border border-line bg-white px-4 py-3">
            <Search size={18} className="text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search staff…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
          </label>
          <Button onClick={() => setShowAdd(true)}>+ Add staff</Button>
        </div>
      </div>

      {/* Cards: 2 per row on laptops, 3 on big screens */}
      <div className="grid grid-cols-2 gap-5 2xl:grid-cols-3">
        {shown.map((s, i) => {
          const isOn = s.days.includes(todayIdx)
          const isEditing = editing === s.id
          return (
            <div key={s.id} className={`space-y-4 rounded-[20px] border bg-white p-5.5 ${isEditing ? 'border-plum' : 'border-line'}`}>
              <div className="flex items-center gap-3.5">
                <span className="grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold text-white" style={{ background: COLORS[i % COLORS.length] }}>
                  {initials(s.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-semibold">{s.name}</p>
                  <p className="truncate text-[13px] text-muted">{s.role}</p>
                </div>
                <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isOn ? 'bg-[#DEECDD] text-[#3E6B45]' : 'bg-sand text-muted'}`}>
                  <span className="size-1.5 rounded-full bg-current" /> {isOn ? 'On duty' : 'Off today'}
                </span>
              </div>

              <div className="grid grid-cols-3 rounded-[14px] bg-cream py-3 text-center">
                <div>
                  <p className="flex items-center justify-center gap-1 text-lg font-bold">
                    {s.rating ? <><Star size={14} className="fill-clay text-clay" />{s.rating}</> : '—'}
                  </p>
                  <p className="text-xs text-muted">Rating</p>
                </div>
                <div><p className="text-lg font-bold">{s.today}</p><p className="text-xs text-muted">Today</p></div>
                <div><p className="text-lg font-bold">{s.month}</p><p className="text-xs text-muted">This month</p></div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold tracking-[0.08em] text-muted">
                  WORKING DAYS {isEditing && <span className="font-medium tracking-normal text-clay">· click to change</span>}
                </p>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAYS.map((d, idx) => (
                    <button
                      key={idx}
                      disabled={!isEditing}
                      onClick={() => toggleDay(s.id, idx)}
                      className={`rounded-lg py-1.5 text-xs font-bold ${isEditing ? 'cursor-pointer hover:ring-2 hover:ring-plum/30' : ''} ${
                        s.days.includes(idx) ? 'bg-plum text-white' : 'bg-cream text-[#BFB5B8]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {s.skills.map((k) => (
                  <span key={k} className="rounded-full bg-plum-soft px-2.5 py-1 text-xs font-semibold text-plum">{k}</span>
                ))}
              </div>

              <div className="flex gap-2.5">
                <Button variant={isEditing ? 'primary' : 'secondary'} full onClick={() => setEditing(isEditing ? null : s.id)}>
                  {isEditing ? 'Done' : 'Edit schedule'}
                </Button>
                <Button variant="ghost" full>View profile</Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Add staff modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40" onClick={() => setShowAdd(false)}>
          <form onSubmit={addStaff} onClick={(e) => e.stopPropagation()} className="w-[440px] space-y-4 rounded-3xl bg-white p-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Add staff member</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="cursor-pointer text-muted"><X size={20} /></button>
            </div>
            <Input label="Full name" placeholder="e.g. Sunita Lama" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Role" placeholder="e.g. Stylist" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <Input label="Skills (comma separated)" placeholder="Cuts, Colour" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
            {error && <p className="rounded-[10px] bg-[#F3D9D6] px-3 py-2.5 text-sm font-medium text-[#9A3B30]">{error}</p>}
            <div className="flex gap-2.5 pt-1">
              <Button type="button" variant="secondary" full onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit" full>Add staff</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
