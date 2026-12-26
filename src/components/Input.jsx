export default function Input({ label, className = '', ...props }) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-sm font-medium">{label}</span>
      <input
        className="rounded-xl border border-line bg-white px-4 py-3.5 text-[15px] outline-none placeholder:text-muted focus:border-plum focus:ring-2 focus:ring-plum/15"
        {...props}
      />
    </label>
  )
}
