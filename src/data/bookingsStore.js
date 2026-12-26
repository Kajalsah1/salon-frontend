const KEY = 'velvet_bookings'

// Sample past bookings so the page isn't empty
const seed = [
  { id: 'VLV-1101', serviceId: 2, stylistName: 'Anish Maharjan', date: '2026-12-11', time: '14:00', status: 'Completed' },
  { id: 'VLV-3016', serviceId: 5, stylistName: 'Pooja Tamang', date: '2026-11-30', time: '16:30', status: 'Cancelled' },
]

// Dates are stored as 'YYYY-MM-DD' in local time (avoids timezone bugs)
export const toDateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromDateKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }

export function getBookings() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : seed
  } catch {
    return seed
  }
}

function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage unavailable */ }
}

export function addBooking(data) {
  const booking = { ...data, id: 'VLV-' + String(Date.now()).slice(-4), status: 'Confirmed' }
  save([booking, ...getBookings()])
  return booking
}

export function cancelBooking(id) {
  save(getBookings().map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b)))
}
