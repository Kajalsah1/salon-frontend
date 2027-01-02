import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Check, Scissors } from 'lucide-react'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../auth.jsx'

export default function Login() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { login, register } = useAuth()
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (mode === 'signup' && !form.name.trim()) return setError('Please enter your name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setError('')
    setLoading(true)
    try {
      const user = mode === 'signin' ? await login(form.email, form.password) : await register(form.name, form.email, form.password)
      const next = params.get('next')
      const home = user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/'
      navigate(next || home)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Brand panel: desktop only */}
      <div className="hidden flex-1 flex-col justify-between bg-plum p-16 lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-[10px] bg-clay"><Scissors size={20} className="text-white" /></span>
          <span className="font-display text-[26px] font-semibold text-white">Velvet</span>
        </Link>
        <div className="space-y-6">
          <h1 className="font-display text-[64px] leading-[70px] text-white">Look good.<br />Feel better.</h1>
          <p className="max-w-[480px] font-display text-xl italic leading-[30px] text-[#CCB8C7]">Book your salon visit without a single phone call.</p>
        </div>
        <ul className="space-y-3.5">
          {['See real-time available slots', 'Choose your favourite stylist', 'Reschedule or cancel any time'].map((f) => (
            <li key={f} className="flex items-center gap-3 text-white">
              <span className="grid size-7 place-items-center rounded-full bg-[#613657] text-clay"><Check size={16} /></span>{f}
            </li>
          ))}
        </ul>
      </div>

      {/* Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 md:p-10">
        <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
          <span className="grid size-10 place-items-center rounded-[10px] bg-plum"><Scissors size={20} className="text-white" /></span>
          <span className="font-display text-[26px] font-semibold text-plum">Velvet</span>
        </Link>
        <form onSubmit={handleSubmit} className="w-full max-w-[420px] space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-[32px] font-semibold md:text-[40px]">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="text-muted">{mode === 'signin' ? 'Sign in to book and manage your appointments.' : 'It takes less than a minute.'}</p>
          </div>

          <div className="flex rounded-full bg-sand p-1">
            {[['signin', 'Sign in'], ['signup', 'Create account']].map(([key, text]) => (
              <button key={key} type="button" onClick={() => { setMode(key); setError('') }}
                className={`flex-1 cursor-pointer rounded-full py-2.5 text-sm ${mode === key ? 'bg-white font-semibold shadow-sm' : 'font-medium text-muted'}`}>
                {text}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mode === 'signup' && <Input label="Full name" placeholder="Aarav Shrestha" value={form.name} onChange={update('name')} />}
            <Input label="Email address" type="email" placeholder="you@example.com" value={form.email} onChange={update('email')} />
            <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={update('password')} />
          </div>

          {error && <p className="rounded-[10px] bg-[#F3D9D6] px-3 py-2.5 text-sm font-medium text-[#9A3B30]">{error}</p>}

          <Button full type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</Button>
          <p className="text-center text-sm text-muted">Salon owner or stylist? Sign in with the account the salon gave you.</p>
        </form>
      </div>
    </div>
  )
}
