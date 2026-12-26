import Button from '../components/Button'
import StatusBadge from '../components/StatusBadge'
import Input from '../components/Input'

export default function Placeholder({ title }) {
  return (
    <div className="p-10">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="mt-2 text-muted">Page coming soon. Component preview below:</p>

      <div className="mt-8 flex gap-3">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
      </div>
      <div className="mt-6 flex gap-3">
        {['Confirmed', 'Pending', 'Cancelled', 'Completed'].map((s) => <StatusBadge key={s} status={s} />)}
      </div>
      <Input label="Email address" placeholder="you@example.com" className="mt-6 max-w-md" />
    </div>
  )
}
