const styles = {
  primary: 'bg-plum text-white hover:bg-plum/90',
  secondary: 'bg-white text-plum border-[1.5px] border-plum hover:bg-plum-soft',
  ghost: 'text-plum hover:bg-plum-soft',
}

export default function Button({ variant = 'primary', full = false, className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-[15px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${styles[variant]} ${full ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
