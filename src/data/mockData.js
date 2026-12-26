export const services = [
  { id: 1, name: 'Haircut & Styling', category: 'Hair', description: 'Wash, precision cut and blow-dry finish.', duration: 45, price: 800, icon: 'scissors', active: true, bookings30d: 212 },
  { id: 2, name: 'Hair Colour', category: 'Hair', description: 'Global colour or root touch-up with premium dyes.', duration: 120, price: 3500, icon: 'drop', active: true, bookings30d: 96 },
  { id: 3, name: 'Keratin Treatment', category: 'Hair', description: 'Smooth, frizz-free hair that lasts up to 4 months.', duration: 180, price: 6500, icon: 'wind', active: true, bookings30d: 21 },
  { id: 4, name: 'Glow Facial', category: 'Skin', description: 'Deep cleanse, exfoliation and hydrating mask.', duration: 60, price: 1500, icon: 'sparkle', active: true, bookings30d: 74 },
  { id: 5, name: 'Mani & Pedi', category: 'Nails', description: 'Shaping, cuticle care, massage and polish.', duration: 75, price: 1200, icon: 'hand', active: true, bookings30d: 61 },
  { id: 6, name: 'Bridal Makeup', category: 'Bridal', description: 'HD makeup, hairstyling and draping for your big day.', duration: 180, price: 15000, icon: 'sparkle', active: false, bookings30d: 4 },
]

export const stylists = [
  { id: 1, name: 'Sita Gurung', role: 'Senior stylist', rating: 4.9 },
  { id: 2, name: 'Anish Maharjan', role: 'Colour expert', rating: 4.8 },
  { id: 3, name: 'Pooja Tamang', role: 'Nail & skin specialist', rating: 4.7 },
]

// Today's appointments (admin side)
export const todaysAppointments = [
  { id: 1, time: '09:30', customer: 'Bikash Lama', serviceId: 2, stylist: 'Anish', status: 'Completed' },
  { id: 2, time: '10:00', customer: 'Kriti Joshi', serviceId: 5, stylist: 'Pooja', status: 'Completed' },
  { id: 3, time: '11:00', customer: 'Nisha Karki', serviceId: 2, stylist: 'Sita', status: 'Confirmed' },
  { id: 4, time: '12:30', customer: 'Anjali Rana', serviceId: 4, stylist: 'Pooja', status: 'Pending' },
  { id: 5, time: '13:45', customer: 'Aarav Shrestha', serviceId: 1, stylist: 'Sita', status: 'Confirmed' },
  { id: 6, time: '15:00', customer: 'Riya Pradhan', serviceId: 1, stylist: 'Sita', status: 'Cancelled' },
  { id: 7, time: '16:00', customer: 'Rohan KC', serviceId: 1, stylist: 'Anish', status: 'Confirmed' },
]

export const weeklyBookings = [
  { day: 'Sun', count: 22 }, { day: 'Mon', count: 18 }, { day: 'Tue', count: 25 },
  { day: 'Wed', count: 20 }, { day: 'Thu', count: 28 }, { day: 'Fri', count: 31 }, { day: 'Sat', count: 0 },
]

export const formatPrice = (n) => 'Rs. ' + n.toLocaleString('en-IN')

export const formatDuration = (m) => {
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${h} hr ${r} min` : `${h} hr`
}

export const formatTime = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}
