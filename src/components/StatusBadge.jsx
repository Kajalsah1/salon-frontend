const colors = {
  Confirmed: 'bg-[#DEECDD] text-[#3E6B45]',
  Pending: 'bg-[#F6E7CC] text-[#8A5A12]',
  Cancelled: 'bg-[#F3D9D6] text-[#9A3B30]',
  Completed: 'bg-plum-soft text-plum',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}
