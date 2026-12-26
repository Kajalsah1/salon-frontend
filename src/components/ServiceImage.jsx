import { Scissors, Droplet, Sparkles, Hand, Wind } from 'lucide-react'

const icons = { scissors: Scissors, drop: Droplet, sparkle: Sparkles, hand: Hand, wind: Wind }
const tones = [
  'from-[#DBB8A8] to-[#8C4D73]',
  'from-[#EDD6C2] to-[#BF806B]',
  'from-[#CCC2D1] to-[#61385C]',
  'from-[#E6DBCC] to-[#998579]',
]

export default function ServiceImage({ icon = 'scissors', tone = 0, className = '' }) {
  const Icon = icons[icon] ?? Scissors
  return (
    <div className={`grid place-items-center bg-linear-to-br ${tones[tone % 4]} ${className}`}>
      <Icon size={40} strokeWidth={1.5} className="text-white/60" />
    </div>
  )
}
