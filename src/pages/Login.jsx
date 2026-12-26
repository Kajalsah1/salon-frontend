import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Check, Scissors } from 'lucide-react'
import Button from '../components/Button'
import Input from '../components/Input'

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  function handleSubmit(e) {
    e.preventDefault()
    if (mode === 'signup' && !form.name.trim()) return setError('Please enter your name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setError('')
    // Temporary until the backend exists: any email containing "admin" goes to the admin panel
    navigate(form.email.includes('admin') ? '/admin' : '/')
  }

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="flex flex-1 flex-col justify-between bg-plum p-16">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-[10px] bg-clay">
            <Scissors size={20} className="text-white" />
          </span>
          <span className="font-display text-[26px] font-semibold text-white">Velvet</span>
        </Link>
        <div className="space-y-6">
          <h1 className="font-display text-[64px] leading-[70px] text-white">Look good.<br />Feel better.</h1>
          <p className="max-w-[480px] font-display text-xl italic leading-[30px] text-[#CCB8C7]">
            Book your salon visit without a single phone call.
          </p>
        </div>
        <ul className="space-y-3.5">
          {['See real-time available slots', 'Choose your favourite stylist', 'Get reminders before your visit'].map((f) => (
            <li key={f} className="flex items-center gap-3 text-white">
              <span className="grid size-7 place-items-center rounded-full bg-[#613657] text-clay"><Check size={16} /></span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* Form side */}
      <div className="grid flex-1 place-items-center p-10">
        <form onSubmit={handleSubmit} className="w-[420px] space-y-6">
          <div className="space-y-2">
            <h2 className="font-display text-[40px] font-semibold">
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-muted">
              {mode === 'signin' ? 'Sign in to book and manage your appointments.' : 'It takes less than a minute.'}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex rounded-full bg-sand p-1">
            {[['signin', 'Sign in'], ['signup', 'Create account']].map(([key, text]) => (
              <button
                key={key}
                type="button"
                onClick={() => { setMode(key); setError('') }}
                className={`flex-1 cursor-pointer rounded-full py-2.5 text-sm ${
                  mode === key ? 'bg-white font-semibold shadow-sm' : 'font-medium text-muted'
                }`}
              >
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

          {mode === 'signin' && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" defaultChecked className="size-4 accent-plum" /> Remember me
              </label>
              <a href="#" className="font-semibold text-clay">Forgot password?</a>
            </div>
          )}

          <Button full type="submit">{mode === 'signin' ? 'Sign in' : 'Create account'}</Button>

          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <Button full variant="secondary" type="button">Continue with Google</Button>

          <p className="text-center text-sm text-muted">
            Salon staff? Sign in with your admin email to open the admin panel.
          </p>
        </form>
      </div>
    </div>
  )
}
