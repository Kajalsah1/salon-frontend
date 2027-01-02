import { Routes, Route } from 'react-router-dom'
import CustomerLayout from './layouts/CustomerLayout'
import AdminLayout from './layouts/AdminLayout'
import Placeholder from './pages/Placeholder'
import Home from './pages/Home'
import Services from './pages/Services'
import Stylists from './pages/Stylists'
import Book from './pages/Book'
import BookingConfirmed from './pages/BookingConfirmed'
import MyBookings from './pages/MyBookings'
import Login from './pages/Login'
import StaffPortal from './pages/StaffPortal'
import Dashboard from './pages/admin/Dashboard'
import Appointments from './pages/admin/Appointments'
import AdminServices from './pages/admin/AdminServices'
import Staff from './pages/admin/Staff'
import Customers from './pages/admin/Customers'
import { RequireAuth } from './auth.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/stylists" element={<Stylists />} />
        <Route path="/book" element={<Book />} />
        <Route path="/booking-confirmed" element={<RequireAuth><BookingConfirmed /></RequireAuth>} />
        <Route path="/my-bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />
      </Route>

      <Route path="/staff" element={<RequireAuth staff><StaffPortal /></RequireAuth>} />

      <Route path="/admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="staff" element={<Staff />} />
        <Route path="customers" element={<Customers />} />
        <Route path="settings" element={<Placeholder title="Settings" />} />
      </Route>
    </Routes>
  )
}
